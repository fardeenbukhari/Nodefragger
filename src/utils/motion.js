/**
 * Motion Path Utilities
 * Handles generating frames for objects following a path
 */
import { v4 as uuidv4 } from 'uuid';

/**
 * Calculate total length of a path (points array)
 */
function getPathLength(points) {
    let length = 0;
    for (let i = 1; i < points.length; i++) {
        const dx = points[i].x - points[i - 1].x;
        const dy = points[i].y - points[i - 1].y;
        length += Math.sqrt(dx * dx + dy * dy);
    }
    return length;
}

/**
 * Get point and angle at a specific distance along the path
 */
function getPointAtDistance(points, targetDist) {
    let accumulatedDist = 0;

    for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const dist = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);

        if (accumulatedDist + dist >= targetDist) {
            // Target is in this segment
            const t = (targetDist - accumulatedDist) / dist;
            const x = p1.x + (p2.x - p1.x) * t;
            const y = p1.y + (p2.y - p1.y) * t;

            // Calculate angle
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

            return { x, y, angle };
        }

        accumulatedDist += dist;
    }

    // Fallback to last point
    const last = points[points.length - 1];
    const secondLast = points[points.length - 2] || points[0];
    const angle = Math.atan2(last.y - secondLast.y, last.x - secondLast.x);
    return { x: last.x, y: last.y, angle };
}

/**
 * Calculate centroid of a group of paths
 */
function getCentroid(paths) {
    let totalX = 0, totalY = 0, count = 0;

    paths.forEach(path => {
        path.points.forEach(p => {
            totalX += p.x;
            totalY += p.y;
            count++;
        });
    });

    if (count === 0) return { x: 0, y: 0 };
    return { x: totalX / count, y: totalY / count };
}

/**
 * Rotate a point around a center
 */
function rotatePoint(point, center, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const dx = point.x - center.x;
    const dy = point.y - center.y;

    return {
        x: center.x + (dx * cos - dy * sin),
        y: center.y + (dx * sin + dy * cos),
        pressure: point.pressure
    };
}

// Parameter-based interpolation (Node Density affects speed)
function getPointAtParameter(points, t) {
    if (points.length < 2) return { x: points[0].x, y: points[0].y, angle: 0 };

    // Clamp t
    const clampedT = Math.max(0, Math.min(1, t));

    // Map t to array index
    const maxIndex = points.length - 1;
    const virtualIndex = clampedT * maxIndex;

    const index = Math.floor(virtualIndex);
    const nextIndex = Math.min(index + 1, maxIndex);
    const fractional = virtualIndex - index; // 0..1 within the segment

    const p1 = points[index];
    const p2 = points[nextIndex];

    // Linear interpolation between the two specific nodes
    const x = p1.x + (p2.x - p1.x) * fractional;
    const y = p1.y + (p2.y - p1.y) * fractional;

    // Angle is simply direction of this specific segment
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

    return { x, y, angle };
}

/**
 * Calculate bounds of a group of paths
 */
function getBounds(paths) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    paths.forEach(path => {
        path.points.forEach(p => {
            if (p.x < minX) minX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.x > maxX) maxX = p.x;
            if (p.y > maxY) maxY = p.y;
        });
    });
    if (minX === Infinity) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, centerX: 0, centerY: 0 };
    return {
        minX, minY, maxX, maxY,
        width: maxX - minX,
        height: maxY - minY,
        centerX: (minX + maxX) / 2,
        centerY: (minY + maxY) / 2
    };
}

/**
 * Generate frames for objects following a motion path
 * @param {Array} objectPaths - The paths/objects to move
 * @param {Array} motionPathPoints - The points of the path to follow
 * @param {number} numFrames - Number of frames per object movement
 * @param {Object} options - { rotate: boolean, mode: 'group'|'individual', stagger: number, alignment: 'center'|'top'|'bottom' }
 * @param {Object} baseLayer - The layer template to use for new frames
 */
