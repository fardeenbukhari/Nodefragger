/**
 * Canvas utility functions for NodeFragger
 * Handles stroke interpolation, pressure simulation, and rendering
 */

/**
 * Smooth stroke interpolation using Catmull-Rom splines
 * @param {Array} points - Array of {x, y, pressure} points
 * @returns {Array} Interpolated points
 */
export function interpolateStroke(points) {
    if (points.length < 2) return points;

    // Helper to interpolate a single segment
    const interpolateSegment = (segPoints) => {
        if (segPoints.length < 2) return segPoints;
        const interpolated = [];
        const tension = 0.5;

        for (let i = 0; i < segPoints.length - 1; i++) {
            const p0 = segPoints[Math.max(0, i - 1)];
            const p1 = segPoints[i];
            const p2 = segPoints[i + 1];
            const p3 = segPoints[Math.min(segPoints.length - 1, i + 2)];

            const steps = 10;
            for (let t = 0; t < steps; t++) {
                const t_norm = t / steps;
                const point = catmullRom(p0, p1, p2, p3, t_norm, tension);
                // Ensure interpolated points don't carry the gap flag (it should only be on original start points)
                delete point.isGap;
                interpolated.push(point);
            }
        }
        interpolated.push(segPoints[segPoints.length - 1]);
        return interpolated;
    };

    // Split by gaps
    let segments = [];
    let current = [];
    points.forEach(p => {
        if (p.isGap && current.length > 0) {
            segments.push(current);
            current = [];
        }
        current.push(p);
    });
    if (current.length > 0) segments.push(current);

    // Interpolate & Rejoin
    const result = [];
    segments.forEach((seg, i) => {
        const interpolated = interpolateSegment(seg);
        if (interpolated.length > 0) {
            // Restore gap flag for start of new segments (except first)
            if (i > 0) interpolated[0].isGap = true;
            result.push(...interpolated);
        }
    });

    return result;
}

/**
 * Catmull-Rom spline interpolation
 */
function catmullRom(p0, p1, p2, p3, t, tension) {
    const t2 = t * t;
    const t3 = t2 * t;

    const v0 = (p2.x - p0.x) * tension;
    const v1 = (p3.x - p1.x) * tension;
    const x = (2 * p1.x - 2 * p2.x + v0 + v1) * t3 +
        (-3 * p1.x + 3 * p2.x - 2 * v0 - v1) * t2 +
        v0 * t + p1.x;

    const v0y = (p2.y - p0.y) * tension;
    const v1y = (p3.y - p1.y) * tension;
    const y = (2 * p1.y - 2 * p2.y + v0y + v1y) * t3 +
        (-3 * p1.y + 3 * p2.y - 2 * v0y - v1y) * t2 +
        v0y * t + p1.y;

    const pressure = p1.pressure + (p2.pressure - p1.pressure) * t;

    return { ...p1, x, y, pressure };
}

/**
 * Simulate pressure for devices without pen pressure support
 * Uses velocity-based pressure simulation
 */
export function simulatePressure(points, baseSpeed = 10) {
    if (points.length < 2) {
        return points.map(p => ({ ...p, pressure: 0.5 }));
    }

    return points.map((point, i) => {
        if (i === 0 || point.isGap) return { ...point, pressure: 0.5 };

        const prev = points[i - 1];
        if (prev.isGap) return { ...point, pressure: 0.5 };

        const dx = point.x - prev.x;
        const dy = point.y - prev.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Faster movement = lower pressure (more natural feel)
        const speed = distance;
        const pressure = Math.max(0.1, Math.min(1, 1 - (speed / baseSpeed)));

        return { ...point, pressure };
    });
}

/**
 * Draw a smooth stroke on canvas
 */
