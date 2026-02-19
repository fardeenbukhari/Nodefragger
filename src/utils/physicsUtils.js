
import Matter from 'matter-js';
import decomp from 'poly-decomp';
import { v4 as uuidv4 } from 'uuid';

// Configure decomp for Matter.js
try {
    Matter.Common.setDecomp(decomp);
} catch (e) {
    // Fallback for environments where Matter might not have Common.setDecomp exposed or different version
    window.decomp = decomp;
}

const getCentroid = (points) => {
    let x = 0, y = 0;
    points.forEach(p => {
        x += p.x;
        y += p.y;
    });
    return { x: x / points.length, y: y / points.length };
};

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

// Helper: Clean duplicate points
const cleanPoints = (rawPoints) => {
    const result = [];
    const threshold = 1.0;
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
    if (result.length > 2) {
        const first = result[0];
        const last = result[result.length - 1];
        if (Math.hypot(first.x - last.x, first.y - last.y) < threshold) {
            result.pop();
        }
    }
    return result;
};

export const createPhysicsEngine = (gravity = 1) => {
    const engine = Matter.Engine.create();
    engine.gravity.y = gravity;
    return engine;
};

export const createBodyFromPath = (path, isStatic) => {
    const Bodies = Matter.Bodies;
    const Body = Matter.Body;
    const strokeWidth = path.stroke && path.stroke.width ? path.stroke.width : 2;

    const hasGaps = path.points.some(p => p.isGap);
    const subPaths = hasGaps ? splitPathPoints(path.points) : [path.points];

    if (isStatic) {
        const allParts = [];

        subPaths.forEach(subPoints => {
            const points = subPoints.map(p => ({ x: p.x, y: p.y }));
            const minSegLen = 2;

            for (let i = 0; i < points.length - 1; i++) {
                const p1 = points[i];
                const p2 = points[i + 1];

                const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                if (length < minSegLen) continue;

                const x = (p1.x + p2.x) / 2;
                const y = (p1.y + p2.y) / 2;
                const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

                const segment = Bodies.rectangle(x, y, length, Math.max(strokeWidth, 20), {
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
        const bodyParts = [];

        subPaths.forEach(subPoints => {
            let points = subPoints.map(p => ({ x: p.x, y: p.y }));
            if (points.length < 3) return;

            const isClosed = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y) < 5;
            let vertices = [];

            if (!isClosed) {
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

            vertices = cleanPoints(vertices);
            const centroid = getCentroid(vertices);
            let part = null;

            // Rect check
            if (vertices.length === 4) {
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
                } catch (e) {
                    // Fallback if decomposition fails
                }
            }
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
            const b = bodyParts[0];
            Body.set(b, { friction: 0.5, restitution: 0.2, frictionAir: 0.01 });
            return b;
        } else {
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

export const initializePhysicsWorld = (engine, frame, selectedPathIds = new Set()) => {
    const World = Matter.World;
    const bodyToPathInstance = new Map();

    frame.layers.forEach((layer, layerIndex) => {
        if (!layer.visible) return;

        layer.paths.forEach((path, pathIndex) => {
            // If NO selection, EVERYTHING is dynamic (except maybe pinned stuff)
            // User Request: "Realtime Physics" usually implies everything falls unless static.
            // But existing logic is: Selection = Dynamic, Unselected = Static.
            // Let's stick to that for now, OR if nothing is selected, make EVERYTHING dynamic?
            // No, standard whiteboard physics: Draw ground (static), Draw ball (dynamic).
            // Usually distinguishing them is hard without UI.
            // Let's stick to logic: Selected = Dynamic. If nothing selected, maybe valid to say nothing moves.
            // But to be "Fun", maybe we should have a toggle "Make All Dynamic" or default to all dynamic if no selection?
            // Let's stick to: passed selectedPathIds are dynamic. 

            const isSelected = selectedPathIds.has(path.id);

            // Create Rigid Body
            if (path.isFluid || path.isSoftBody) {
                // SKIP complex fluid/soft body for now in simple Realtime Mode MVP to avoid complexity
                // Or implement if easy. For now, treat as rigid if selected.
            }

            const isStatic = !selectedPathIds.has(path.id);
            if (isStatic) {
                const parts = createBodyFromPath(path, true);
                if (parts && parts.length > 0) {
                    World.add(engine.world, parts);
                }
            } else {
                const body = createBodyFromPath(path, false);
                if (body) {
                    World.add(engine.world, body);
                    bodyToPathInstance.set(body.id, {
                        path,
                        initialPoints: path.points, // Keep ref to points for drawing
                        initialBodyPos: { x: body.position.x, y: body.position.y },
                        initialBodyAngle: body.angle
                    });
                }
            }
        });
    });

    return bodyToPathInstance;
};
