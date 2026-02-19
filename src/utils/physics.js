import Matter from 'matter-js';
import decomp from 'poly-decomp';
import { v4 as uuidv4 } from 'uuid';

// Configure decomp for Matter.js
window.decomp = decomp;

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
 * Generates physics-based animation frames
 * @param {Object} currentFrame - The starting frame data
 * @param {Array} selectedPathIds - IDs of paths that should be dynamic (falling)
 * @param {number} numFrames - How many frames to generate
 * @param {Object} options - Physics options (like gravity)
 */
export function generatePhysicsFrames(currentFrame, selectedPathIds, numFrames = 60, options = {}) {
    const Engine = Matter.Engine;
    const Render = Matter.Render; // Not used but good for debug
    const World = Matter.World;
    const Bodies = Matter.Bodies;
    const Body = Matter.Body;
    const Composite = Matter.Composite;
    const Vector = Matter.Vector;

    // 1. Create Engine
    const engine = Engine.create();
    engine.gravity.y = options.gravity || 1; // Default gravity

    // Helper: Create body from path
    const createBodyFromPath = (path, isStatic) => {
        const strokeWidth = path.stroke && path.stroke.width ? path.stroke.width : 2;

        // Helper: Clean duplicate points
        const cleanPoints = (rawPoints) => {
            const result = [];
            const threshold = 1.0; // Merge very close points
            rawPoints.forEach(p => {
                if (result.length === 0) {
                    result.push(p);
                    return;
                }
                const last = result[result.length - 1];
                const dist = Math.hypot(p.x - last.x, p.y - last.y);
                if (dist > threshold) {
                    result.push(p);
                }
            });
            // Remove closing point if identical to start
            if (result.length > 2) {
                const first = result[0];
                const last = result[result.length - 1];
                if (Math.hypot(first.x - last.x, first.y - last.y) < threshold) {
                    result.pop();
                }
            }
            return result;
        };

        const hasGaps = path.points.some(p => p.isGap);
        const subPaths = hasGaps ? splitPathPoints(path.points) : [path.points];

        if (isStatic) {
            const allParts = [];

            subPaths.forEach(subPoints => {
                // For static objects (ground), treating them as a chain of segments is more robust for lines
                const points = subPoints.map(p => ({ x: p.x, y: p.y }));
                const minSegLen = 2;

                for (let i = 0; i < points.length - 1; i++) {
                    const p1 = points[i];
                    const p2 = points[i + 1];

                    const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                    if (length < minSegLen) continue;

                    // Find midpoint and length/angle
                    const x = (p1.x + p2.x) / 2;
                    const y = (p1.y + p2.y) / 2;
                    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

                    const segment = Bodies.rectangle(x, y, length, Math.max(strokeWidth, 20), { // Thicker static bounds
                        isStatic: true,
                        angle: angle,
                        friction: 0.5,
                        restitution: 0.2,
                        render: { visible: false }
                    });
                    allParts.push(segment);
                }
            });
            return allParts;
        } else {
            // For dynamic objects
            const bodyParts = [];

            subPaths.forEach(subPoints => {
                let points = subPoints.map(p => ({ x: p.x, y: p.y }));
                if (points.length < 3) return; // Need at least triangle for polygon

                const isClosed = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y) < 5;
                let vertices = [];

                if (!isClosed) {
                    // Thicken the line into a polygon
                    const forward = [];
                    const backward = [];
                    const w = Math.max(strokeWidth, 5) / 2;

                    for (let i = 0; i < points.length - 1; i++) {
                        const p1 = points[i];
                        const p2 = points[i + 1];
                        const dx = p2.x - p1.x;
                        const dy = p2.y - p1.y;
                        const len = Math.hypot(dx, dy);
                        if (len === 0) continue;

                        const nx = -dy / len;
                        const ny = dx / len;

                        forward.push({ x: p1.x + nx * w, y: p1.y + ny * w });
                        backward.push({ x: p1.x - nx * w, y: p1.y - ny * w });

                        if (i === points.length - 2) {
                            forward.push({ x: p2.x + nx * w, y: p2.y + ny * w });
                            backward.push({ x: p2.x - nx * w, y: p2.y - ny * w });
                        }
                    }
                    vertices = [...forward, ...backward.reverse()];
                } else {
                    vertices = points;
                }

                // Clean vertices
                vertices = cleanPoints(vertices);
                const centroid = getCentroid(vertices);

                // Create body part
                let part = null;

                // Rect check
                if (vertices.length === 4) {
                    // ... Rect optimization logic (simplified for brevity, re-using generic if fail)
                    // Re-implementing rect check briefly
                    const p0 = vertices[0];
                    const p1 = vertices[1];
                    const p2 = vertices[2];
                    const v1 = { x: p1.x - p0.x, y: p1.y - p0.y };
                    const v2 = { x: p2.x - p1.x, y: p2.y - p1.y };
                    const dot = v1.x * v2.x + v1.y * v2.y;
                    const len1 = Math.hypot(v1.x, v1.y);
                    const len2 = Math.hypot(v2.x, v2.y);
                    const isRect = Math.abs(dot) / (len1 * len2) < 0.1;

                    if (isRect) {
                        const width = len1;
                        const height = len2;
                        const angle = Math.atan2(v1.y, v1.x);
                        const midX = (p0.x + p2.x) / 2;
                        const midY = (p0.y + p2.y) / 2;
                        part = Bodies.rectangle(midX, midY, width, height, { isStatic: false, angle: angle });
                    }
                }

                if (!part) {
                    try {
                        part = Bodies.fromVertices(centroid.x, centroid.y, [vertices], { isStatic: false }, true);
                    } catch (e) { }
                }

                // Hull Fallback
                if (!part && vertices.length > 2) {
                    try {
                        const hull = Matter.Vertices.hull(vertices);
                        part = Bodies.fromVertices(centroid.x, centroid.y, [hull], { isStatic: false }, true);
                    } catch (e) { }
                }

                if (part) bodyParts.push(part);
            });

            if (bodyParts.length === 0) return null;

            if (bodyParts.length === 1) {
                // Return single body
                // Ensure properties are set
                const b = bodyParts[0];
                Body.set(b, { friction: 0.5, restitution: 0.2, frictionAir: 0.01 });
                return b;
            } else {
                // Compound Body
                const compound = Body.create({
                    parts: bodyParts,
                    friction: 0.5,
                    restitution: 0.2,
                    frictionAir: 0.01
                });
                return compound;
            }
        }
    };

    // 2. Populate World & Auto-Generate Constraints
    const bodyToPathInstance = new Map();
    const activeBodies = [];
    const fluidParticles = [];

    currentFrame.layers.forEach((layer, layerIndex) => {
        if (!layer.visible) return;

        layer.paths.forEach((path, pathIndex) => {
            const isSelected = selectedPathIds.has(path.id);

            if (isSelected) {
                if (path.isFluid) {
                    // Fluid Simulation logic with Volume Filling AND Multi-Part support
                    const strokeWidth = path.stroke && path.stroke.width ? path.stroke.width : 5;
                    const radius = Math.max(strokeWidth / 2, 2);

                    // Split if gaps exist
                    const pathParts = splitPathPoints(path.points);

                    pathParts.forEach(rawPoints => {
                        const points = rawPoints.map(p => ({ x: p.x, y: p.y })); // Clean points

                        // Improved IsClosed detection
                        const isClosed = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y) < 20 || path.tool === 'circle' || path.tool === 'rect';

                        const createdParticles = [];

                        // Function to add a particle
                        const addParticle = (x, y) => {
                            const particle = Bodies.circle(x, y, radius, {
                                friction: 0.0,
                                restitution: 0.9, // Very Bouncy / Fluid-like
                                render: { visible: false },
                                frictionAir: 0.05,
                                density: 0.005 // Light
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
                            createdParticles.push(particle);
                        };

                        const usedGrid = new Set();
                        // const gridKey = (p) => `${Math.round(p.x/radius)}_${Math.round(p.y/radius)}`; // Unused for now

                        if (isClosed) {
                            // FILL THE VOLUME
                            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                            points.forEach(p => {
                                minX = Math.min(minX, p.x);
                                minY = Math.min(minY, p.y);
                                maxX = Math.max(maxX, p.x);
                                maxY = Math.max(maxY, p.y);
                            });

                            const step = radius * 2.2;

                            // Simple Ray-Casting Point-in-Poly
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

                        // Outline / Stroke Fallback
                        for (let i = 0; i < points.length; i++) {
                            if (i % 2 !== 0 && points.length > 50) continue;
                            const p = points[i];
                            const nearby = createdParticles.some(cp => Math.hypot(cp.position.x - p.x, cp.position.y - p.y) < radius * 1.5);
                            if (!nearby) {
                                addParticle(p.x, p.y);
                            }
                        }
                    });

                } else {
                    // Dynamic Solid Body
                    const body = createBodyFromPath(path, false);
                    if (body) {
                        // Check for start delay
                        if (path.physicsDelay && path.physicsDelay > 0) {
                            Body.setStatic(body, true);
                        }

                        // Apply custom weight if specified
                        if (path.weight) {
                            Body.setMass(body, parseFloat(path.weight));
                        }

                        World.add(engine.world, body);
                        activeBodies.push({ body, path });

                        bodyToPathInstance.set(body.id, {
                            layerIndex,
                            pathIndex,
                            initialPoints: JSON.parse(JSON.stringify(path.points)),
                            initialBodyPos: { x: body.position.x, y: body.position.y },
                            initialBodyAngle: body.angle,
                            physicsDelay: path.physicsDelay || 0
                        });
                    }
                }
            } else {
                // Static
                const parts = createBodyFromPath(path, true);
                if (parts && parts.length > 0) {
                    World.add(engine.world, parts);
                }
            }
        });
    });

    // Auto-Connector logic
    const LINK_DISTANCE = 20; // Pixels
    const Constraints = Matter.Constraint;

    for (let i = 0; i < activeBodies.length; i++) {
        for (let j = i + 1; j < activeBodies.length; j++) {
            const b1 = activeBodies[i];
            const b2 = activeBodies[j];

            // For compound bodies, finding endpoints is trickier.
            // But b1.path.points still corresponds to the visual representation.
            // We can still use path points to find proximity.
            // However, the Constraint needs to be attached to the main Body.
            // Relative points calculation will still work since it's relative to body.position.

            const b1Endpoints = [b1.path.points[0], b1.path.points[b1.path.points.length - 1]];
            const b2Endpoints = [b2.path.points[0], b2.path.points[b2.path.points.length - 1]];
            const b1All = b1.path.points;
            const b2All = b2.path.points;

            let minDist = Infinity;
            let p1Best = null;
            let p2Best = null;

            // Check B1 Ends -> B2 All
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

            // Check B2 Ends -> B1 All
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

    // 3. Simulate and Record
    const generatedFrames = [];
    const timeStep = 1000 / 60; // 60 FPS

    for (let i = 0; i < numFrames; i++) {
        // Delayed activations
        bodyToPathInstance.forEach((data, bodyId) => {
            if (data.physicsDelay > 0 && i === data.physicsDelay) {
                const body = Composite.get(engine.world, bodyId, 'body');
                if (body) {
                    Body.setStatic(body, false);
                    Body.setVelocity(body, { x: 0, y: 0 });
                    Body.setAngularVelocity(body, 0);
                }
            }
        });

        fluidParticles.forEach((p) => {
            if (p.physicsDelay > 0 && i === p.physicsDelay) {
                Body.setStatic(p.body, false);
                Body.setVelocity(p.body, { x: 0, y: 0 });
            }
        });

        Engine.update(engine, timeStep);

        const newFrameLayer = JSON.parse(JSON.stringify(currentFrame.layers));

        // Remove fluid source paths
        const fluidSourceIds = new Set(fluidParticles.map(p => p.originalPathId));
        newFrameLayer.forEach(layer => {
            layer.paths = layer.paths.filter(p => !fluidSourceIds.has(p.id));
        });

        // Update dynamic paths
        bodyToPathInstance.forEach((data, bodyId) => {
            const body = Composite.get(engine.world, bodyId, 'body');
            if (!body) return;

            const targetLayer = newFrameLayer[data.layerIndex];
            if (!targetLayer || !targetLayer.paths[data.pathIndex]) return;

            const dx = body.position.x - data.initialBodyPos.x;
            const dy = body.position.y - data.initialBodyPos.y;
            const dAngle = body.angle - data.initialBodyAngle;

            // Apply Rigid Transform to ALL points (even with gaps) of the path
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
                if (p.isGap) pt.isGap = true; // Preserve gap flag
                return pt;
            });

            targetLayer.paths[data.pathIndex] = {
                ...targetLayer.paths[data.pathIndex],
                points: newPoints
            };
        });

        // Render Fluid Particles
        fluidParticles.forEach(p => {
            const layer = newFrameLayer[p.layerIndex];
            if (!layer) return;

            const steps = 8;
            const dropletPoints = [];
            for (let j = 0; j < steps; j++) {
                const theta = (j / steps) * Math.PI * 2;
                dropletPoints.push({
                    x: p.body.position.x + Math.cos(theta) * p.radius,
                    y: p.body.position.y + Math.sin(theta) * p.radius,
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

        generatedFrames.push({
            id: uuidv4(),
            layers: newFrameLayer
        });
    }

    return generatedFrames;
}
