import Matter from 'matter-js';
import decomp from 'poly-decomp';
import { v4 as uuidv4 } from 'uuid';

// Configure decomp for Matter.js
self.decomp = decomp;
self.window = self; // Hack for Matter.js relying on 'window' sometimes or ply-decomp

/**
 * Calculates the centroid of a set of points
 */
const getCentroid = (points) => {
    let x = 0, y = 0;
    points.forEach(p => {
        x += p.x;
        y += p.y;
    });
    return { x: x / points.length, y: y / points.length };
};

/**
 * Splits a path into sub-paths based on isGap flag
 */
const splitPathPoints = (points) => {
    const parts = [];
    let currentPart = [];
    points.forEach((p, i) => {
        if (p.isGap && i > 0) {
            if (currentPart.length > 0) parts.push(currentPart);
            currentPart = [];
        }
        currentPart.push(p);
    });
    if (currentPart.length > 0) parts.push(currentPart);
    return parts;
};

/**
 * Approximate text bounds as a physics body
 */
const getTextBody = (path, Bodies, isStatic) => {
    if (path.tool !== 'text' || !path.points || path.points.length < 1) return null;

    const text = path.stroke?.text || '';
    const fontSize = path.stroke?.fontSize || 24;
    const textAlign = path.stroke?.textAlign || 'left';
    const rotation = path.rotation || 0;

    // Approximate metrics
    const charWidth = fontSize * 0.6; // Slightly more conservative for physics
    const textWidth = Math.max(20, text.length * charWidth);
    const textHeight = fontSize * 0.8;

    const x = path.points[0].x;
    const y = path.points[0].y;

    // Pivot is top-left/center-left/right-left depending on baseline
    // Baseline is 'top' in our renderer
    let offsetX = textWidth / 2;
    if (textAlign === 'center') offsetX = 0;
    else if (textAlign === 'right') offsetX = -textWidth / 2;

    // y is top, so offset by half height to center Matter body
    let offsetY = textHeight / 2;

    const body = Bodies.rectangle(x + offsetX, y + offsetY, textWidth, textHeight, {
        isStatic: isStatic,
        angle: rotation,
        friction: 0.5,
        restitution: 0.2
    });

    return body;
};

/**
 * Generates physics-based animation frames
 */
