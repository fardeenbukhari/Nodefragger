import React, { useRef, useEffect, useState } from 'react';
import { useCanvas } from '../hooks/useCanvas';
import {
    drawStroke,
    getStrokeBounds,
    interpolateStroke,
    simulatePressure,
    simplifyStroke,
    isPointNearStroke
} from '../utils/canvas';

export default React.forwardRef(function Canvas({
    currentFrame,
    currentLayerIndex,
    currentTool,
    brushSettings,
    onAddPath,
    onUpdatePath,
    onRemovePath,
    showOnionSkin,
    onionSkinOpacity,
    previousFrame,
    nextFrame,
    viewTransform,
    canvasColor = '#ffffff',
    showGrid = true,
    showMotionTrails = false,
    frames,
    currentFrameIndex,
    selectedPathIds = new Set(),
    width = 1920,
    height = 1080
}, ref) {
    const canvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);
    const [currentStroke, setCurrentStroke] = useState(null);

    // Brush/Pencil Snapping State
    const [brushSnapToStart, setBrushSnapToStart] = useState(false);

    // Pen Tool State
    const [penPoints, setPenPoints] = useState([]);
    const [mousePos, setMousePos] = useState(null);
    const [isNearStart, setIsNearStart] = useState(false);

    // Shape Tool State (Circle)
    const [shapeStart, setShapeStart] = useState(null);
    const [shapePreview, setShapePreview] = useState(null);

    // Curve Tool State
    const [curveState, setCurveState] = useState({ p0: null, p1: null, p2: null, step: 0 }); // step: 0=idle, 1=dragging_endpoint, 2=bending
    const [curvePath, setCurvePath] = useState([]); // Accumulated segments for multi-segment curves

    // Text Tool State
    const [textInput, setTextInput] = useState({ visible: false, x: 0, y: 0, value: '', sceneX: 0, sceneY: 0, editingPathId: null });

    React.useImperativeHandle(ref, () => ({
        openTextEditor: (path) => {
            const screenX = path.points[0].x * viewTransform.zoom + viewTransform.x;
            const screenY = path.points[0].y * viewTransform.zoom + viewTransform.y;

            setTextInput({
                visible: true,
                x: screenX,
                y: screenY,
                value: path.stroke.text || '',
                sceneX: path.points[0].x,
                sceneY: path.points[0].y,
                editingPathId: path.id
            });
        }
    }));

    // Render main canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Use requestAnimationFrame to prevent flickering during animation playback
        const rafId = requestAnimationFrame(() => {
            const ctx = canvas.getContext('2d');
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();

            if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;
            }

            // Reset transform and clear with solid fill to prevent flickering
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);

            // Use fillRect instead of clearRect to prevent ghosting/blinking
            ctx.fillStyle = canvasColor || '#ffffff';
            ctx.fillRect(0, 0, rect.width, rect.height);

            // Draw Grid if enabled (Pixel-Snapped for Stability)
            if (showGrid) {
                const gridSize = 50;
                // Determine grid color
                let isDark = false;
                if (canvasColor && canvasColor.startsWith('#')) {
                    const hex = canvasColor.substring(1);
                    const r = parseInt(hex.substring(0, 2), 16);
                    const g = parseInt(hex.substring(2, 4), 16);
                    const b = parseInt(hex.substring(4, 6), 16);
                    if ((r * 0.299 + g * 0.587 + b * 0.114) < 128) isDark = true;
                }

                ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)';
                ctx.lineWidth = 1; // 1px screen width

                const { x: panX, y: panY, zoom } = viewTransform;

                // Calculate visible scene bounds
                const left = -panX / zoom;
                const top = -panY / zoom;
                const right = left + (rect.width / zoom);
                const bottom = top + (rect.height / zoom);

                // Buffer
                const buffer = gridSize;
                const startX = Math.floor((left - buffer) / gridSize) * gridSize;
                const endX = Math.ceil((right + buffer) / gridSize) * gridSize;
                const startY = Math.floor((top - buffer) / gridSize) * gridSize;
                const endY = Math.ceil((bottom + buffer) / gridSize) * gridSize;

                ctx.beginPath();

                // Vertical lines
                for (let sx = startX; sx <= endX; sx += gridSize) {
                    // Project to Screen Space and Snap
                    const screenX = Math.round(sx * zoom + panX) + 0.5;
                    if (screenX >= -1 && screenX <= rect.width + 1) {
                        ctx.moveTo(screenX, 0);
                        ctx.lineTo(screenX, rect.height);
                    }
                }

                // Horizontal lines
                for (let sy = startY; sy <= endY; sy += gridSize) {
                    // Project to Screen Space and Snap
                    const screenY = Math.round(sy * zoom + panY) + 0.5;
                    if (screenY >= -1 && screenY <= rect.height + 1) {
                        ctx.moveTo(0, screenY);
                        ctx.lineTo(rect.width, screenY);
                    }
                }
                ctx.stroke();
            }

            // Save state before applying view transforms for content
            ctx.save();

            ctx.translate(viewTransform.x, viewTransform.y);
            ctx.scale(viewTransform.zoom, viewTransform.zoom);

            // Draw Onion Skins
            if (showOnionSkin) {
                const drawFrame = (frame, tint, opacity) => {
                    if (!frame) return;
                    ctx.save(); // Isolate onion skin rendering
                    ctx.globalAlpha = opacity;
                    frame.layers.forEach(layer => {
                        if (layer.visible) {
                            layer.paths.forEach(path => {
                                drawStroke(ctx, path.points, {
                                    ...path.stroke,
                                    tool: path.tool,
                                    color: tint || path.stroke.color,
                                    fill: (tint && path.stroke.fill) ? tint : path.stroke.fill,
                                    opacity: opacity
                                });
                            });
                        }
                    });
                    ctx.restore(); // Restore after onion skin
                };
                drawFrame(previousFrame, '#5078ff', onionSkinOpacity || 0.25);
                drawFrame(nextFrame, '#4ade80', (onionSkinOpacity || 0.25) * 0.6);
            }

            // Draw Current Frame
            if (currentFrame) {
                currentFrame.layers.forEach((layer) => {
                    if (layer.visible) {
                        ctx.save(); // Isolate layer rendering
                        ctx.globalAlpha = layer.opacity || 1;
                        layer.paths.forEach(path => {
                            // Hide paths that are being manipulated by the Select/Node tool
                            const isSelected = selectedPathIds.has(path.id);
                            const isBeingManipulated = (currentTool === 'select' || currentTool === 'node') && isSelected;

                            if (!isBeingManipulated) {
                                ctx.save(); // Isolate each path's rendering state
                                drawStroke(ctx, path.points, { ...path.stroke, tool: path.tool });
                                ctx.restore(); // Restore state to prevent bleed-through
                            }
                        });
                        ctx.restore(); // Restore layer state
                    }
                });
            }

            // Restore the view transform state (Back to Screen Space)
            ctx.restore();

            // --- CAMERA OVERLAY (Passepartout + Neon Frame) ---
            // We draw this in Screen Space to act as a UI overlay

            const camX = viewTransform.x;
            const camY = viewTransform.y;
            const camW = width * viewTransform.zoom;
            const camH = height * viewTransform.zoom;
            const screenW = rect.width;
            const screenH = rect.height;

            // 1. Passepartout (Dim the world outside the camera)
            ctx.fillStyle = 'rgba(20, 20, 25, 0.5)'; // Darken outside

            ctx.beginPath();
            // Top rect
            ctx.rect(0, 0, screenW, camY);
            // Bottom rect
            ctx.rect(0, camY + camH, screenW, screenH - (camY + camH));
            // Left rect
            ctx.rect(0, camY, camX, camH);
            // Right rect
            ctx.rect(camX + camW, camY, screenW - (camX + camW), camH);
            ctx.fill();

            // 2. Neon Camera Frame
            // Settings
            const neonBlue = '#00f3ff';
            const frameGap = 4; // Screen pixels
            const lineWidth = 2; // Screen pixels

            ctx.shadowColor = neonBlue;
            ctx.shadowBlur = 15;
            ctx.strokeStyle = neonBlue;
            ctx.lineWidth = lineWidth;
            ctx.lineJoin = 'miter';

            // Inner Border
            ctx.strokeRect(camX, camY, camW, camH);

            // Outer Border (Double line effect)
            ctx.strokeRect(
                camX - frameGap,
                camY - frameGap,
                camW + frameGap * 2,
                camH + frameGap * 2
            );

            // Reset shadow for next frame
            ctx.shadowBlur = 0;
        });

        return () => cancelAnimationFrame(rafId);
    }, [currentFrame, previousFrame, nextFrame, showOnionSkin, onionSkinOpacity, viewTransform, currentLayerIndex, canvasColor, showGrid, width, height, selectedPathIds, currentTool]);

    // Render Overlay
    useEffect(() => {
        const canvas = overlayCanvasRef.current;
        if (!canvas) return;

        // Use requestAnimationFrame for smooth overlay updates
        const rafId = requestAnimationFrame(() => {
            const ctx = canvas.getContext('2d');
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();

            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, rect.width, rect.height);

            ctx.save();
            ctx.translate(viewTransform.x, viewTransform.y);
            ctx.scale(viewTransform.zoom, viewTransform.zoom);

            // 0. Motion Trails
            if (frames && currentFrame && currentFrameIndex > 0) {
                ctx.save();
                ctx.globalAlpha = 0.8; // More visible
                ctx.lineWidth = 3.0 / viewTransform.zoom; // Thicker
                ctx.setLineDash([8 / viewTransform.zoom, 4 / viewTransform.zoom]); // Better dash

                // Iterate current frame paths
                currentFrame.layers.forEach((layer, layerIndex) => {
                    if (!layer.visible) return;
                    layer.paths.forEach((path, pathIndex) => {
                        if (!showMotionTrails && !path.showTrail) return;
                        // Find history
                        const historyPoints = [];
                        const maxTrailLength = 25;

                        // Check previous frames
                        for (let i = 1; i <= maxTrailLength; i++) {
                            const fIdx = currentFrameIndex - i;
                            if (fIdx < 0) break;

                            const prevFrame = frames[fIdx];
                            // We need to find the SAME path in previous frame.
                            // Try ID match first, then index fallback for layers
                            let prevLayer = prevFrame.layers.find(l => l.id === layer.id);
                            if (!prevLayer && prevFrame.layers[layerIndex]) {
                                prevLayer = prevFrame.layers[layerIndex];
                            }

                            if (!prevLayer) continue;

                            let prevPath = prevLayer.paths.find(p => p.id === path.id);

                            // Fallback: Match by index
                            if (!prevPath && prevLayer.paths[pathIndex]) {
                                const candidate = prevLayer.paths[pathIndex];
                                if (candidate.tool === path.tool) prevPath = candidate;
                            }

                            if (prevPath) {
                                const bounds = getStrokeBounds(prevPath);
                                historyPoints.push({
                                    x: bounds.x + bounds.width / 2,
                                    y: bounds.y + bounds.height / 2
                                });
                            } else {
                                break; // Path didn't exist or ID changed
                            }
                        }

                        if (historyPoints.length > 0) {
                            const bounds = getStrokeBounds(path);
                            const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };

                            ctx.beginPath();
                            ctx.strokeStyle = path.stroke?.color || '#00aaff';
                            ctx.moveTo(center.x, center.y);

                            historyPoints.forEach(pt => ctx.lineTo(pt.x, pt.y));
                            ctx.stroke();

                            // Draw dots
                            ctx.fillStyle = path.stroke?.color || '#00aaff';
                            historyPoints.forEach(pt => {
                                ctx.beginPath();
                                ctx.arc(pt.x, pt.y, 2 / viewTransform.zoom, 0, Math.PI * 2);
                                ctx.fill();
                            });
                        }
                    });
                });

                ctx.restore();
            }

            // 1. Freehand Preview
            if (currentStroke && currentStroke.length > 0) {
                drawStroke(ctx, currentStroke, {
                    color: currentTool === 'eraser' ? '#ff5078' : brushSettings.color,
                    width: brushSettings.size,
                    opacity: currentTool === 'eraser' ? 0.5 : brushSettings.opacity,
                    tool: currentTool === 'eraser' ? 'brush' : currentTool,
                    glow: brushSettings.glow || 0
                });

                // Show snap indicator for brush/pencil when near start
                if (brushSnapToStart && currentStroke.length > 5) {
                    const startPt = currentStroke[0];
                    const nodeSize = 4 / viewTransform.zoom;

                    // Highlight start point
                    ctx.beginPath();
                    ctx.arc(startPt.x, startPt.y, nodeSize * 2.5, 0, Math.PI * 2);
                    ctx.strokeStyle = '#ffff00';
                    ctx.lineWidth = 2 / viewTransform.zoom;
                    ctx.stroke();

                    // Draw "Release to Join" text
                    const endPt = currentStroke[currentStroke.length - 1];
                    ctx.font = `${12 / viewTransform.zoom}px sans-serif`;
                    ctx.fillStyle = '#ffff00';
                    ctx.fillText("Release to Join", endPt.x + (15 / viewTransform.zoom), endPt.y);
                }
            }

            // 2. Shape Preview (Circle)
            if (currentTool === 'circle' && shapePreview) {
                ctx.beginPath();
                ctx.strokeStyle = brushSettings.color;
                ctx.lineWidth = brushSettings.size;
                ctx.globalAlpha = brushSettings.opacity;

                if (brushSettings.glow > 0) {
                    ctx.shadowBlur = brushSettings.size * (2 + brushSettings.glow * 5);
                    ctx.shadowColor = brushSettings.color;
                } else {
                    ctx.shadowBlur = 0;
                }

                if (shapePreview.length > 0) {
                    ctx.moveTo(shapePreview[0].x, shapePreview[0].y);
                    for (let i = 1; i < shapePreview.length; i++) {
                        ctx.lineTo(shapePreview[i].x, shapePreview[i].y);
                    }
                    ctx.closePath();
                }
                ctx.stroke();
                ctx.shadowBlur = 0; // Reset

                if (shapeStart) {
                    ctx.fillStyle = '#5078ff';
                    ctx.beginPath();
                    ctx.arc(shapeStart.x, shapeStart.y, 3 / viewTransform.zoom, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 2b. Rectangle Preview
            if (currentTool === 'rectangle' && shapePreview) {
                ctx.beginPath();
                ctx.strokeStyle = brushSettings.color;
                ctx.lineWidth = brushSettings.size;
                ctx.globalAlpha = brushSettings.opacity;

                if (brushSettings.glow > 0) {
                    ctx.shadowBlur = brushSettings.size * (2 + brushSettings.glow * 5);
                    ctx.shadowColor = brushSettings.color;
                } else {
                    ctx.shadowBlur = 0;
                }

                if (shapePreview.length > 0) {
                    ctx.moveTo(shapePreview[0].x, shapePreview[0].y);
                    for (let i = 1; i < shapePreview.length; i++) {
                        ctx.lineTo(shapePreview[i].x, shapePreview[i].y);
                    }
                    ctx.closePath();
                }
                ctx.stroke();
                ctx.shadowBlur = 0; // Reset

                if (shapeStart) {
                    ctx.fillStyle = '#5078ff';
                    ctx.beginPath();
                    ctx.arc(shapeStart.x, shapeStart.y, 3 / viewTransform.zoom, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 3. Pen Tool Preview
            if (currentTool === 'pen' && penPoints.length > 0) {
                ctx.beginPath();
                ctx.strokeStyle = brushSettings.color;
                ctx.lineWidth = brushSettings.size;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.globalAlpha = brushSettings.opacity;

                ctx.moveTo(penPoints[0].x, penPoints[0].y);
                for (let i = 1; i < penPoints.length; i++) {
                    ctx.lineTo(penPoints[i].x, penPoints[i].y);
                }
                if (mousePos) {
                    ctx.lineTo(mousePos.x, mousePos.y);
                }
                ctx.stroke();

                // Nodes
                ctx.fillStyle = '#fff';
                ctx.strokeStyle = '#5078ff';
                ctx.lineWidth = 1 / viewTransform.zoom;
                const nodeSize = 4 / viewTransform.zoom;

                penPoints.forEach(p => {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, nodeSize, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                });

                if (mousePos) {
                    ctx.beginPath();
                    ctx.arc(mousePos.x, mousePos.y, nodeSize, 0, Math.PI * 2);
                    ctx.stroke();

                    if (isNearStart) {
                        ctx.beginPath();
                        ctx.arc(penPoints[0].x, penPoints[0].y, nodeSize * 2.5, 0, Math.PI * 2);
                        ctx.strokeStyle = '#ffff00';
                        ctx.lineWidth = 2 / viewTransform.zoom;
                        ctx.stroke();

                        ctx.font = `${12 / viewTransform.zoom}px sans-serif`;
                        ctx.fillStyle = '#ffff00';
                        ctx.fillText("Click to Join", mousePos.x + (15 / viewTransform.zoom), mousePos.y);
                    }
                }
            }

            // 4. Curve Tool Preview
            // A. Draw accumulated segments
            if (curvePath.length > 0) {
                drawStroke(ctx, curvePath, {
                    color: brushSettings.color,
                    width: brushSettings.size,
                    opacity: brushSettings.opacity,
                    tool: 'brush',
                    glow: brushSettings.glow || 0
                });
            }

            // B. Draw current active segment
            if (currentTool === 'curve' && curveState.step > 0 && curveState.p0 && curveState.p2) {
                ctx.beginPath();
                ctx.strokeStyle = brushSettings.color;
                ctx.lineWidth = brushSettings.size;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.globalAlpha = brushSettings.opacity;

                ctx.moveTo(curveState.p0.x, curveState.p0.y);

                if (curveState.step === 2 && curveState.p1) {
                    // Quadratic Curve
                    ctx.quadraticCurveTo(curveState.p1.x, curveState.p1.y, curveState.p2.x, curveState.p2.y);

                    // Draw Control Guide
                    ctx.save();
                    ctx.strokeStyle = '#aaa';
                    ctx.lineWidth = 1 / viewTransform.zoom;
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath();
                    ctx.moveTo(curveState.p0.x, curveState.p0.y);
                    ctx.lineTo(curveState.p1.x, curveState.p1.y);
                    ctx.lineTo(curveState.p2.x, curveState.p2.y);
                    ctx.stroke();

                    // Control Point
                    ctx.fillStyle = '#5078ff';
                    ctx.beginPath();
                    ctx.arc(curveState.p1.x, curveState.p1.y, 4 / viewTransform.zoom, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();

                } else {
                    // Straight line phase
                    ctx.lineTo(curveState.p2.x, curveState.p2.y);
                }
                ctx.stroke();
            }

            ctx.restore();
        });

        return () => cancelAnimationFrame(rafId);
    }, [currentStroke, penPoints, mousePos, shapePreview, shapeStart, brushSettings, currentTool, viewTransform, curveState, curvePath, brushSnapToStart, showMotionTrails, frames, currentFrame]);

    // Helpers
    const transformPoint = (p) => ({
        x: (p.x - viewTransform.x) / viewTransform.zoom,
        y: (p.y - viewTransform.y) / viewTransform.zoom,
        pressure: p.pressure
    });

    const addPath = (points, isCircle = false) => {
        const newPath = {
            id: Date.now().toString(),
            isNodeEditable: true,
            tool: currentTool === 'eraser' ? 'eraser' : (currentTool === 'pencil' ? 'pencil' : 'brush'),
            points: points,
            stroke: {
                color: currentTool === 'eraser' ? '#000000' : brushSettings.color,
                width: brushSettings.size,
                opacity: brushSettings.opacity,
                glow: brushSettings.glow || 0
            }
        };
        onAddPath(currentLayerIndex, newPath);
    };

    // Freehand Logic
    const handleDrawStart = (point) => {
        if (!currentFrame?.layers[currentLayerIndex] || currentFrame.layers[currentLayerIndex].locked) return;
        setCurrentStroke([transformPoint(point)]);
    };

    const handleDraw = (points) => {
        if (!currentFrame?.layers[currentLayerIndex] || currentFrame.layers[currentLayerIndex].locked) return;
        const transformed = points.map(transformPoint);
        setCurrentStroke(transformed);

        // Check if we're near the start point for snapping (brush/pencil only)
        if ((currentTool === 'brush' || currentTool === 'pencil') && transformed.length > 10) {
            const startPt = transformed[0];
            const endPt = transformed[transformed.length - 1];
            const dist = Math.sqrt((endPt.x - startPt.x) ** 2 + (endPt.y - startPt.y) ** 2);
            const snapThreshold = 20 / viewTransform.zoom;
            setBrushSnapToStart(dist < snapThreshold);
        } else {
            setBrushSnapToStart(false);
        }
    };

    const handleDrawEnd = (points) => {
        if (!currentFrame?.layers[currentLayerIndex] || currentFrame.layers[currentLayerIndex].locked) return;
        if (points.length < 2) {
            setCurrentStroke(null);
            setBrushSnapToStart(false);
            return;
        }

        let transformed = points.map(transformPoint);

        // Check if we should close the path due to snapping
        if (brushSnapToStart && transformed.length > 10) {
            const startPt = transformed[0];
            const endPt = transformed[transformed.length - 1];
            const dist = Math.sqrt((endPt.x - startPt.x) ** 2 + (endPt.y - startPt.y) ** 2);
            const snapThreshold = 20 / viewTransform.zoom;

            if (dist < snapThreshold) {
                // Close the path by adding the start point at the end
                transformed.push({ ...startPt });
            }
        }

        if (!transformed.some(p => p.pressure > 0 && p.pressure < 1)) {
            transformed = simulatePressure(transformed);
        }
        transformed = interpolateStroke(transformed);
        transformed = simplifyStroke(transformed, 1.5);

        addPath(transformed);
        setCurrentStroke(null);
        setBrushSnapToStart(false);
    };

    const isCustomTool = currentTool === 'pen' || currentTool === 'circle' || currentTool === 'rectangle' || currentTool === 'select' || currentTool === 'node' || currentTool === 'fill' || currentTool === 'curve' || currentTool === 'text';
    const canvasDrawRef = useCanvas(handleDraw, handleDrawStart, handleDrawEnd, isCustomTool);

    // Pen Tool Logic
    const handlePenClick = (e) => {
        if (currentTool !== 'pen') return;
        if (currentFrame.layers[currentLayerIndex].locked) return;

        if (isNearStart && penPoints.length > 2) {
            // Close the path
            addPath([...penPoints, penPoints[0]]);
            setPenPoints([]);
            setMousePos(null);
            setIsNearStart(false);
            return;
        }

        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });
        setPenPoints(prev => [...prev, p]);
    };
    const handlePenMove = (e) => {
        if (currentTool !== 'pen') return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });
        setMousePos(p);

        if (penPoints.length > 2) {
            const start = penPoints[0];
            const dist = Math.sqrt((p.x - start.x) ** 2 + (p.y - start.y) ** 2);
            setIsNearStart(dist < 15 / viewTransform.zoom);
        } else {
            setIsNearStart(false);
        }
    };
    const commitPenPath = () => {
        if (penPoints.length > 1) addPath(penPoints);
        setPenPoints([]);
        setMousePos(null);
        setIsNearStart(false);
    };

    // Circle Tool Logic
    const handleShapeStart = (e) => {
        if (currentTool !== 'circle' && currentTool !== 'rectangle') return;
        if (currentFrame.layers[currentLayerIndex].locked) return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });
        setShapeStart(p);
        setShapePreview([]);
        e.target.setPointerCapture(e.pointerId);
    };

    const handleShapeMove = (e) => {
        if ((currentTool !== 'circle' && currentTool !== 'rectangle') || !shapeStart) return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });

        if (currentTool === 'circle') {
            const radius = Math.sqrt((p.x - shapeStart.x) ** 2 + (p.y - shapeStart.y) ** 2);
            const steps = 60;
            const points = [];
            for (let i = 0; i <= steps; i++) {
                const theta = (i / steps) * Math.PI * 2;
                points.push({
                    x: shapeStart.x + Math.cos(theta) * radius,
                    y: shapeStart.y + Math.sin(theta) * radius,
                    pressure: 0.5
                });
            }
            setShapePreview(points);
        } else if (currentTool === 'rectangle') {
            // Create rectangle points
            const points = [
                { x: shapeStart.x, y: shapeStart.y, pressure: 0.5 },
                { x: p.x, y: shapeStart.y, pressure: 0.5 },
                { x: p.x, y: p.y, pressure: 0.5 },
                { x: shapeStart.x, y: p.y, pressure: 0.5 },
                { x: shapeStart.x, y: shapeStart.y, pressure: 0.5 }
            ];
            setShapePreview(points);
        }
    };

    const handleShapeEnd = (e) => {
        if ((currentTool !== 'circle' && currentTool !== 'rectangle') || !shapeStart) return;
        e.target.releasePointerCapture(e.pointerId);
        if (shapePreview && shapePreview.length > 2) {
            addPath(shapePreview, true);
        }
        setShapeStart(null);
        setShapePreview(null);
    };

    // Curve Tool Logic
    const finishCurve = () => {
        if (curvePath.length > 1) {
            addPath(curvePath);
        }
        setCurvePath([]);
        setCurveState({ p0: null, p1: null, p2: null, step: 0 });
    };

    const handleCurveStart = (e) => {
        if (currentTool !== 'curve') return;
        if (currentFrame.layers[currentLayerIndex].locked) return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });

        if (curveState.step === 0) {
            setCurveState({ p0: p, p1: null, p2: p, step: 1 });
            e.target.setPointerCapture(e.pointerId);
        } else if (curveState.step === 3) {
            const midX = (curveState.p0.x + p.x) / 2;
            const midY = (curveState.p0.y + p.y) / 2;
            setCurveState(prev => ({ ...prev, p2: p, p1: { x: midX, y: midY }, step: 2 }));
            e.target.setPointerCapture(e.pointerId);
        } else if (curveState.step === 2) {
            const points = [];
            const steps = 40;
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const x = (1 - t) ** 2 * curveState.p0.x + 2 * (1 - t) * t * curveState.p1.x + t ** 2 * curveState.p2.x;
                const y = (1 - t) ** 2 * curveState.p0.y + 2 * (1 - t) * t * curveState.p1.y + t ** 2 * curveState.p2.y;
                points.push({ x, y, pressure: 0.5 });
            }
            setCurvePath(prev => {
                if (prev.length === 0) return points;
                return [...prev, ...points.slice(1)];
            });
            setCurveState({ p0: curveState.p2, p1: null, p2: curveState.p2, step: 3 });
        }
    };

    const handleCurveMove = (e) => {
        if (currentTool !== 'curve') return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });

        if (curveState.step === 1 || curveState.step === 3) {
            setCurveState(prev => ({ ...prev, p2: p }));
        } else if (curveState.step === 2) {
            setCurveState(prev => ({ ...prev, p1: p }));
        }
    };

    const handleCurveEnd = (e) => {
        if (currentTool !== 'curve') return;
        if (curveState.step === 1) {
            e.target.releasePointerCapture(e.pointerId);
            const dist = Math.hypot(curveState.p2.x - curveState.p0.x, curveState.p2.y - curveState.p0.y);
            if (dist < 5 / viewTransform.zoom) {
                setCurveState(prev => ({ ...prev, step: 3 }));
            } else {
                const midX = (curveState.p0.x + curveState.p2.x) / 2;
                const midY = (curveState.p0.y + curveState.p2.y) / 2;
                setCurveState(prev => ({ ...prev, p1: { x: midX, y: midY }, step: 2 }));
            }
        } else if (curveState.step === 3) {
            e.target.releasePointerCapture(e.pointerId);
        } else if (curveState.step === 2) {
            e.target.releasePointerCapture(e.pointerId);
        }
    };

    // Fill Tool Logic
    const handleFillClick = (e) => {
        if (currentTool !== 'fill') return;
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });

        if (!currentFrame?.layers[currentLayerIndex]) return;
        const layer = currentFrame.layers[currentLayerIndex];
        if (layer.locked) return;

        for (let i = layer.paths.length - 1; i >= 0; i--) {
            const path = layer.paths[i];
            let inside = false;
            const vs = path.points;
            for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
                let xi = vs[i].x, yi = vs[i].y;
                let xj = vs[j].x, yj = vs[j].y;
                let intersect = ((yi > p.y) !== (yj > p.y))
                    && (p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi);
                if (intersect) inside = !inside;
            }

            if (inside || isPointNearStroke(p, path)) {
                onUpdatePath(currentLayerIndex, path.id, {
                    ...path,
                    stroke: { ...path.stroke, fill: brushSettings.color, color: brushSettings.color }
                });
                return;
            }
        }
    };

    // Text Tool Logic
    const handleTextClick = (e) => {
        if (currentTool !== 'text') return;

        if (textInput.visible && textInput.value.trim()) {
            finishText();
            return;
        } else if (textInput.visible) {
            setTextInput({ ...textInput, visible: false, value: '' });
            return;
        }

        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const p = transformPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top, pressure: 0.5 });

        setTextInput({
            visible: true,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            value: '',
            sceneX: p.x,
            sceneY: p.y
        });
    };

    const finishText = () => {
        if (!textInput.value.trim()) {
            setTextInput({ ...textInput, visible: false, value: '', editingPathId: null });
            return;
        }

        if (textInput.editingPathId) {
            const existingPath = currentFrame.layers[currentLayerIndex].paths.find(p => p.id === textInput.editingPathId);
            if (existingPath) {
                onUpdatePath(currentLayerIndex, existingPath.id, {
                    ...existingPath,
                    stroke: { ...existingPath.stroke, text: textInput.value }
                });
            }
        } else {
            const newPath = {
                id: Date.now().toString(),
                tool: 'text',
                isNodeEditable: true,
                points: [{ x: textInput.sceneX, y: textInput.sceneY }],
                stroke: {
                    color: brushSettings.color,
                    width: brushSettings.size,
                    fontSize: brushSettings.size * 5,
                    text: textInput.value,
                    fontFamily: 'Inter, sans-serif'
                }
            };
            onAddPath(currentLayerIndex, newPath);
        }
        setTextInput({ visible: false, x: 0, y: 0, value: '', sceneX: 0, sceneY: 0, editingPathId: null });
    };

    // Combined Mouse Handlers
    const onPointerDown = (e) => {
        if (currentTool === 'text') handleTextClick(e);
        else if (currentTool === 'pen') handlePenClick(e);
        else if (currentTool === 'circle' || currentTool === 'rectangle') handleShapeStart(e);
        else if (currentTool === 'fill') handleFillClick(e);
        else if (currentTool === 'curve') handleCurveStart(e);
        // Other tools handle their own pointer events
    };
    const onPointerMove = (e) => {
        if (currentTool === 'pen') handlePenMove(e);
        else if (currentTool === 'circle' || currentTool === 'rectangle') handleShapeMove(e);
        else if (currentTool === 'curve') handleCurveMove(e);
        // Other tools handle their own pointer events
    };
    const onPointerUp = (e) => {
        if (currentTool === 'circle' || currentTool === 'rectangle') handleShapeEnd(e);
        else if (currentTool === 'curve') handleCurveEnd(e);
        // Other tools handle their own pointer events
    };

    // Keyboard (Enter to commit)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (currentTool === 'pen') {
                if (e.key === 'Enter') commitPenPath();
                if (e.key === 'Escape') setPenPoints([]);
            }
            if (currentTool === 'curve') {
                if (e.key === 'Enter') finishCurve();
                if (e.key === 'Escape') setCurveState({ p0: null, p1: null, p2: null, step: 0 });
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentTool, penPoints, curveState, curvePath]);

    return (
        <div className="canvas-container" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', cursor: currentTool === 'select' ? 'default' : 'crosshair' }}
        >
            <canvas
                ref={canvasRef}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', touchAction: 'none' }}
            />
            <canvas
                ref={(el) => {
                    overlayCanvasRef.current = el;
                    canvasDrawRef.current = el;
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onDoubleClick={() => {
                    if (currentTool === 'pen') commitPenPath();
                    else if (currentTool === 'curve') finishCurve();
                }}
                style={{
                    position: 'absolute',
                    top: 0, left: 0, width: '100%', height: '100%',
                    touchAction: 'none',
                    pointerEvents: (currentTool === 'select' || currentTool === 'node' || currentTool === 'follow_path') ? 'none' : 'auto',
                    cursor: isCustomTool ? 'crosshair' : 'crosshair'
                }}
            />
            {currentTool === 'pen' && penPoints.length > 0 && (
                <div style={{
                    position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(0,0,0,0.8)', padding: '8px 16px', borderRadius: '20px',
                    color: '#fff', fontSize: '13px', pointerEvents: 'auto',
                    display: 'flex', gap: '12px', alignItems: 'center',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                    <span>Press <b>Enter</b> to Finish</span>
                    <button
                        onClick={commitPenPath}
                        style={{
                            background: '#5078ff', border: 'none', borderRadius: '4px',
                            color: '#fff', padding: '4px 8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600
                        }}
                    >
                        Finish
                    </button>
                    <button
                        onClick={() => setPenPoints([])}
                        style={{
                            background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px',
                            color: '#fff', padding: '4px 8px', cursor: 'pointer', fontSize: '12px'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            )}

            {currentTool === 'curve' && curveState.step === 2 && (
                <div style={{
                    position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(0,0,0,0.8)', padding: '8px 16px', borderRadius: '20px',
                    color: '#fff', fontSize: '13px', pointerEvents: 'none',
                    textAlign: 'center'
                }}>
                    Click to finish curve
                </div>
            )}

            {textInput.visible && (
                <input
                    type="text"
                    autoFocus
                    value={textInput.value}
                    onChange={(e) => setTextInput(prev => ({ ...prev, value: e.target.value }))}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') finishText();
                        if (e.key === 'Escape') setTextInput({ ...textInput, visible: false, value: '' });
                    }}
                    onBlur={() => {
                        // Small delay to allow enter key to fire finishText first if needed
                        setTimeout(finishText, 100);
                    }}
                    style={{
                        position: 'absolute',
                        left: textInput.x,
                        top: textInput.y,
                        fontSize: `${Math.max(12, brushSettings.size * 5 * viewTransform.zoom)}px`,
                        color: brushSettings.color,
                        background: 'transparent',
                        border: '1px dashed #5078ff',
                        outline: 'none',
                        padding: '4px',
                        minWidth: '100px',
                        transform: 'translate(0, -50%)',
                        fontFamily: 'Inter, sans-serif'
                    }}
                />
            )}
        </div>
    );
});