export function drawStroke(ctx, points, style) {
    if (!points || points.length === 0) return;
    if (points.length < 2 && style.tool !== 'text') return;

    const { color, width, opacity = 1, tool, glow } = style;

    ctx.save();

    // Set opacity once at the beginning to avoid compounding
    ctx.globalAlpha = opacity;

    // Apply Neon Glow if enabled
    if (glow && glow > 0) {
        // Performance Optimization: Clamp blur radius to avoid browser lag
        const blurRadius = width * (2 + glow * 5);
        ctx.shadowBlur = Math.min(60, blurRadius); // Cap at 60px radius
        ctx.shadowColor = color;
    }

    // Eraser uses destination-out for traditional brush erasing
    if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1; // Eraser always at full opacity
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Use pressure-sensitive erasing
        drawPressureStroke(ctx, points, width);
    } else if (tool === 'text') {
        // Text Rendering
        const text = style.text;
        if (text) {
            const fontSize = style.fontSize || 24; // Default to 24px
            const fontFamily = style.fontFamily || 'Inter, sans-serif';
            const textAlign = style.textAlign || 'left';
            const rotation = style.rotation || 0;

            // Apply rotation if present
            if (rotation !== 0) {
                ctx.translate(points[0].x, points[0].y);
                ctx.rotate(rotation);
                ctx.translate(-points[0].x, -points[0].y);
            }

            ctx.font = `${fontSize}px ${fontFamily}`;
            ctx.fillStyle = color;
            // opacity already set above
            ctx.textBaseline = 'top';
            ctx.textAlign = textAlign;

            ctx.fillText(text, points[0].x, points[0].y);
        }
    } else {
        // Group points by segments (separated by isGap)
        const segments = [];
        let cur = [];
        points.forEach(p => {
            if (p.isGap && cur.length > 0) {
                segments.push(cur);
                cur = [];
            }
            cur.push(p);
        });
        if (cur.length > 0) segments.push(cur);

        // Process each segment individually to ensure correct layering (Fill -> Stroke for each component)
        segments.forEach(seg => {
            if (seg.length < 2) return;

            // 1. FILL: Segment-specific fill if available
            const segmentFill = seg[0].fill || style.fill;
            if (segmentFill) {
                ctx.save();
                ctx.fillStyle = segmentFill;
                ctx.beginPath();
                ctx.moveTo(seg[0].x, seg[0].y);
                for (let i = 1; i < seg.length; i++) {
                    ctx.lineTo(seg[i].x, seg[i].y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }

            // 2. STROKE: Segment-specific stroke
            ctx.save();
            ctx.strokeStyle = seg[0].color || color;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            if (tool === 'pencil') {
                ctx.globalAlpha = opacity * 0.6;
                drawTexturedStroke(ctx, seg, width);
            } else if (tool === 'brush') {
                drawPressureStroke(ctx, seg, width);
            } else {
                ctx.lineWidth = width;
                const segHasMultiColor = seg.some((p, idx) => idx > 0 && p.color && p.color !== seg[0].color);

                if (segHasMultiColor) {
                    for (let i = 1; i < seg.length; i++) {
                        const p1 = seg[i - 1];
                        const p2 = seg[i];
                        if (p2.isGap) continue;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = p1.color || seg[0].color || color;
                        ctx.stroke();
                    }
                } else {
                    ctx.beginPath();
                    ctx.moveTo(seg[0].x, seg[0].y);
                    for (let i = 1; i < seg.length; i++) {
                        ctx.lineTo(seg[i].x, seg[i].y);
                    }
                    ctx.stroke();
                }
            }
            ctx.restore();
        });
    }

    ctx.restore();
}

/**
 * Draw pressure-sensitive stroke
 */
function drawPressureStroke(ctx, points, baseWidth) {
    for (let i = 1; i < points.length; i++) {
        const p1 = points[i - 1];
        const p2 = points[i];

        if (p2.isGap) continue;

        const pressure = (p1.pressure + p2.pressure) / 2;
        const width = baseWidth * pressure;

        if (p1.color) ctx.strokeStyle = p1.color;

        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
}

/**
 * Draw textured stroke (for pencil tool)
 */
function drawTexturedStroke(ctx, points, baseWidth) {
    for (let i = 1; i < points.length; i++) {
        const p1 = points[i - 1];
        const p2 = points[i];

        if (p2.isGap) continue;

        const pressure = (p1.pressure + p2.pressure) / 2;
        const width = baseWidth * pressure;

        // Add slight jitter for texture
        const jitterX = (Math.random() - 0.5) * 0.5;
        const jitterY = (Math.random() - 0.5) * 0.5;

        if (p1.color) ctx.strokeStyle = p1.color;

        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p1.x + jitterX, p1.y + jitterY);
        ctx.lineTo(p2.x + jitterX, p2.y + jitterY);
        ctx.stroke();
    }
}

/**
 * Check if a point is near a stroke (for eraser)
 */
export function isPointNearStroke(point, stroke, threshold = 10) {
    for (let i = 0; i < stroke.points.length; i++) {
        const p = stroke.points[i];
        const dx = point.x - p.x;
        const dy = point.y - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < threshold + (stroke.stroke?.width || 4) / 2) {
            return true;
        }
    }
    return false;
}

