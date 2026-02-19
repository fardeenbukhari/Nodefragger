import React, { useState, useRef, useEffect } from 'react';
import { Square, Circle, Pentagon, Hexagon } from 'lucide-react';

/**
 * ShapeTool Component
 * Allows drawing geometric shapes: Rectangle, Ellipse, Square, Polygon
 */
export default function ShapeTool({
    currentLayerIndex,
    brushSettings,
    onAddPath,
    viewTransform,
    isActive,
    shapeType = 'rectangle' // rectangle, ellipse, square, polygon
}) {
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState(null);
    const [currentPoint, setCurrentPoint] = useState(null);
    const [polygonPoints, setPolygonPoints] = useState([]);
    const canvasRef = useRef(null);

    // Generate rectangle points
    const generateRectangle = (start, end) => {
        return [
            { x: start.x, y: start.y, pressure: 1 },
            { x: end.x, y: start.y, pressure: 1 },
            { x: end.x, y: end.y, pressure: 1 },
            { x: start.x, y: end.y, pressure: 1 },
            { x: start.x, y: start.y, pressure: 1 } // Close the shape
        ];
    };

    // Generate square points (equal width and height)
    const generateSquare = (start, end) => {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const size = Math.max(Math.abs(dx), Math.abs(dy));
        const signX = dx >= 0 ? 1 : -1;
        const signY = dy >= 0 ? 1 : -1;

        const endX = start.x + size * signX;
        const endY = start.y + size * signY;

        return [
            { x: start.x, y: start.y, pressure: 1 },
            { x: endX, y: start.y, pressure: 1 },
            { x: endX, y: endY, pressure: 1 },
            { x: start.x, y: endY, pressure: 1 },
            { x: start.x, y: start.y, pressure: 1 }
        ];
    };

    // Generate ellipse points
    const generateEllipse = (start, end, segments = 64) => {
        const centerX = (start.x + end.x) / 2;
        const centerY = (start.y + end.y) / 2;
        const radiusX = Math.abs(end.x - start.x) / 2;
        const radiusY = Math.abs(end.y - start.y) / 2;

        const points = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push({
                x: centerX + Math.cos(angle) * radiusX,
                y: centerY + Math.sin(angle) * radiusY,
                pressure: 1
            });
        }
        return points;
    };

    // Generate circle points (equal radius)
    const generateCircle = (start, end, segments = 64) => {
        const centerX = (start.x + end.x) / 2;
        const centerY = (start.y + end.y) / 2;
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const radius = Math.sqrt(dx * dx + dy * dy) / 2;

        const points = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push({
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius,
                pressure: 1
            });
        }
        return points;
    };

    // Generate polygon points
    const generatePolygon = (points) => {
        if (points.length < 3) return points;
        // Close the polygon
        return [...points, points[0]];
    };

    // Handle pointer down
    const handlePointerDown = (e) => {
        if (!isActive) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - viewTransform.x) / viewTransform.zoom;
        const y = (e.clientY - rect.top - viewTransform.y) / viewTransform.zoom;

        if (shapeType === 'polygon') {
            // For polygon, add points on each click
            const newPoint = { x, y, pressure: 1 };
            setPolygonPoints([...polygonPoints, newPoint]);
        } else {
            // For other shapes, start drawing
            setIsDrawing(true);
            setStartPoint({ x, y });
            setCurrentPoint({ x, y });
        }
    };

    // Handle pointer move
    const handlePointerMove = (e) => {
        if (!isActive) return;
        if (!isDrawing && shapeType !== 'polygon') return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - viewTransform.x) / viewTransform.zoom;
        const y = (e.clientY - rect.top - viewTransform.y) / viewTransform.zoom;

        setCurrentPoint({ x, y });
    };

    // Handle pointer up
    const handlePointerUp = (e) => {
        if (!isActive) return;
        if (!isDrawing && shapeType !== 'polygon') return;

        if (shapeType === 'polygon') {
            // Polygon continues until double-click or Enter
            return;
        }

        // Generate shape points
        let points = [];
        switch (shapeType) {
            case 'rectangle':
                points = generateRectangle(startPoint, currentPoint);
                break;
            case 'square':
                points = generateSquare(startPoint, currentPoint);
                break;
            case 'ellipse':
                points = generateEllipse(startPoint, currentPoint);
                break;
            case 'circle':
                points = generateCircle(startPoint, currentPoint);
                break;
        }

        // Create path
        const path = {
            id: `shape_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: shapeType,
            points: points,
            color: brushSettings.color,
            size: brushSettings.size,
            opacity: brushSettings.opacity,
            timestamp: Date.now()
        };

        onAddPath(currentLayerIndex, path);

        // Reset
        setIsDrawing(false);
        setStartPoint(null);
        setCurrentPoint(null);
    };

    // Handle double-click to finish polygon
    const handleDoubleClick = () => {
        if (shapeType === 'polygon' && polygonPoints.length >= 3) {
            const path = {
                id: `polygon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                type: 'polygon',
                points: generatePolygon(polygonPoints),
                color: brushSettings.color,
                size: brushSettings.size,
                opacity: brushSettings.opacity,
                timestamp: Date.now()
            };

            onAddPath(currentLayerIndex, path);
            setPolygonPoints([]);
        }
    };

    // Handle Escape key to cancel polygon
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && shapeType === 'polygon') {
                setPolygonPoints([]);
            } else if (e.key === 'Enter' && shapeType === 'polygon' && polygonPoints.length >= 3) {
                handleDoubleClick();
            }
        };

        if (isActive) {
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
    }, [isActive, shapeType, polygonPoints]);

    // Render preview
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !isActive) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(viewTransform.x, viewTransform.y);
        ctx.scale(viewTransform.zoom, viewTransform.zoom);

        // Draw preview
        if (isDrawing && startPoint && currentPoint) {
            let previewPoints = [];
            switch (shapeType) {
                case 'rectangle':
                    previewPoints = generateRectangle(startPoint, currentPoint);
                    break;
                case 'square':
                    previewPoints = generateSquare(startPoint, currentPoint);
                    break;
                case 'ellipse':
                    previewPoints = generateEllipse(startPoint, currentPoint);
                    break;
                case 'circle':
                    previewPoints = generateCircle(startPoint, currentPoint);
                    break;
            }

            ctx.strokeStyle = brushSettings.color;
            ctx.lineWidth = brushSettings.size;
            ctx.globalAlpha = brushSettings.opacity * 0.7;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            previewPoints.forEach((point, i) => {
                if (i === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });
            ctx.stroke();
        }

        // Draw polygon preview
        if (shapeType === 'polygon' && polygonPoints.length > 0) {
            ctx.strokeStyle = brushSettings.color;
            ctx.lineWidth = brushSettings.size;
            ctx.globalAlpha = brushSettings.opacity * 0.7;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Draw lines
            ctx.beginPath();
            polygonPoints.forEach((point, i) => {
                if (i === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });
            if (currentPoint) {
                ctx.lineTo(currentPoint.x, currentPoint.y);
            }
            ctx.stroke();

            // Draw points
            ctx.fillStyle = brushSettings.color;
            ctx.globalAlpha = 1;
            polygonPoints.forEach(point => {
                ctx.beginPath();
                ctx.arc(point.x, point.y, 4 / viewTransform.zoom, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        ctx.restore();
    }, [isDrawing, startPoint, currentPoint, polygonPoints, shapeType, brushSettings, viewTransform, isActive]);

    if (!isActive) return null;

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: isActive ? 'auto' : 'none' }}>
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onDoubleClick={handleDoubleClick}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    cursor: 'crosshair',
                    touchAction: 'none'
                }}
            />

            {/* Shape tool info */}
            {shapeType === 'polygon' && (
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
                    <Pentagon size={16} style={{ color: 'var(--accent-primary)' }} />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {polygonPoints.length === 0
                            ? 'Click to add points • Double-click or Enter to finish'
                            : `${polygonPoints.length} points • Double-click or Enter to finish • Esc to cancel`}
                    </span>
                </div>
            )}
        </div>
    );
}