function generatePhysicsFrames(currentFrame, selectedPathIdsArray, numFrames = 60, options = {}) {
    const selectedPathIds = new Set(selectedPathIdsArray);
    const Engine = Matter.Engine;
    const World = Matter.World;
    const Bodies = Matter.Bodies;
    const Body = Matter.Body;
    const Composite = Matter.Composite;
    const Sleeping = Matter.Sleeping;

    // 1. Create Engine
    const engine = Engine.create();
    engine.gravity.y = (options.gravity || 1) * 3; // Boost default gravity input
    engine.gravity.scale = 0.005; // Increase scale for high-res canvas (1080p)
    engine.positionIterations = 10;
    engine.velocityIterations = 10;

    // Helper: Create body from path
    // Simplify points using Ramer-Douglas-Peucker
    const simplify = (points, tolerance) => {
        if (points.length <= 2) return points;
        const sqTolerance = tolerance * tolerance;
        let maxSqDist = 0;
        let index = 0;

        const first = points[0];
        const last = points[points.length - 1];

        for (let i = 1; i < points.length - 1; i++) {
            const temp = points[i];
            const dx = last.x - first.x;
            const dy = last.y - first.y;
            let sqDist;

            if (dx === 0 && dy === 0) {
                sqDist = (temp.x - first.x) ** 2 + (temp.y - first.y) ** 2;
            } else {
                const t = ((temp.x - first.x) * dx + (temp.y - first.y) * dy) / (dx ** 2 + dy ** 2);
                if (t > 1) {
                    sqDist = (temp.x - last.x) ** 2 + (temp.y - last.y) ** 2;
                } else if (t > 0) {
                    const closest = { x: first.x + t * dx, y: first.y + t * dy };
                    sqDist = (temp.x - closest.x) ** 2 + (temp.y - closest.y) ** 2;
                } else {
                    sqDist = (temp.x - first.x) ** 2 + (temp.y - first.y) ** 2;
                }
            }

            if (sqDist > maxSqDist) {
                maxSqDist = sqDist;
                index = i;
            }
        }

        if (maxSqDist > sqTolerance) {
            const left = simplify(points.slice(0, index + 1), tolerance);
            const right = simplify(points.slice(index), tolerance);
            return [...left.slice(0, -1), ...right];
        } else {
            return [first, last];
        }
    };

    const createBodyFromPath = (path, isStatic) => {
        const strokeWidth = path.stroke && path.stroke.width ? path.stroke.width : 2;

        // Handle Text Objects
        if (path.tool === 'text') {
            const body = getTextBody(path, Bodies, isStatic);
            return isStatic ? (body ? [body] : []) : body;
        }

        if (!path.points || path.points.length < 1) return isStatic ? [] : null;

        const hasGaps = path.points.some(p => p.isGap);
        const subPaths = hasGaps ? splitPathPoints(path.points) : [path.points];

        const createSegmentBody = (p1, p2, thickness = 4) => {
            const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            const x = (p1.x + p2.x) / 2;
            const y = (p1.y + p2.y) / 2;
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            return Bodies.rectangle(x, y, length, thickness, {
                isStatic: isStatic,
                angle: angle,
                friction: 0.5,
                restitution: 0.2,
                render: { visible: false }
            });
        };

        if (isStatic) {
            // Static Ground / Walls - Always use segments for perfect collision
            const allParts = [];
            subPaths.forEach(subPoints => {
                // Simplify static geometry too for performance, but keeping it detailed is usually fine
                // Let's do mild simplification
                const points = simplify(subPoints.map(p => ({ x: p.x, y: p.y })), 1.0);

                for (let i = 0; i < points.length - 1; i++) {
                    const segment = createSegmentBody(points[i], points[i + 1], Math.max(strokeWidth, 4));
                    if (segment) allParts.push(segment);
                }
            });
            return allParts;
        } else {
            // Dynamic Body
            const bodyParts = [];

            subPaths.forEach(subPoints => {
                let points = subPoints.map(p => ({ x: p.x, y: p.y }));

                // HIGH FIDELITY: Very low simplification to keep the mesh accurate
                points = simplify(points, 0.5);

                if (points.length < 2) return;

                const isClosed = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y) < 15;

                let part = null;
                const isRectType = path.tool === 'rectangle' || path.tool === 'square';
                const isCircleType = path.tool === 'circle' || path.tool === 'ellipse';

                if (isRectType && isClosed && points.length === 5) {
                    const w = Math.abs(points[2].x - points[0].x);
                    const h = Math.abs(points[2].y - points[0].y);
                    const midX = (points[0].x + points[2].x) / 2;
                    const midY = (points[0].y + points[2].y) / 2;
                    part = Bodies.rectangle(midX, midY, w, h, {
                        friction: 0.5, restitution: 0.2, angle: 0,
                        density: 0.005
                    });
                }
                else if (isCircleType && isClosed) {
                    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                    points.forEach(p => {
                        minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
                        maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
                    });
                    const radius = Math.max(maxX - minX, maxY - minY) / 2;
                    const midX = minX + (maxX - minX) / 2;
                    const midY = minY + (maxY - minY) / 2;

                    part = Bodies.circle(midX, midY, radius, {
                        friction: 0.5, restitution: 0.2, density: 0.005
                    });
                }
                else {
                    // MESH / SEGMENT-CHAIN for concave objects (bowls, lines, hooks)
                    const segmentParts = [];
                    const thickness = Math.max(strokeWidth, 2);

                    for (let i = 0; i < points.length - 1; i++) {
                        const seg = createSegmentBody(points[i], points[i + 1], thickness);
                        Body.setStatic(seg, false);
                        segmentParts.push(seg);
                    }
                    if (isClosed) {
                        const seg = createSegmentBody(points[points.length - 1], points[0], thickness);
                        Body.setStatic(seg, false);
                        segmentParts.push(seg);
                    }

                    if (segmentParts.length > 0) {
                        part = Body.create({
                            parts: segmentParts,
                            friction: 0.5,
                            restitution: 0.2,
                            density: 0.002
                        });
                    }
                }

                if (part) bodyParts.push(part);
            });

            if (bodyParts.length === 0) return null;

            if (bodyParts.length === 1) {
                return bodyParts[0];
            } else {
                return Body.create({
                    parts: bodyParts,
                    friction: 0.5,
                    restitution: 0.2
                });
            }
        }
    };

    const bodyToPathInstance = new Map();
    const activeBodies = [];
    const fluidParticles = [];
    const softBodies = [];

    currentFrame.layers.forEach((layer, layerIndex) => {
        if (!layer.visible) return;

        layer.paths.forEach((path, pathIndex) => {
            const isSelected = selectedPathIds.has(path.id);

            if (isSelected) {
                if (path.isFluid) {
                    const strokeWidth = path.stroke && path.stroke.width ? path.stroke.width : 5;
                    const radius = Math.max(strokeWidth / 2, 2);

                    const pathParts = splitPathPoints(path.points);

                    pathParts.forEach(rawPoints => {
                        const points = rawPoints.map(p => ({ x: p.x, y: p.y }));

                        const isClosed = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y) < 20 || path.tool === 'circle' || path.tool === 'rect';

                        const addParticle = (x, y) => {
                            const particle = Bodies.circle(x, y, radius, {
                                friction: 0.0,
                                restitution: 0.9,
                                render: { visible: false },
                                frictionAir: 0.05,
                                density: 0.005
                            });

                            if (path.physicsDelay && path.physicsDelay > 0) {
                                Body.setStatic(particle, true);
                            }

                            World.add(engine.world, particle);
                            fluidParticles.push({
                                body: particle,
                                layerIndex: layerIndex,
                                color: path.stroke?.color || '#00aaff',
                                radius: radius,
                                physicsDelay: path.physicsDelay || 0,
                                originalPathId: path.id
                            });
                        };

                        if (isClosed) {
                            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                            points.forEach(p => {
                                minX = Math.min(minX, p.x);
                                minY = Math.min(minY, p.y);
                                maxX = Math.max(maxX, p.x);
                                maxY = Math.max(maxY, p.y);
                            });

                            const step = radius * 2.2;

                            const isPointInPoly = (p, vs) => {
                                let inside = false;
                                for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
                                    let xi = vs[i].x, yi = vs[i].y;
                                    let xj = vs[j].x, yj = vs[j].y;
                                    let intersect = ((yi > p.y) !== (yj > p.y))
                                        && (p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi);
                                    if (intersect) inside = !inside;
                                }
                                return inside;
                            };

                            for (let x = minX + radius; x < maxX; x += step) {
                                for (let y = minY + radius; y < maxY; y += step) {
                                    if (isPointInPoly({ x, y }, points)) {
                                        addParticle(x, y);
                                    }
                                }
                            }
                        }

                        for (let i = 0; i < points.length; i++) {
                            if (i % 2 !== 0 && points.length > 50) continue;
                            const p = points[i];
                            const nearby = fluidParticles.some(fp => Math.hypot(fp.body.position.x - p.x, fp.body.position.y - p.y) < radius * 1.5);
                            if (!nearby) {
                                addParticle(p.x, p.y);
                            }
                        }
                    });

                } else if (path.isSoftBody) {
                    const strokeWidth = path.stroke?.width || 5;
                    const radius = Math.max(strokeWidth / 1.5, 3);

                    const points = [];
                    const minDist = radius * 1.5;
                    let lastP = null;

                    if (path.points.length > 0) {
                        points.push(path.points[0]);
                        lastP = path.points[0];
                    }

                    for (let i = 1; i < path.points.length; i++) {
                        const p = path.points[i];
                        const d = Math.hypot(p.x - lastP.x, p.y - lastP.y);
                        if (d > minDist) {
                            points.push(p);
                            lastP = p;
                        }
                    }

                    if (points.length >= 2) {
                        const first = points[0];
                        const last = points[points.length - 1];
                        const isClosed = Math.abs(first.x - last.x) < 5 && Math.abs(first.y - last.y) < 5;
                        const particles = [];

                        points.forEach(p => {
                            const particle = Bodies.circle(p.x, p.y, radius, {
                                friction: 0.5,
                                restitution: 0.2, // bounciness
                                frictionAir: 0.05,
                                density: 0.005,
                                render: { visible: false }
                            });
                            if (path.physicsDelay && path.physicsDelay > 0) {
                                Body.setStatic(particle, true);
                            }
                            particles.push(particle);
                            World.add(engine.world, particle);
                        });

                        for (let i = 0; i < particles.length; i++) {
                            const next = (i + 1) % particles.length;
                            if (i === particles.length - 1 && !isClosed) continue;

                            const constraint = Matter.Constraint.create({
                                bodyA: particles[i],
                                bodyB: particles[next],
                                stiffness: 0.8,
                                damping: 0.1,
                                render: { visible: false }
                            });
                            Matter.World.add(engine.world, constraint);
                        }

                        let centerBody = null;

                        if (isClosed && particles.length > 4) {
                            const centroid = getCentroid(points);
                            centerBody = Bodies.circle(centroid.x, centroid.y, radius, {
                                collisionFilter: { group: -1 },
                                isSensor: true,
                                render: { visible: false }
                            });

                            if (path.physicsDelay && path.physicsDelay > 0) {
                                Body.setStatic(centerBody, true);
                            }

                            World.add(engine.world, centerBody);

                            particles.forEach(p => {
                                const constraint = Matter.Constraint.create({
                                    bodyA: centerBody,
                                    bodyB: p,
                                    stiffness: 0.02,
                                    damping: 0.1,
                                    render: { visible: false }
                                });
                                Matter.World.add(engine.world, constraint);
                            });

                            for (let i = 0; i < particles.length; i++) {
                                const other = (i + Math.floor(particles.length / 2)) % particles.length;
                                if (i !== other) {
                                    const constraint = Matter.Constraint.create({
                                        bodyA: particles[i],
                                        bodyB: particles[other],
                                        stiffness: 0.02,
                                        damping: 0.1,
                                        render: { visible: false }
                                    });
                                    Matter.World.add(engine.world, constraint);
                                }
                            }
                        }

                        softBodies.push({
                            layerIndex,
                            pathIndex,
                            particles,
                            centerBody,
                            pathId: path.id,
                            physicsDelay: path.physicsDelay || 0,
                            isClosed
                        });
                    }
                } else {
                    const body = createBodyFromPath(path, false);
                    if (body) {
                        if (path.physicsDelay && path.physicsDelay > 0) {
                            Body.setStatic(body, true);
                        }
                        if (path.weight) {
                            Body.setMass(body, parseFloat(path.weight));
                        }

                        // Ensure dynamic body is definitely not static
                        Body.setStatic(body, false);
                        Sleeping.set(body, false);

                        World.add(engine.world, body);
                        activeBodies.push({ body, path });

                        bodyToPathInstance.set(body.id, {
                            layerIndex,
                            pathIndex,
                            initialPoints: JSON.parse(JSON.stringify(path.points)),
                            initialBodyPos: { x: body.position.x, y: body.position.y },
                            initialBodyAngle: body.angle,
                            physicsDelay: path.physicsDelay || 0,
                            body: body // Store direct reference
                        });
                    }
                }
            } else {
                const parts = createBodyFromPath(path, true);
                if (parts && parts.length > 0) {
                    World.add(engine.world, parts);
                }
            }
        });
    });

    const LINK_DISTANCE = 20;
    const Constraints = Matter.Constraint;

    for (let i = 0; i < activeBodies.length; i++) {
        for (let j = i + 1; j < activeBodies.length; j++) {
            const b1 = activeBodies[i];
            const b2 = activeBodies[j];

            const b1Endpoints = [b1.path.points[0], b1.path.points[b1.path.points.length - 1]];
            const b2Endpoints = [b2.path.points[0], b2.path.points[b2.path.points.length - 1]];
            const b1All = b1.path.points;
            const b2All = b2.path.points;

            let minDist = Infinity;
            let p1Best = null;
            let p2Best = null;

            b1Endpoints.forEach(p1 => {
                b2All.forEach(p2 => {
                    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                    if (d < minDist) {
                        minDist = d;
                        p1Best = p1;
                        p2Best = p2;
                    }
                });
            });

            b2Endpoints.forEach(p2 => {
                b1All.forEach(p1 => {
                    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                    if (d < minDist) {
                        minDist = d;
                        p1Best = p1;
                        p2Best = p2;
                    }
                });
            });

            if (minDist < LINK_DISTANCE) {
                const p1Rel = { x: p1Best.x - b1.body.position.x, y: p1Best.y - b1.body.position.y };
                const p2Rel = { x: p2Best.x - b2.body.position.x, y: p2Best.y - b2.body.position.y };

                const constraint = Constraints.create({
                    bodyA: b1.body,
                    bodyB: b2.body,
                    pointA: p1Rel,
                    pointB: p2Rel,
                    stiffness: 0.9,
                    length: 0,
                    render: { visible: true, lineWidth: 2, strokeStyle: '#ff0000' }
                });
                World.add(engine.world, constraint);
            }
        }
    }

    const generatedFrames = [];
    const timeStep = 1000 / 60;

    for (let i = 0; i < numFrames; i++) {
        bodyToPathInstance.forEach((data, bodyId) => {
            if (i === data.physicsDelay) {
                const body = data.body;
                if (body) {
                    Body.setStatic(body, false);
                    Sleeping.set(body, false); // Explicitly wake up
                    Body.setVelocity(body, { x: 0, y: 0 });
                    Body.setAngularVelocity(body, 0);
                }
            }
        });

        fluidParticles.forEach((p) => {
            if (i === p.physicsDelay) {
                Body.setStatic(p.body, false);
                Sleeping.set(p.body, false);
                Body.setVelocity(p.body, { x: 0, y: 0 });
            }
        });

        softBodies.forEach((sb) => {
            if (i === sb.physicsDelay) {
                sb.particles.forEach(p => {
                    Body.setStatic(p, false);
                    Sleeping.set(p, false);
                    Body.setVelocity(p, { x: 0, y: 0 });
                });
                if (sb.centerBody) {
                    Body.setStatic(sb.centerBody, false);
                    Sleeping.set(sb.centerBody, false);
                }
            }
        });

        Engine.update(engine, timeStep);

        const newFrameLayer = JSON.parse(JSON.stringify(currentFrame.layers));

        // 1. Update Rigid Bodies (using original indices)
        bodyToPathInstance.forEach((data, bodyId) => {
            const body = data.body; // Use direct reference
            if (!body) return;

            const targetLayer = newFrameLayer[data.layerIndex];
            if (!targetLayer || !targetLayer.paths[data.pathIndex]) return;

            const dx = body.position.x - data.initialBodyPos.x;
            const dy = body.position.y - data.initialBodyPos.y;
            const dAngle = body.angle - data.initialBodyAngle;

            const newPoints = data.initialPoints.map(p => {
                const relX = p.x - data.initialBodyPos.x;
                const relY = p.y - data.initialBodyPos.y;
                const rotX = relX * Math.cos(dAngle) - relY * Math.sin(dAngle);
                const rotY = relX * Math.sin(dAngle) + relY * Math.cos(dAngle);

                const pt = {
                    x: data.initialBodyPos.x + rotX + dx,
                    y: data.initialBodyPos.y + rotY + dy,
                    pressure: p.pressure || 0.5
                };

                // Fallback for simulation errors (NaN)
                if (isNaN(pt.x) || isNaN(pt.y)) {
                    return { ...p };
                }

                if (p.isGap) pt.isGap = true;
                return pt;
            });

            targetLayer.paths[data.pathIndex] = {
                ...targetLayer.paths[data.pathIndex],
                points: newPoints
            };
        });

        // 2. Update Soft Bodies (using original indices)
        softBodies.forEach(sb => {
            const layer = newFrameLayer[sb.layerIndex];
            if (!layer || !layer.paths[sb.pathIndex]) return;

            const newPoints = sb.particles.map((p, pIdx) => {
                const x = p.position.x;
                const y = p.position.y;

                // Safety check for NaN
                if (isNaN(x) || isNaN(y)) {
                    // Try to fall back to previous particle pos or some default
                    return { x: 0, y: 0, pressure: 0.5 };
                }

                return {
                    x,
                    y,
                    pressure: 0.5
                };
            });

            // Close loop if orig was closed
            if (sb.isClosed && newPoints.length > 0) {
                newPoints.push(newPoints[0]);
            }

            layer.paths[sb.pathIndex] = {
                ...layer.paths[sb.pathIndex],
                points: newPoints
            };
        });

        // 3. Add New Fluid Particles
        fluidParticles.forEach(p => {
            const layer = newFrameLayer[p.layerIndex];
            if (!layer) return;

            const steps = 8;
            const dropletPoints = [];
            for (let j = 0; j < steps; j++) {
                const theta = (j / steps) * Math.PI * 2;
                const dx = Math.cos(theta) * p.radius;
                const dy = Math.sin(theta) * p.radius;
                let px = p.body.position.x + dx;
                let py = p.body.position.y + dy;

                if (isNaN(px) || isNaN(py)) {
                    px = 0; py = 0;
                }

                dropletPoints.push({
                    x: px,
                    y: py,
                    pressure: 0.5
                });
            }
            dropletPoints.push(dropletPoints[0]);

            layer.paths.push({
                id: uuidv4(),
                tool: 'brush',
                points: dropletPoints,
                stroke: {
                    color: p.color,
                    fill: p.color,
                    opacity: 0.9,
                    width: 0,
                    glow: 0
                },
                isFluidParticle: true
            });
        });

        // 4. Cleanup: Remove Original Fluid Source Paths
        // Note: We do NOT remove Soft Body paths or Rigid Body paths
        const fluidSourceIds = new Set(fluidParticles.map(p => p.originalPathId));

        newFrameLayer.forEach(layer => {
            layer.paths = layer.paths.filter(p => !fluidSourceIds.has(p.id));
        });

        generatedFrames.push({
            id: uuidv4(),
            layers: newFrameLayer
        });

        // Optional: Progress report back to main thread could go here
        if (i % 10 === 0) {
            self.postMessage({ type: 'progress', progress: Math.round((i / numFrames) * 100) });
        }
    }

    return generatedFrames;
}

// Worker Message Handler
self.onmessage = (e) => {
    const { currentFrame, selectedPathIds, numFrames, options } = e.data;
    try {
        const frames = generatePhysicsFrames(currentFrame, selectedPathIds, numFrames, options);
        self.postMessage({ type: 'complete', frames });
    } catch (err) {
        self.postMessage({ type: 'error', message: err.message });
    }
};