/**
 * Get bounding box of a stroke
 */
export function getStrokeBounds(stroke) {
    if (!stroke.points || stroke.points.length === 0) {
        return { x: 0, y: 0, width: 0, height: 0 };
    }

    // Special handling for text objects
    if (stroke.tool === 'text') {
        const text = stroke.stroke?.text || '';
        const fontSize = stroke.stroke?.fontSize || 24;
        const textAlign = stroke.stroke?.textAlign || 'left';

        // Approximate text width (rough estimate: 0.75 * fontSize per character)
        // For more accuracy, we'd need to measure with canvas.measureText, but this is good enough
        const charWidth = fontSize * 0.75;
        const textWidth = text.length * charWidth;
        const textHeight = fontSize * 1.2; // Include line height

        const x = stroke.points[0].x;
        const y = stroke.points[0].y;

        // Calculate bounding box that encompasses the text based on alignment
        // The box should always fully wrap the text, regardless of alignment
        let boxX = x;

        // Adjust box position based on text alignment so it always wraps the text
        if (textAlign === 'center') {
            // For center-aligned text, box should be centered on the anchor
            boxX = x - textWidth / 2;
        } else if (textAlign === 'right') {
            // For right-aligned text, box should extend left from anchor
            boxX = x - textWidth;
        }
        // For left-aligned text, box starts at anchor (no adjustment needed)

        return {
            x: boxX,
            y: y,
            width: textWidth,
            height: textHeight
        };
    }

    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    stroke.points.forEach(p => {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
    });

    const padding = (stroke.stroke?.width || 4) / 2;

    return {
        x: minX - padding,
        y: minY - padding,
        width: maxX - minX + padding * 2,
        height: maxY - minY + padding * 2
    };
}

/**
 * Transform points (for selection tool)
 */
export function transformPoints(points, transform) {
    const { translateX, translateY, scale, rotation, centerX, centerY } = transform;

    return points.map(p => {
        // Translate to origin
        let x = p.x - centerX;
        let y = p.y - centerY;

        // Scale
        if (scale) {
            x *= scale;
            y *= scale;
        }

        // Rotate
        if (rotation) {
            const cos = Math.cos(rotation);
            const sin = Math.sin(rotation);
            const newX = x * cos - y * sin;
            const newY = x * sin + y * cos;
            x = newX;
            y = newY;
        }

        // Translate back and apply offset
        x += centerX + (translateX || 0);
        y += centerY + (translateY || 0);

        return { ...p, x, y };
    });
}

/**
 * Simplify stroke points (Douglas-Peucker algorithm)
 * Reduces point count while maintaining shape
 */