export function generateMotionFrames(objectPaths, motionPathPoints, numFrames, options, baseLayer) {
    const { rotate, mode, stagger = 0, alignment = 'center' } = options || {};
    // Fallback if options is boolean (legacy support)
    const isRotate = typeof options === 'boolean' ? options : rotate;
    const isGroup = (mode || 'group') === 'group';
    const staggerFrames = isGroup ? 0 : (stagger || 0);

    const totalFrames = numFrames + (objectPaths.length - 1) * staggerFrames;
    const frames = [];

    // Pre-calculate centers and bounds
    const groupBounds = getBounds(objectPaths);

    // Helper to get anchor based on alignment
    const getAnchor = (bounds) => {
        if (alignment === 'top') return { x: bounds.centerX, y: bounds.minY };    // Object hangs below path
        if (alignment === 'bottom') return { x: bounds.centerX, y: bounds.maxY }; // Object sits on path
        return { x: bounds.centerX, y: bounds.centerY };
    };

    const groupAnchor = getAnchor(groupBounds);
    const objectAnchors = objectPaths.map(p => getAnchor(getBounds([p])));

    // Initial Angle based on first motion segment
    const startPointInfo = getPointAtParameter(motionPathPoints, 0);
    const startAngle = startPointInfo.angle;

    for (let f = 0; f < totalFrames; f++) {
        // Create new paths for this frame
        const newPaths = objectPaths.map((path, i) => {
            let t = 0;

            // Calculate t based on mode
            if (isGroup) {
                t = f / (numFrames - 1);
                if (t > 1) t = 1;
            } else {
                // Individual with Stagger
                const startFrame = i * staggerFrames;
                const endFrame = startFrame + numFrames - 1;

                if (f < startFrame) t = 0;
                else if (f > endFrame) t = 1;
                else t = (f - startFrame) / (numFrames - 1);
            }

            // Get Target Position on Path
            const targetPos = getPointAtParameter(motionPathPoints, t);

            // Calculate Transform Deltas
            let dx, dy, rotAngle;
            let anchor;

            if (isGroup) {
                anchor = groupAnchor;
                // Move Anchor to Target
                dx = targetPos.x - anchor.x;
                dy = targetPos.y - anchor.y;
                rotAngle = isRotate ? (targetPos.angle - startAngle) : 0;
            } else {
                anchor = objectAnchors[i];
                dx = targetPos.x - anchor.x;
                dy = targetPos.y - anchor.y;
                rotAngle = isRotate ? (targetPos.angle - startAngle) : 0;
            }

            // Apply Transform
            const newPoints = path.points.map(p => {
                let transformed = { ...p };
                // 1. Rotate around anchor (e.g., bottom of feet)
                if (rotAngle !== 0) {
                    transformed = rotatePoint(transformed, anchor, rotAngle);
                }
                // 2. Translate (move anchor to path point)
                transformed.x += dx;
                transformed.y += dy;
                return transformed;
            });

            return {
                ...path,
                id: path.id,
                points: newPoints,
                stroke: { ...path.stroke }
            };
        });

        // Create Frame
        const newFrame = {
            id: uuidv4(),
            layers: [{
                ...baseLayer,
                id: baseLayer.id,
                paths: [
                    ...newPaths
                ]
            }]
        };

        frames.push(newFrame);

        if (isGroup && f >= numFrames - 1) break;
    }

    return frames;
}

/**
 * Generate frames for multiple object sets following different paths simultaneously
 * @param {Array} motionGroups - Array of { objectPaths: [], motionPathPoints: [], options: {} }
 * @param {number} totalFrames - Total duration (max of all groups)
 * @param {Object} baseLayer - The layer template
 */
export function generateMultipleMotionFrames(motionGroups, totalFrames, baseLayer) {
    const frames = [];

    // Pre-calculate data for each group
    const groupsData = motionGroups.map(group => {
        const { objectPaths, motionPathPoints, options } = group;
        const { rotate, mode, stagger = 0, alignment = 'center' } = options || {};
        const isRotate = typeof options === 'boolean' ? options : rotate;
        const isGroup = (mode || 'group') === 'group';
        const staggerFrames = isGroup ? 0 : (stagger || 0);

        // Calculate Bounds and Anchors
        const groupBounds = getBounds(objectPaths);

        const getAnchor = (bounds) => {
            if (alignment === 'top') return { x: bounds.centerX, y: bounds.minY };
            if (alignment === 'bottom') return { x: bounds.centerX, y: bounds.maxY };
            return { x: bounds.centerX, y: bounds.centerY };
        };

        const groupAnchor = getAnchor(groupBounds);
        const objectAnchors = objectPaths.map(p => getAnchor(getBounds([p])));

        const startPointInfo = getPointAtParameter(motionPathPoints, 0);

        return {
            ...group,
            isRotate, isGroup, staggerFrames,
            groupAnchor, objectAnchors, startPointInfo,
            numFrames: totalFrames // Use global duration
        };
    });

    for (let f = 0; f < totalFrames; f++) {
        let framePaths = []; // Start with empty array instead of ref paths

        // For each group, calculate new positions for this frame 'f'
        groupsData.forEach(g => {
            const { objectPaths, motionPathPoints, isRotate, isGroup, staggerFrames,
                groupAnchor, objectAnchors, startPointInfo, numFrames } = g;

            const startAngle = startPointInfo.angle;

            const movedPaths = objectPaths.map((path, i) => {
                let t = 0;

                if (isGroup) {
                    t = f / (numFrames - 1);
                    if (t > 1) t = 1;
                } else {
                    const startFrame = i * staggerFrames;
                    const endFrame = startFrame + numFrames - 1;
                    if (f < startFrame) t = 0;
                    else if (f > endFrame) t = 1;
                    else t = (f - startFrame) / (numFrames - 1);
                }

                if (t > 1) t = 1;

                const targetPos = getPointAtParameter(motionPathPoints, t);
                let dx, dy, rotAngle, anchor;

                if (isGroup) {
                    anchor = groupAnchor;
                    dx = targetPos.x - anchor.x;
                    dy = targetPos.y - anchor.y;
                    rotAngle = isRotate ? (targetPos.angle - startAngle) : 0;
                } else {
                    anchor = objectAnchors[i];
                    dx = targetPos.x - anchor.x;
                    dy = targetPos.y - anchor.y;
                    rotAngle = isRotate ? (targetPos.angle - startAngle) : 0;
                }

                // Transform points
                const newPoints = path.points.map(p => {
                    let transformed = { ...p };
                    if (rotAngle !== 0) transformed = rotatePoint(transformed, anchor, rotAngle);
                    transformed.x += dx;
                    transformed.y += dy;
                    return transformed;
                });

                return {
                    ...path,
                    id: path.id,
                    points: newPoints,
                    stroke: { ...path.stroke }
                };
            });

            framePaths = [...framePaths, ...movedPaths];
        });

        const newFrame = {
            id: uuidv4(),
            layers: [{
                ...baseLayer,
                id: baseLayer.id,
                paths: framePaths
            }]
        };
        frames.push(newFrame);
    }
    return frames;
}
