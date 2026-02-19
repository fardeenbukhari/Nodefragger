/**
 * Utility functions for vector morphing/interpolation
 */
import { v4 as uuidv4 } from 'uuid';

/**
 * Calculate total length of a path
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
 * Resample a path to have exactly numPoints evenly spaced
 */
function resamplePath(points, numPoints) {
    if (!points || points.length === 0) return [];
    if (points.length === 1) return Array(numPoints).fill({ ...points[0] });

    const totalLength = getPathLength(points);
    const segmentLength = totalLength / (numPoints - 1);

    const newPoints = [{ ...points[0] }];
    let currentDist = 0;
    let pointIndex = 0; // Current segment start index

    // We want to generate numPoints - 2 intermediates + last point.
    // Easier approach: Walk along the path.

    // Copy the original structure to find properties to interpolate (pressure)
    // For now, linear interpolate x, y, pressure.

    let accumulatedDist = 0;

    for (let i = 1; i < numPoints - 1; i++) {
        const targetDist = i * segmentLength;

        // Advance original points until we encompass the targetDist
        while (pointIndex < points.length - 1 && accumulatedDist + distance(points[pointIndex], points[pointIndex + 1]) < targetDist) {
            accumulatedDist += distance(points[pointIndex], points[pointIndex + 1]);
            pointIndex++;
        }

        // Now target is between pointIndex and pointIndex+1
        const p1 = points[pointIndex];
        const p2 = points[pointIndex + 1] || points[points.length - 1]; // Fallback

        const distSoFar = accumulatedDist;
        const segmentDist = distance(p1, p2);

        const t = segmentDist === 0 ? 0 : (targetDist - distSoFar) / segmentDist;

        newPoints.push({
            x: p1.x + (p2.x - p1.x) * t,
            y: p1.y + (p2.y - p1.y) * t,
            pressure: (p1.pressure || 0.5) + ((p2.pressure || 0.5) - (p1.pressure || 0.5)) * t,
            color: p1.color,
            fill: p1.fill,
            isGap: p1.isGap
        });
    }

    newPoints.push({ ...points[points.length - 1] });
    return newPoints;
}