export function simplifyStroke(points, tolerance = 2) {
    if (points.length < 3) return points;

    // Split into segments by gaps to preserve gaps
    let segments = [];
    let current = [];
    points.forEach(p => {
        if (p.isGap && current.length > 0) {
            segments.push(current);
            current = [];
        }
        current.push(p);
    });
    if (current.length > 0) segments.push(current);

    const sqTolerance = tolerance * tolerance;

    function getSqSegDist(p, p1, p2) {
        let x = p1.x;
        let y = p1.y;
        let dx = p2.x - x;
        let dy = p2.y - y;

        if (dx !== 0 || dy !== 0) {
            const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);

            if (t > 1) {
                x = p2.x;
                y = p2.y;
            } else if (t > 0) {
                x += dx * t;
                y += dy * t;
            }
        }

        dx = p.x - x;
        dy = p.y - y;

        return dx * dx + dy * dy;
    }

    function simplifyDouglasPeucker(segPoints, sqTolerance) {
        const len = segPoints.length;
        if (len < 3) return segPoints;

        const markers = new Array(len).fill(0);
        let stack = [[0, len - 1]];

        markers[0] = markers[len - 1] = 1;

        while (stack.length) {
            const [first, last] = stack.pop();
            let maxSqDist = 0;
            let index = 0;

            for (let i = first + 1; i < last; i++) {
                const sqDist = getSqSegDist(segPoints[i], segPoints[first], segPoints[last]);

                if (sqDist > maxSqDist) {
                    index = i;
                    maxSqDist = sqDist;
                }
            }

            if (maxSqDist > sqTolerance) {
                markers[index] = 1;
                stack.push([first, index], [index, last]);
            }
        }

        const simplified = [];
        for (let i = 0; i < len; i++) {
            if (markers[i]) {
                simplified.push(segPoints[i]);
            }
        }
        return simplified;
    }

    // Simplify each segment independently
    const result = [];
    segments.forEach((seg, i) => {
        const simplified = simplifyDouglasPeucker(seg, sqTolerance);
        if (simplified.length > 0) {
            // Restore gap flag if the original segment start was a gap
            if (i > 0) simplified[0].isGap = true;
            else if (seg[0].isGap) simplified[0].isGap = true;
            result.push(...simplified);
        }
    });

    return result;
}

/**
 * Render a single path to canvas context
 * Used for export functionality
 */
export function renderPathToCanvas(ctx, path) {
    if (!path || !path.points || path.points.length === 0) return;

    const style = {
        color: path.stroke?.color || '#ffffff',
        width: path.stroke?.width || 4,
        opacity: path.stroke?.opacity || 1,
        tool: path.tool || 'brush',
        fill: path.stroke?.fill,
        text: path.stroke?.text,
        fontSize: path.stroke?.fontSize,
        fontFamily: path.stroke?.fontFamily,
        textAlign: path.stroke?.textAlign,
        glow: path.stroke?.glow,
        rotation: path.rotation || 0
    };

    drawStroke(ctx, path.points, style);
}
/**
 * Blend multiple hex colors into one
 */
export function blendHexColors(colors) {
    if (!colors || colors.length === 0) return '#ffffff';
    if (colors.length === 1) return colors[0];

    let r = 0, g = 0, b = 0;

    colors.forEach(color => {
        try {
            // Handle #rgb or #rrggbb
            let hex = color.replace('#', '');
            if (hex.length === 3) {
                hex = hex.split('').map(c => c + c).join('');
            }
            if (hex.length !== 6) {
                // Return default if invalid hex
                return;
            }

            const val = parseInt(hex, 16);
            r += (val >> 16) & 255;
            g += (val >> 8) & 255;
            b += val & 255;
        } catch (e) {
            console.error('Invalid color for blending:', color);
        }
    });

    const n = colors.length;
    const avgR = Math.round(r / n);
    const avgG = Math.round(g / n);
    const avgB = Math.round(b / n);

    const toHex = (c) => {
        const h = Math.max(0, Math.min(255, c)).toString(16);
        return h.length === 1 ? '0' + h : h;
    };

    return `#${toHex(avgR)}${toHex(avgG)}${toHex(avgB)}`;
}
