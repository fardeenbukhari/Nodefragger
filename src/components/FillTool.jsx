import React, { useRef, useEffect, useState } from 'react';
import { Droplet } from 'lucide-react';

/**
 * FillTool Component
 * Implements flood fill (paint bucket) functionality similar to Procreate's ColorDrop
 * - Click/tap to fill enclosed areas
 * - Drag color swatch and drop to fill
 */
export default function FillTool({
    currentFrame,
    currentLayerIndex,
    fillColor,
    fillOpacity,
    tolerance,
    onAddPath,
    viewTransform,
    isActive
}) {
    const canvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragPosition, setDragPosition] = useState(null);
    const [previewFill, setPreviewFill] = useState(null);

    // Render the current frame to an off-screen canvas for flood fill
    const renderFrameToCanvas = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Set canvas size to match the main canvas
        const mainCanvas = canvasRef.current;
        if (!mainCanvas) return null;

        const rect = mainCanvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        ctx.save();
        ctx.translate(viewTransform.x, viewTransform.y);
        ctx.scale(viewTransform.zoom, viewTransform.zoom);

        // Render all visible layers
        if (currentFrame && currentFrame.layers) {
            currentFrame.layers.forEach((layer, layerIndex) => {
                if (!layer.visible || layerIndex > currentLayerIndex) return;

                layer.paths.forEach(path => {
                    if (!path.points || path.points.length === 0) return;

                    ctx.globalAlpha = path.opacity || 1;
                    ctx.strokeStyle = path.color || '#ffffff';
                    ctx.lineWidth = path.size || 2;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';

                    ctx.beginPath();
                    path.points.forEach((point, i) => {
                        if (i === 0) {
                            ctx.moveTo(point.x, point.y);
                        } else {
                            ctx.lineTo(point.x, point.y);
                        }
                    });
                    ctx.stroke();
                });
            });
        }

        ctx.restore();
        return canvas;
    };

    // Flood fill algorithm
    const floodFill = (imageData, startX, startY, fillColorRGBA, tolerance) => {
        const { width, height, data } = imageData;
        const startPos = (startY * width + startX) * 4;

        // Get the color at the starting point
        const startR = data[startPos];
        const startG = data[startPos + 1];
        const startB = data[startPos + 2];
        const startA = data[startPos + 3];

        // Don't fill if clicking on the same color
        if (
            Math.abs(startR - fillColorRGBA[0]) <= tolerance &&
            Math.abs(startG - fillColorRGBA[1]) <= tolerance &&
            Math.abs(startB - fillColorRGBA[2]) <= tolerance &&
            Math.abs(startA - fillColorRGBA[3]) <= tolerance
        ) {
            return null;
        }

        const visited = new Uint8Array(width * height);
        const stack = [[startX, startY]];
        const filledPixels = [];

        const matchesStartColor = (r, g, b, a) => {
            return (
                Math.abs(r - startR) <= tolerance &&
                Math.abs(g - startG) <= tolerance &&
                Math.abs(b - startB) <= tolerance &&
                Math.abs(a - startA) <= tolerance
            );
        };

        while (stack.length > 0) {
            const [x, y] = stack.pop();

            if (x < 0 || x >= width || y < 0 || y >= height) continue;

            const pos = y * width + x;
            if (visited[pos]) continue;

            const pixelPos = pos * 4;
            const r = data[pixelPos];
            const g = data[pixelPos + 1];
            const b = data[pixelPos + 2];
            const a = data[pixelPos + 3];

            if (!matchesStartColor(r, g, b, a)) continue;

            visited[pos] = 1;
            filledPixels.push([x, y]);

            // Add neighbors to stack
            stack.push([x + 1, y]);
            stack.push([x - 1, y]);
            stack.push([x, y + 1]);
            stack.push([x, y - 1]);
        }

        return filledPixels;
    };

    // Convert hex color to RGBA array
    const hexToRGBA = (hex, opacity) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const a = Math.round(opacity * 255);
        return [r, g, b, a];
    };

    // Handle fill action
    const handleFill = (clientX, clientY) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(clientX - rect.left);
        const y = Math.floor(clientY - rect.top);

        // Render current frame to off-screen canvas
        const offscreenCanvas = renderFrameToCanvas();
        if (!offscreenCanvas) return;

        const ctx = offscreenCanvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);

        // Perform flood fill
        const fillColorRGBA = hexToRGBA(fillColor, fillOpacity);
        const filledPixels = floodFill(imageData, x, y, fillColorRGBA, tolerance);

        if (!filledPixels || filledPixels.length === 0) return;

        // Convert filled pixels to a path (create a filled shape)
        // For now, we'll create a simple approach: draw filled rectangles for each pixel
        // A more sophisticated approach would trace the outline and create a polygon

        // Find bounding box of filled area
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        filledPixels.forEach(([x, y]) => {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
        });

        // Create a fill path by tracing the outline
        // For simplicity, we'll create a rectangle path for now
        // TODO: Implement proper contour tracing for complex shapes
        const fillPath = {
            id: `fill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: 'fill',
            color: fillColor,
            opacity: fillOpacity,
            points: filledPixels.map(([x, y]) => ({
                x: (x - viewTransform.x) / viewTransform.zoom,
                y: (y - viewTransform.y) / viewTransform.zoom,
                pressure: 1
            })),
            timestamp: Date.now()
        };

        onAddPath(currentLayerIndex, fillPath);
        setPreviewFill(null);
    };

    // Handle pointer down - start drag or fill
    const handlePointerDown = (e) => {
        if (!isActive) return;

        setIsDragging(true);
        setDragPosition({ x: e.clientX, y: e.clientY });
    };

    // Handle pointer move - show preview
    const handlePointerMove = (e) => {
        if (!isActive || !isDragging) return;

        setDragPosition({ x: e.clientX, y: e.clientY });

        // Show preview of where fill will happen
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(e.clientX - rect.left);
        const y = Math.floor(e.clientY - rect.top);

        setPreviewFill({ x, y });
    };

    // Handle pointer up - apply fill
    const handlePointerUp = (e) => {
        if (!isActive || !isDragging) return;

        handleFill(e.clientX, e.clientY);
        setIsDragging(false);
        setDragPosition(null);
    };

    // Render overlay with drag preview
    useEffect(() => {
        const overlay = overlayCanvasRef.current;
        if (!overlay || !isActive) return;

        const ctx = overlay.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = overlay.getBoundingClientRect();

        overlay.width = rect.width * dpr;
        overlay.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, overlay.width, overlay.height);

        // Draw color swatch being dragged
        if (isDragging && dragPosition) {
            const swatchSize = 40;
            const x = dragPosition.x - rect.left;
            const y = dragPosition.y - rect.top;

            // Draw drop shadow
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 4;

            // Draw color swatch
            ctx.fillStyle = fillColor;
            ctx.globalAlpha = fillOpacity;
            ctx.beginPath();
            ctx.arc(x, y, swatchSize / 2, 0, Math.PI * 2);
            ctx.fill();

            // Draw border
            ctx.shadowColor = 'transparent';
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw preview circle at target location
            if (previewFill) {
                ctx.strokeStyle = fillColor;
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.arc(previewFill.x, previewFill.y, 20, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }
    }, [isDragging, dragPosition, previewFill, fillColor, fillOpacity, isActive]);

    if (!isActive) return null;

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: isActive ? 'auto' : 'none' }}>
            {/* Hidden canvas for rendering current frame */}
            <canvas
                ref={canvasRef}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, pointerEvents: 'none' }}
            />

            {/* Overlay canvas for drag preview */}
            <canvas
                ref={overlayCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => { setIsDragging(false); setDragPosition(null); }}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    cursor: isDragging ? 'grabbing' : 'crosshair',
                    touchAction: 'none'
                }}
            />

            {/* Fill tool info panel */}
            <div
                className="glass-panel"
                style={{
                    position: 'absolute',
                    bottom: '160px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    zIndex: 25
                }}
            >
                <Droplet size={16} style={{ color: 'var(--accent-primary)' }} />
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {isDragging ? 'Release to fill' : 'Click or drag to fill area'}
                </span>
                <div
                    style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: fillColor,
                        opacity: fillOpacity,
                        border: '2px solid var(--border-color)'
                    }}
                />
            </div>
        </div>
    );
}