function distance(p1, p2) {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

function getCentroid(points) {
    if (!points || points.length === 0) return { x: 0, y: 0 };
    let sx = 0, sy = 0;
    for (let p of points) {
        sx += p.x;
        sy += p.y;
    }
    return { x: sx / points.length, y: sy / points.length };
}

/**
 * Sample a recorded animation track at factor t (0-1)
 * @param {Object} track - Object containing {x: [], y: [], scale: [], rotation: []} samples
 * @param {number} t - Interpolation factor
 * @param {number} speed - Speed multiplier
 */
function sampleTrack(track, t, speed = 1.0) {
    const result = { x: 0, y: 0, scale: 1, rotation: 0 };
    if (!track) return result;

    Object.keys(result).forEach(key => {
        const samples = track[key];
        if (!samples || samples.length === 0) return;
        if (samples.length === 1) {
            result[key] = samples[0][key];
            return;
        }

        // t is now absolute time in ms (e.g., from playback clock)
        const minT = samples[0].t;
        const maxT = samples[samples.length - 1].t;
        const duration = maxT - minT;

        let targetT = (t * speed);

        if (duration > 0) {
            // Simple looping: wrap within the recording's time range
            targetT = minT + (targetT % duration);
        } else {
            targetT = minT;
        }

        // Clamp just in case of floating point issues
        targetT = Math.max(minT, Math.min(maxT, targetT));

        // Find samples to interpolate between
        let i = 0;
        while (i < samples.length - 1 && samples[i + 1].t < targetT) {
            i++;
        }

        const s1 = samples[i];
        const s2 = samples[i + 1] || s1;
        const dt = (s2.t - s1.t) || 1;
        const factor = (targetT - s1.t) / dt;

        result[key] = s1[key] + (s2[key] - s1[key]) * factor;
    });

    return result;
}

/**
 * Apply transform to points around a pivot
 */
function applyTransform(points, transform, pivot) {
    const { x: tx, y: ty, scale, rotation } = transform;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    return points.map(p => {
        // Translate to pivot
        let px = p.x - pivot.x;
        let py = p.y - pivot.y;

        // Scale
        px *= scale;
        py *= scale;

        // Rotate
        const rx = px * cos - py * sin;
        const ry = px * sin + py * cos;

        // Translate back + apply track translation
        return {
            ...p,
            x: rx + pivot.x + tx,
            y: ry + pivot.y + ty
        };
    });
}

/**
 * Generate a single interpolated frame between start and end at factor t (0-1)
 */
export function interpolateFrames(startFrame, endFrame, t, motionSpeed = 1.0, trackT = null) {
    // If trackT is not provided, default to t
    const actualTrackT = trackT !== null ? trackT : t;

    // We don't return early for t <= 0 or t >= 1 because we still need to apply animation tracks 
    // if they exist for the frame.
    t = Math.max(0, Math.min(1, t));

    // 1. Prepare layer/path mapping (cached for generateZwischens, but here we do it ad-hoc)
    // In a production app, we'd cache the 'mapping' object to avoid recalculating resamples.
    const newFrame = {
        id: uuidv4(),
        isMorphed: true,
        layers: [],
        camera: (startFrame.camera && endFrame.camera) ? {
            x: startFrame.camera.x + (endFrame.camera.x - startFrame.camera.x) * t,
            y: startFrame.camera.y + (endFrame.camera.y - startFrame.camera.y) * t,
            zoom: startFrame.camera.zoom + (endFrame.camera.zoom - startFrame.camera.zoom) * t,
            centerX: (typeof startFrame.camera.centerX === 'number' && typeof endFrame.camera.centerX === 'number')
                ? startFrame.camera.centerX + (endFrame.camera.centerX - startFrame.camera.centerX) * t
                : undefined,
            centerY: (typeof startFrame.camera.centerY === 'number' && typeof endFrame.camera.centerY === 'number')
                ? startFrame.camera.centerY + (endFrame.camera.centerY - startFrame.camera.centerY) * t
                : undefined
        } : (startFrame.camera ? { ...startFrame.camera } : null)
    };

    startFrame.layers.forEach((startLayer, lIdx) => {
        const endLayer = endFrame.layers[lIdx];
        if (!endLayer) {
            newFrame.layers.push({ ...startLayer, id: uuidv4() });
            return;
        }

        const newPaths = startLayer.paths.map((startPath, pIdx) => {
            const endPath = endLayer.paths[pIdx];
            if (!endPath) return { ...startPath };

            // Growth Detection
            // Simple Linear Interpolation (Same point count, usually same object)
            if (startPath.points.length === endPath.points.length) {
                let points = startPath.points.map((p1, i) => {
                    const p2 = endPath.points[i];
                    return {
                        x: p1.x + (p2.x - p1.x) * t,
                        y: p1.y + (p2.y - p1.y) * t,
                        pressure: (p1.pressure || 0.5) + ((p2.pressure || 0.5) - (p1.pressure || 0.5)) * t,
                        color: p1.color,
                        fill: p1.fill,
                        isGap: p1.isGap
                    };
                });

                // Apply recorded tracks if available
                if (startFrame.animationTracks && startFrame.animationTracks[startPath.id]) {
                    const transform = sampleTrack(startFrame.animationTracks[startPath.id], actualTrackT, motionSpeed);
                    const centroid = getCentroid(points);
                    points = applyTransform(points, transform, centroid);
                }

                return { ...startPath, points, stroke: { ...startPath.stroke } };
            }

            // Logic for "Growing" lines (Drawing effect)
            // Only if it is the SAME object ID (strict) and points are increasing
            const isGrowth = startPath.id === endPath.id && endPath.points.length > startPath.points.length;

            if (isGrowth) {
                // ... (keep existing growth logic)
                const startCount = startPath.points.length;
                const endCount = endPath.points.length;
                const currentCountFloat = startCount + (endCount - startCount) * t;

                const wholePoints = Math.floor(currentCountFloat);
                const fract = currentCountFloat - wholePoints;

                const points = [];

                // Re-interpolate all existing points to match new shape
                // BUT for growth, usually the start points match end points exactly up to index
                // So we can arguably just take endPath.points[i] for the stable part?
                // Actually, if the line is also *moving* while growing, we need interpolation.
                // If it's just drawing on, startPath points are typically subsets of endPath points.

                // Standard approach:
                // 1. Interpolate the common segment (0 to startCount)
                // 2. Append the new segment (startCount to current frame)

                for (let i = 0; i < wholePoints; i++) {
                    if (i < startCount) {
                        const pStart = startPath.points[i];
                        const pEnd = endPath.points[i];
                        points.push({
                            x: pStart.x + (pEnd.x - pStart.x) * t,
                            y: pStart.y + (pEnd.y - pStart.y) * t,
                            pressure: (pStart.pressure || 0.5) + ((pEnd.pressure || 0.5) - (pStart.pressure || 0.5)) * t,
                            color: pStart.color,
                            fill: pStart.fill,
                            isGap: pStart.isGap
                        });
                    } else {
                        // New points appearing
                        points.push({ ...endPath.points[i] });
                    }
                }

                // 2. Interpolate the "growing tip"
                if (fract > 0 && wholePoints < endCount) {
                    const pPrev = endPath.points[wholePoints - 1];
                    const pNext = endPath.points[wholePoints];
                    if (pPrev && pNext) {
                        points.push({
                            x: pPrev.x + (pNext.x - pPrev.x) * fract,
                            y: pPrev.y + (pNext.y - pPrev.y) * fract,
                            pressure: (pPrev.pressure || 0.5) + ((pNext.pressure || 0.5) - (pPrev.pressure || 0.5)) * fract,
                            color: pPrev.color,
                            fill: pPrev.fill,
                            isGap: pPrev.isGap
                        });
                    }
                }

                let finalPoints = points;

                // Apply recorded tracks if available
                if (startFrame.animationTracks && startFrame.animationTracks[startPath.id]) {
                    const transform = sampleTrack(startFrame.animationTracks[startPath.id], actualTrackT, motionSpeed);
                    const centroid = getCentroid(finalPoints);
                    finalPoints = applyTransform(finalPoints, transform, centroid);
                }

                return { ...startPath, points: finalPoints, stroke: { ...startPath.stroke } };
            }

            // Fallback: Resample and Morph
            // Note: Ad-hoc resampling is expensive but okay for individual frame calls.
            const count = Math.max(startPath.points.length, endPath.points.length, 50);
            const sPoints = resamplePath(startPath.points, count);
            const ePoints = resamplePath(endPath.points, count);

            const sCentroid = getCentroid(sPoints);
            const eCentroid = getCentroid(ePoints);
            const cx = sCentroid.x + (eCentroid.x - sCentroid.x) * t;
            const cy = sCentroid.y + (eCentroid.y - sCentroid.y) * t;

            const morphedPoints = sPoints.map((sp, i) => {
                const ep = ePoints[i];
                const sdx = sp.x - sCentroid.x, sdy = sp.y - sCentroid.y;
                const sr = Math.sqrt(sdx * sdx + sdy * sdy), stheta = Math.atan2(sdy, sdx);
                const edx = ep.x - eCentroid.x, edy = ep.y - eCentroid.y;
                const er = Math.sqrt(edx * edx + edy * edy), etheta = Math.atan2(edy, edx);

                const r = sr + (er - sr) * t;
                let dTheta = etheta - stheta;
                while (dTheta <= -Math.PI) dTheta += Math.PI * 2;
                while (dTheta > Math.PI) dTheta -= Math.PI * 2;
                const theta = stheta + dTheta * t;

                return {
                    x: cx + r * Math.cos(theta),
                    y: cy + r * Math.sin(theta),
                    pressure: (sp.pressure || 0.5) + ((ep.pressure || 0.5) - (sp.pressure || 0.5)) * t,
                    color: sp.color,
                    fill: sp.fill,
                    isGap: sp.isGap
                };
            });

            let points = morphedPoints;

            // Apply recorded tracks if available
            if (startFrame.animationTracks && startFrame.animationTracks[startPath.id]) {
                const transform = sampleTrack(startFrame.animationTracks[startPath.id], actualTrackT, motionSpeed);
                const centroid = getCentroid(points);
                points = applyTransform(points, transform, centroid);
            }

            return { ...startPath, points };
        });

        newFrame.layers.push({ ...startLayer, id: startLayer.id, paths: newPaths });
    });

    return newFrame;
}

/**
 * Generate intermediate frames between startFrame and endFrame
 * Uses Polar Interpolation to preserve volume during rotation
 * @param {Object} startFrame 
 * @param {Object} endFrame 
 * @param {number} steps Number of intermediate frames to generate
 */
export function generateZwischens(startFrame, endFrame, steps) {
    const intermediates = [];
    for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        intermediates.push(interpolateFrames(startFrame, endFrame, t));
    }
    return intermediates;
}
