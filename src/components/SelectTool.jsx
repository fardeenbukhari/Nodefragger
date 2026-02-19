import React, { useState, useRef, useEffect, useMemo, useImperativeHandle } from 'react';
import { createPortal } from 'react-dom';
import { Move, Trash2, RotateCw, Merge, Copy, Clipboard, Repeat, Layers, ArrowRightFromLine, Scissors, Route, Weight, Maximize2, Palette } from 'lucide-react';
import { getStrokeBounds, transformPoints, renderPathToCanvas, blendHexColors, drawStroke } from '../utils/canvas';

/**
 * SelectTool Component
 * Allows selecting, moving, rotating, and scaling strokes
 * Supports Snapping (Shift key)
 * Supports Context Menu (Right Click)
 * Supports selecting filled shapes by clicking inside
 */

// Helper for polygon hit testing
const isPointInPolygon = (p, vs) => {
    let inside = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
        const xi = vs[i].x, yi = vs[i].y;
        const xj = vs[j].x, yj = vs[j].y;
        const intersect = ((yi > p.y) !== (yj > p.y))
            && (p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
};

// Forward Ref to expose internal methods
const SelectTool = React.forwardRef(({
    currentFrame,
    currentLayerIndex,
    selectedPathIds,
    onSelectPaths,
    onAddPath,
    onAddPaths,
    onAddToFrames,
    onUpdatePath,
    onUpdatePaths,
    onDeletePaths,
    onDeleteFromAllFrames,
    onDeleteFromNextFrames,
    onDeleteFromPreviousFrames,
    onBatchUpdate,
    viewTransform,
    isActive,
    canvasWidth,
    canvasHeight,
    snappingEnabled,
    onEditText,
    isRecording,
    onRecordSample
}, ref) => {
    // Interaction state
    const [interactionMode, setInteractionMode] = useState('none');
    const [isDragging, setIsDragging] = useState(false);
    const snapCandidates = useRef([]);
    const [snapLines, setSnapLines] = useState([]);
    const [transformMode, setTransformMode] = useState(null);
    const [dragStart, setDragStart] = useState(null);
    const [initialBounds, setInitialBounds] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    const [deleteSubmenuOpen, setDeleteSubmenuOpen] = useState(false);
    const [customPivot, setCustomPivot] = useState(null);
    const [hoveredVertex, setHoveredVertex] = useState(null);
    const sessionTransformsRef = useRef(new Map()); // id -> { tx, ty, rot, scale }

    // State for Marquee Selection
    const [marqueeRect, setMarqueeRect] = useState(null);

    useImperativeHandle(ref, () => ({
        handleStartPickOrigin: () => setInteractionMode('pick-origin'),
        setCustomPivot: (p) => setCustomPivot(p),
        getSessionTransforms: () => sessionTransformsRef.current
    }));


    // Non-react state for high-performance dragging
    const transformRef = useRef({ translateX: 0, translateY: 0, rotation: 0, scale: 1 });
    const requestRef = useRef();

    // Current transformation values (synced with ref for React updates when needed)
    const [transform, setTransform] = useState({
        translateX: 0, translateY: 0, rotation: 0, scale: 1
    });

    // Coordinate Transformation Helpers
    const getSelectionPivot = (bounds) => {
        if (customPivot) return customPivot;
        if (!bounds) return { x: 0, y: 0 };
        const isSingleText = selectedPaths.length === 1 && selectedPaths[0].tool === 'text';
        if (isSingleText && selectedPaths[0].points[0]) {
            return { x: selectedPaths[0].points[0].x, y: selectedPaths[0].points[0].y };
        }
        return { x: bounds.centerX, y: bounds.centerY };
    };

    const getLocalPoint = (p, bounds, currentTransform) => {
        if (!bounds) return p;
        const pivot = getSelectionPivot(bounds);
        const isSingleText = selectedPaths.length === 1 && selectedPaths[0].tool === 'text';
        const intrinsicRotation = isSingleText ? (selectedPaths[0].rotation || 0) : 0;
        const totalRotation = intrinsicRotation + (currentTransform?.rotation || 0);
        const totalScale = currentTransform?.scale || 1;
        const tx = currentTransform?.translateX || 0;
        const ty = currentTransform?.translateY || 0;

        // 1. Translate back from global movement
        let x = p.x - (pivot.x + tx);
        let y = p.y - (pivot.y + ty);

        // 2. Rotate back
        if (totalRotation !== 0) {
            const cos = Math.cos(-totalRotation);
            const sin = Math.sin(-totalRotation);
            const rx = x * cos - y * sin;
            const ry = x * sin + y * cos;
            x = rx;
            y = ry;
        }

        // 3. Scale back
        x /= totalScale;
        y /= totalScale;

        // 4. Translate back to pivot location
        return { x: x + pivot.x, y: y + pivot.y };
    };

    const canvasRef = useRef(null);

    // Helpers
    const getPointFromEvent = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left - viewTransform.x) / viewTransform.zoom,
            y: (e.clientY - rect.top - viewTransform.y) / viewTransform.zoom
        };
    };

    // Memoize selected paths
    const selectedPaths = useMemo(() => {
        if (!currentFrame || !selectedPathIds.size) return [];
        const layer = currentFrame.layers?.[currentLayerIndex];
        if (!layer) return [];
        return layer.paths.filter(p => selectedPathIds.has(p.id));
    }, [currentFrame, currentLayerIndex, selectedPathIds]);

    // Reset custom pivot when selection changes
    useEffect(() => {
        setCustomPivot(null);
    }, [selectedPathIds]);

    // Clear session transforms when recording stops
    useEffect(() => {
        if (!isRecording) {
            sessionTransformsRef.current.clear();
        }
    }, [isRecording]);

    // Calculate selection bounds
    const selectionBounds = useMemo(() => {
        if (selectedPaths.length === 0) return null;
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        selectedPaths.forEach(path => {
            const bounds = getStrokeBounds(path);
            minX = Math.min(minX, bounds.x);
            minY = Math.min(minY, bounds.y);
            maxX = Math.max(maxX, bounds.x + bounds.width);
            maxY = Math.max(maxY, bounds.y + bounds.height);
        });

        return {
            x: minX, y: minY, width: maxX - minX, height: maxY - minY,
            centerX: minX + (maxX - minX) / 2,
            centerY: minY + (maxY - minY) / 2
        };
    }, [selectedPaths]);

    // Hit Test Helper
    const getPathAtPoint = (p) => {
        const layer = currentFrame?.layers?.[currentLayerIndex];
        if (!layer) return null;

        const hitRadius = 10 / viewTransform.zoom;
        // Check from top to bottom
        for (let i = layer.paths.length - 1; i >= 0; i--) {
            const path = layer.paths[i];

            // Optimization: Bounds check first
            const b = getStrokeBounds(path);
            if (p.x < b.x - hitRadius || p.x > b.x + b.width + hitRadius ||
                p.y < b.y - hitRadius || p.y > b.y + b.height + hitRadius) {
                continue;
            }

            // Special handling for text - check rotated bounds
            if (path.tool === 'text') {
                let localP = { x: p.x, y: p.y };
                const rotation = path.rotation || 0;

                if (rotation !== 0 && path.points[0]) {
                    const pivot = path.points[0];
                    const dx = p.x - pivot.x;
                    const dy = p.y - pivot.y;
                    const cos = Math.cos(-rotation);
                    const sin = Math.sin(-rotation);
                    localP.x = pivot.x + (dx * cos - dy * sin);
                    localP.y = pivot.y + (dx * sin + dy * cos);
                }

                if (localP.x >= b.x && localP.x <= b.x + b.width &&
                    localP.y >= b.y && localP.y <= b.y + b.height) {
                    return path;
                }
                continue;
            }

            // Fill Check (Inside)
            if (path.stroke && path.stroke.fill && isPointInPolygon(p, path.points)) {
                return path;
            }

            // Detailed check
            for (let j = 0; j < path.points.length - 1; j++) {
                const p1 = path.points[j];
                const p2 = path.points[j + 1];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const len2 = dx * dx + dy * dy;
                let t = ((p.x - p1.x) * dx + (p.y - p1.y) * dy) / (len2 || 1);
                t = Math.max(0, Math.min(1, t));
                const cx = p1.x + t * dx;
                const cy = p1.y + t * dy;
                const dist = Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2);
                if (dist < hitRadius) return path;
            }
        }
        return null;
    };

    const getNearestVertex = (p, radius = 20) => {
        let nearest = null;
        let minStrokeDist = radius / viewTransform.zoom;

        selectedPaths.forEach(path => {
            path.points.forEach(pt => {
                const dist = Math.sqrt((p.x - pt.x) ** 2 + (p.y - pt.y) ** 2);
                if (dist < minStrokeDist) {
                    minStrokeDist = dist;
                    nearest = { x: pt.x, y: pt.y };
                }
            });
        });
        return nearest;
    };

    const prepareSnapCandidates = () => {
        const candidates = [];
        // Canvas Center
        candidates.push({ type: 'canvas-x', val: canvasWidth / 2 });
        candidates.push({ type: 'canvas-y', val: canvasHeight / 2 });

        // Other Objects
        if (currentFrame && currentFrame.layers) {
            currentFrame.layers.forEach((layer, lIdx) => {
                if (!layer.visible && layer.visible !== undefined) return;
                layer.paths.forEach(p => {
                    if (!selectedPathIds.has(p.id)) {
                        const b = getStrokeBounds(p);
                        candidates.push({ type: 'obj-cx', val: b.x + b.width / 2, range: [b.y, b.y + b.height] });
                        candidates.push({ type: 'obj-cy', val: b.y + b.height / 2, range: [b.x, b.x + b.width] });
                    }
                });
            });
        }
        snapCandidates.current = candidates;
    };

    // Handle Pointer Down
    const handlePointerDown = (e) => {
        if (!isActive) return;
        const p = getPointFromEvent(e);

        // Picking Mode for Follow Path
        if (interactionMode === 'pick-path' || interactionMode === 'assign-path' || interactionMode === 'pick-origin') {
            const path = getPathAtPoint(p);

            if (interactionMode === 'pick-origin') {
                const vertex = getNearestVertex(p);
                if (vertex) {
                    setCustomPivot(vertex);
                    setInteractionMode('none');
                } else if (!path) {
                    setInteractionMode('none');
                    setCustomPivot(null);
                }
                return;
            }

            if (path) {
                // Confirm selection
                if (interactionMode === 'pick-path' && onFollowPath) {
                    onFollowPath(selectedPaths, path);
                } else if (interactionMode === 'assign-path' && onAssignPath) {
                    onAssignPath(selectedPaths, path);
                }
                setInteractionMode('none'); // Reset mode
            } else {
                // clicked empty space, cancel
                setInteractionMode('none');
            }
            return;
        }

        // If context menu is opening (Right Click), perform selection but no transform
        if (e.button === 2) {
            const path = getPathAtPoint(p);
            if (path && !selectedPathIds.has(path.id)) {
                // Right clicked unselected item: Select it only
                onSelectPaths(new Set([path.id]));
            }
            return;
        }

        // Check Selection Handles (if selected)
        if (selectionBounds) {
            const handleSize = 15 / viewTransform.zoom;
            // Get point in local space of the selection (accounting for rotation)
            const localP = getLocalPoint(p, selectionBounds, transformRef.current);

            // Helper to check hit in local space
            const isHit = (bx, by) => Math.abs(localP.x - bx) < handleSize && Math.abs(localP.y - by) < handleSize;

            const rotHandleY = selectionBounds.y - (30 / viewTransform.zoom);

            if (Math.abs(localP.x - selectionBounds.centerX) < handleSize && Math.abs(localP.y - rotHandleY) < handleSize) {
                setInteractionMode('rotate'); setDragStart(p); setInitialBounds(selectionBounds);
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            }

            // Check Edges (Allow grabbing frame to move)
            const margin = 10 / viewTransform.zoom;
            // For edge hits, we also use localP
            const onL = Math.abs(localP.x - selectionBounds.x) < margin && localP.y >= selectionBounds.y && localP.y <= selectionBounds.y + selectionBounds.height;
            const onR = Math.abs(localP.x - (selectionBounds.x + selectionBounds.width)) < margin && localP.y >= selectionBounds.y && localP.y <= selectionBounds.y + selectionBounds.height;
            const onT = Math.abs(localP.y - selectionBounds.y) < margin && localP.x >= selectionBounds.x && localP.x <= selectionBounds.x + selectionBounds.width;
            const onB = Math.abs(localP.y - (selectionBounds.y + selectionBounds.height)) < margin && localP.x >= selectionBounds.x && localP.x <= selectionBounds.x + selectionBounds.width;

            if (onL || onR || onT || onB) {
                setInteractionMode('move'); setDragStart(p); setInitialBounds(selectionBounds);
                prepareSnapCandidates();
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            }

            // Check Scale Handles
            if (isHit(selectionBounds.x, selectionBounds.y)) {
                setInteractionMode('scale-tl'); setDragStart(p); setInitialBounds(selectionBounds);
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            } else if (isHit(selectionBounds.x + selectionBounds.width, selectionBounds.y + selectionBounds.height)) {
                setInteractionMode('scale-br'); setDragStart(p); setInitialBounds(selectionBounds);
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            } else if (isHit(selectionBounds.x + selectionBounds.width, selectionBounds.y)) {
                setInteractionMode('scale-tr'); setDragStart(p); setInitialBounds(selectionBounds);
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            } else if (isHit(selectionBounds.x, selectionBounds.y + selectionBounds.height)) {
                setInteractionMode('scale-bl'); setDragStart(p); setInitialBounds(selectionBounds);
                try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                return;
            } else {
                // Only move if clicking ON a selected component
                // This allows clicking "through" the empty space of the selection bounds
                const hit = getPathAtPoint(p);
                if (hit && selectedPathIds.has(hit.id)) {
                    setInteractionMode('move'); setDragStart(p); setInitialBounds(selectionBounds);
                    prepareSnapCandidates();
                    try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
                    return;
                }
            }
        }

        // Not hitting handle/bounds -> Try to select new object
        const path = getPathAtPoint(p);
        if (path) {
            if (e.shiftKey) {
                // Toggle selection
                const newSet = new Set(selectedPathIds);
                if (newSet.has(path.id)) newSet.delete(path.id);
                else newSet.add(path.id);
                onSelectPaths(newSet);
            } else {
                onSelectPaths(new Set([path.id]));
            }
        } else {
            // Clicked Empty Space -> Start Marquee Selection
            if (!e.shiftKey) {
                onSelectPaths(new Set());
            }
            setInteractionMode('marquee');
            setDragStart(p);
            setMarqueeRect({ x: p.x, y: p.y, width: 0, height: 0 });
            try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
        }
    };

    const handleDoubleClick = (e) => {
        if (!isActive) return;
        const p = getPointFromEvent(e);
        const path = getPathAtPoint(p);
        if (path && path.tool === 'text') {
            if (onEditText) onEditText(path);
        }
    };

    // Draw function to be called by rAF
    const drawOverlay = () => {
        const canvas = canvasRef.current;
        if (!canvas || !isActive) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;

        // Only resize if needed to avoid flicker/perf hit (optional optimization, but keep simple for now)
        // Actually, stick to existing logic but read from REF
        canvas.width = canvas.getBoundingClientRect().width * dpr;
        canvas.height = canvas.getBoundingClientRect().height * dpr;

        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, canvas.width, canvas.height); // Logical

        // ... Drawing logic ...
        // Using transformRef.current instead of transform state
        const currentTransform = transformRef.current;

        if (marqueeRect) {
            ctx.save();
            ctx.translate(viewTransform.x, viewTransform.y);
            ctx.scale(viewTransform.zoom, viewTransform.zoom);

            ctx.fillStyle = 'rgba(80, 120, 255, 0.1)';
            ctx.strokeStyle = '#5078ff';
            ctx.lineWidth = 1 / viewTransform.zoom;

            ctx.fillRect(marqueeRect.x, marqueeRect.y, marqueeRect.width, marqueeRect.height);
            ctx.strokeRect(marqueeRect.x, marqueeRect.y, marqueeRect.width, marqueeRect.height);

            ctx.restore();
        }

        // Cursor Following Line if needed (optional)

        if (interactionMode === 'pick-origin' || interactionMode === 'pick-path' || interactionMode === 'assign-path') {
            ctx.save();
            ctx.font = 'bold 16px Inter, sans-serif';
            ctx.fillStyle = interactionMode === 'pick-origin' ? '#ff5050' : '#5078ff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 4;

            let text = '';
            if (interactionMode === 'pick-origin') text = 'Click a vertex to set as Rotation Origin...';
            else if (interactionMode === 'pick-path') text = 'Select a path to follow...';
            else if (interactionMode === 'assign-path') text = 'Select a path to assign...';

            ctx.fillText(
                text,
                canvas.width / 2 / dpr,
                20
            );
            ctx.restore();
        }

        if (!selectionBounds) return;

        ctx.save();
        ctx.translate(viewTransform.x, viewTransform.y);
        ctx.scale(viewTransform.zoom, viewTransform.zoom);

        const pivot = getSelectionPivot(selectionBounds);
        const isSingleText = selectedPaths.length === 1 && selectedPaths[0].tool === 'text';
        const intrinsicRotation = isSingleText ? (selectedPaths[0].rotation || 0) : 0;

        // Combine current drag with accumulated session transform
        const combined = {
            translateX: currentTransform.translateX,
            translateY: currentTransform.translateY,
            rotation: currentTransform.rotation,
            scale: currentTransform.scale
        };

        // Note: For now, we apply single-drag transform to the session-modified pose.
        // But since SelectTool always refers to the STATIC currentFrame points,
        // we must draw relative to those points with BOTH transforms combined.

        ctx.save();
        selectedPaths.forEach(path => {
            const session = sessionTransformsRef.current.get(path.id) || { translateX: 0, translateY: 0, rotation: 0, scale: 1 };

            ctx.save();
            // 1. Move to pivot
            ctx.translate(pivot.x + session.translateX + combined.translateX, pivot.y + session.translateY + combined.translateY);
            // 2. Rotate
            ctx.rotate(intrinsicRotation + session.rotation + combined.rotation);
            // 3. Scale
            const totalScale = session.scale * combined.scale;
            ctx.scale(totalScale, totalScale);
            // 4. Move back
            ctx.translate(-pivot.x, -pivot.y);

            // Draw high-fidelity preview
            ctx.save();
            ctx.globalAlpha = 0.8;
            drawStroke(ctx, path.points, {
                ...path.stroke, tool: path.tool,
                glow: (path.stroke?.glow || 0) * 0.5
            });
            ctx.restore();

            // Draw Selection Outline
            ctx.save();
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2 / viewTransform.zoom;
            ctx.lineJoin = 'round'; ctx.lineCap = 'round';

            if (path.tool === 'text') {
                const b = getStrokeBounds(path);
                ctx.beginPath(); ctx.rect(b.x, b.y, b.width, b.height); ctx.stroke();
            } else if (path.points.length >= 2) {
                ctx.beginPath();
                ctx.moveTo(path.points[0].x, path.points[0].y);
                for (let i = 1; i < path.points.length; i++) {
                    if (path.points[i].isGap) ctx.moveTo(path.points[i].x, path.points[i].y);
                    else ctx.lineTo(path.points[i].x, path.points[i].y);
                }
                if (path.stroke?.fill) ctx.closePath();
                ctx.stroke();
            }
            ctx.restore();
            ctx.restore(); // Object transform
        });
        ctx.restore(); // Parent group transform? Actually we don't need one if each object has its own.
        return; // Skip the old loop

        // Handles
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#5078ff';
        const handleSize = 10 / viewTransform.zoom;

        const drawHandle = (x, y) => {
            ctx.fillRect(x - handleSize / 2, y - handleSize / 2, handleSize, handleSize);
            ctx.strokeRect(x - handleSize / 2, y - handleSize / 2, handleSize, handleSize);
        };

        drawHandle(selectionBounds.x, selectionBounds.y);
        drawHandle(selectionBounds.x + selectionBounds.width, selectionBounds.y);
        drawHandle(selectionBounds.x, selectionBounds.y + selectionBounds.height);
        drawHandle(selectionBounds.x + selectionBounds.width, selectionBounds.y + selectionBounds.height);

        const rotX = selectionBounds.centerX;
        const rotY = selectionBounds.y - (30 / viewTransform.zoom);
        ctx.beginPath(); ctx.moveTo(selectionBounds.centerX, selectionBounds.y); ctx.lineTo(rotX, rotY); ctx.stroke();
        ctx.beginPath(); ctx.arc(rotX, rotY, handleSize / 1.5, 0, Math.PI * 2); ctx.fillStyle = '#5078ff'; ctx.fill(); ctx.stroke();

        // Draw Custom Pivot if it exists
        if (customPivot) {
            ctx.beginPath();
            ctx.arc(customPivot.x, customPivot.y, handleSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ff5050';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2 / viewTransform.zoom;
            ctx.stroke();

            // Draw crosshair
            const cs = handleSize;
            ctx.beginPath();
            ctx.moveTo(customPivot.x - cs, customPivot.y);
            ctx.lineTo(customPivot.x + cs, customPivot.y);
            ctx.moveTo(customPivot.x, customPivot.y - cs);
            ctx.lineTo(customPivot.x, customPivot.y + cs);
            ctx.stroke();
        }

        // Draw Hovered Vertex if in pick-origin mode
        if (interactionMode === 'pick-origin' && hoveredVertex) {
            ctx.beginPath();
            ctx.arc(hoveredVertex.x, hoveredVertex.y, handleSize, 0, Math.PI * 2);
            ctx.strokeStyle = '#5078ff';
            ctx.lineWidth = 3 / viewTransform.zoom;
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        ctx.restore();
    };

    // Animate loop
    useEffect(() => {
        const animate = () => {
            drawOverlay(); // Always draw
            requestRef.current = requestAnimationFrame(animate);
        };
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [selectionBounds, viewTransform, isActive, marqueeRect, selectedPaths, interactionMode, customPivot, hoveredVertex]);

    // Handle Pointer Move
    const handlePointerMove = (e) => {
        const p = getPointFromEvent(e);

        if (!isActive || interactionMode === 'none' || !dragStart) {
            // Hover logic for picking origin/vertices
            if (interactionMode === 'pick-origin') {
                const vertex = getNearestVertex(p, 40);
                if (vertex !== hoveredVertex) {
                    setHoveredVertex(vertex);
                }
            } else if (hoveredVertex) {
                setHoveredVertex(null);
            }
            if (!isActive || interactionMode === 'none' || !dragStart) return;
        }

        if (interactionMode === 'marquee') {
            const x = Math.min(dragStart.x, p.x);
            const y = Math.min(dragStart.y, p.y);
            const width = Math.abs(p.x - dragStart.x);
            const height = Math.abs(p.y - dragStart.y);
            setMarqueeRect({ x, y, width, height });
            return;
        }

        if (!selectionBounds) return;

        if (interactionMode === 'move') {
            let dx = p.x - dragStart.x;
            let dy = p.y - dragStart.y;

            // Snapping Logic
            const shouldSnap = snappingEnabled ? !e.shiftKey : e.shiftKey;

            if (shouldSnap) {
                const threshold = 10 / viewTransform.zoom;
                const currentCx = (initialBounds.x + dx) + initialBounds.width / 2;
                const currentCy = (initialBounds.y + dy) + initialBounds.height / 2;

                const guides = [];

                // Snap X (Center)
                for (const cand of snapCandidates.current) {
                    if ((cand.type === 'canvas-x' || cand.type === 'obj-cx') && Math.abs(currentCx - cand.val) < threshold) {
                        dx += (cand.val - currentCx); // Adjust dx
                        guides.push({ x: cand.val, y1: 0, y2: canvasHeight, type: 'vertical' });
                        break;
                    }
                }

                // Snap Y (Center)
                for (const cand of snapCandidates.current) {
                    if ((cand.type === 'canvas-y' || cand.type === 'obj-cy') && Math.abs(currentCy - cand.val) < threshold) {
                        dy += (cand.val - currentCy); // Adjust dy
                        guides.push({ y: cand.val, x1: 0, x2: canvasWidth, type: 'horizontal' });
                        break;
                    }
                }
                setSnapLines(guides);
            } else {
                setSnapLines([]);
            }

            transformRef.current = {
                ...transformRef.current,
                translateX: dx,
                translateY: dy
            };

        } else if (interactionMode === 'rotate') {
            const pivot = getSelectionPivot(selectionBounds);
            const angleStart = Math.atan2(dragStart.y - pivot.y, dragStart.x - pivot.x);
            const angleCurrent = Math.atan2(p.y - pivot.y, p.x - pivot.x);
            let rotation = angleCurrent - angleStart;
            if (e.shiftKey) {
                const snapAngle = Math.PI / 4;
                rotation = Math.round(rotation / snapAngle) * snapAngle;
            }
            transformRef.current = { ...transformRef.current, rotation };

        } else if (interactionMode.startsWith('scale')) {
            const pivot = getSelectionPivot(selectionBounds);
            const startDist = Math.sqrt((dragStart.x - pivot.x) ** 2 + (dragStart.y - pivot.y) ** 2);
            const currentDist = Math.sqrt((p.x - pivot.x) ** 2 + (p.y - pivot.y) ** 2);
            let scale = currentDist / (startDist || 1);
            if (e.shiftKey) scale = Math.round(scale * 10) / 10;
            transformRef.current = { ...transformRef.current, scale };
        }

        // Record sample if recording is active
        if (isRecording && onRecordSample && interactionMode !== 'marquee' && interactionMode !== 'none') {
            selectedPathIds.forEach(id => {
                onRecordSample(id, transformRef.current);
            });
        }
    };

    // Handle Pointer Up
    const handlePointerUp = (e) => {
        if (interactionMode === 'none') return;
        setSnapLines([]);

        if (interactionMode === 'marquee') {
            const layer = currentFrame?.layers?.[currentLayerIndex];
            if (layer && marqueeRect) {
                const newSelection = new Set(e.shiftKey ? selectedPathIds : []);

                // Avoid accidental 0-size clicks
                if (marqueeRect.width > 1 || marqueeRect.height > 1) {
                    layer.paths.forEach(p => {
                        const b = getStrokeBounds(p);
                        // Intersection Test (AABB)
                        if (
                            b.x < marqueeRect.x + marqueeRect.width &&
                            b.x + b.width > marqueeRect.x &&
                            b.y < marqueeRect.y + marqueeRect.height &&
                            b.y + b.height > marqueeRect.y
                        ) {
                            newSelection.add(p.id);
                        }
                    });
                    onSelectPaths(newSelection);
                }
            }
            setMarqueeRect(null);
            setInteractionMode('none');
            setDragStart(null);
            return;
        }

        const currentTransform = transformRef.current; // Read from Ref

        if (selectedPaths.length > 0 && (currentTransform.translateX !== 0 || currentTransform.translateY !== 0 || currentTransform.scale !== 1 || currentTransform.rotation !== 0)) {
            if (isRecording) {
                // Recording Session Mode: Accumulate offsets
                selectedPathIds.forEach(id => {
                    const prev = sessionTransformsRef.current.get(id) || { translateX: 0, translateY: 0, rotation: 0, scale: 1 };
                    sessionTransformsRef.current.set(id, {
                        translateX: prev.translateX + currentTransform.translateX,
                        translateY: prev.translateY + currentTransform.translateY,
                        rotation: prev.rotation + currentTransform.rotation,
                        scale: prev.scale * currentTransform.scale
                    });
                });
            } else {
                // Normal Mode: Commit to Frame
                const pivot = getSelectionPivot(selectionBounds);
                const updates = selectedPaths.map(path => {
                    const newPoints = transformPoints(path.points, {
                        translateX: currentTransform.translateX,
                        translateY: currentTransform.translateY,
                        scale: currentTransform.scale,
                        rotation: currentTransform.rotation,
                        centerX: pivot.x,
                        centerY: pivot.y
                    });

                    // Special handling for text objects
                    if (path.tool === 'text') {
                        const currentFontSize = path.stroke?.fontSize || 24;
                        const currentRotation = path.rotation || 0;
                        const pUpdates = { ...path, points: newPoints };

                        if (currentTransform.scale !== 1) {
                            pUpdates.stroke = { ...path.stroke, fontSize: Math.max(8, currentFontSize * currentTransform.scale) };
                        }
                        if (currentTransform.rotation !== 0) {
                            pUpdates.rotation = currentRotation + currentTransform.rotation;
                        }
                        return { id: path.id, path: pUpdates };
                    }

                    return { id: path.id, path: { ...path, points: newPoints, rotation: (path.rotation || 0) + currentTransform.rotation } };
                });
                onUpdatePaths(currentLayerIndex, updates);
            }
        }
        try {
            e.target.releasePointerCapture(e.pointerId);
        } catch (err) { }

        setInteractionMode('none');
        setDragStart(null);
        // Reset Ref
        transformRef.current = { translateX: 0, translateY: 0, rotation: 0, scale: 1 };
        // Sync State (if used for anything else, otherwise this might be redundant but safe)
        setTransform({ translateX: 0, translateY: 0, rotation: 0, scale: 1 });
    };

    // Remove the old useEffect drawing since we have a rAF loop now.
    // However, I previously added the rAF loop BEFORE the drawing hook?
    // Wait, the previous replacement likely inserted `drawOverlay` and `useEffect` loop BEFORE `handlePointerMove`.
    // So I need to REMOVE the OLD `useEffect` that was responsible for drawing.

    // Let's just comment out or ensure the OLD drawing effect is gone.
    // The previous `useEffect` block started at line 397 in original file.
    // I should target that range to remove it if I haven't already.
    // Wait, my previous edit inserted the drawing logic *above* `handlePointerMove`.
    // The original `useEffect` was at line 397 (after `handlePointerUp`).
    // So I will replace `handlePointerUp` AND the old `useEffect` in one go.



    // Context Menu Handlers
    const handleContextMenu = (e) => {
        if (!isActive) return;
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
    };
    const handleCopy = async () => {
        if (selectedPaths.length === 0) return;

        const jsonString = JSON.stringify(selectedPaths);

        try {
            // Render selection to image blob for external pasting (Discord, Paint, etc.)
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            selectedPaths.forEach(p => {
                const b = getStrokeBounds(p);
                minX = Math.min(minX, b.x); minY = Math.min(minY, b.y);
                maxX = Math.max(maxX, b.x + b.width); maxY = Math.max(maxY, b.y + b.height);
            });

            const padding = 20;
            const width = Math.max(1, maxX - minX + padding * 2);
            const height = Math.max(1, maxY - minY + padding * 2);

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            ctx.translate(-minX + padding, -minY + padding);
            selectedPaths.forEach(p => renderPathToCanvas(ctx, p));

            const blob = await new Promise(resolve => canvas.toBlob(resolve));
            const textBlob = new Blob([jsonString], { type: 'text/plain' });

            // Write both formats
            await navigator.clipboard.write([
                new ClipboardItem({
                    'text/plain': textBlob,
                    'image/png': blob
                })
            ]);
        } catch (e) {
            console.error("Smart Copy failed, falling back to text", e);
            await navigator.clipboard.writeText(jsonString);
        }
        setContextMenu(null);
    };
    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            const paths = JSON.parse(text);
            if (Array.isArray(paths)) {
                paths.forEach(p => {
                    const newPath = { ...p, id: Date.now() + Math.random().toString(), points: p.points.map(pt => ({ ...pt, x: pt.x + 20, y: pt.y + 20 })) };
                    onAddPath(currentLayerIndex, newPath);
                });
                onSelectPaths(new Set());
            }
        } catch (e) { console.error(e); }
        setContextMenu(null);
    };
    const handleJoin = () => {
        if (selectedPaths.length < 2) return;

        // Smart Join Algorithm: Nearest-neighbor connecting
        // 1. Start with the first path
        // 2. Find the closest endpoint of any remaining path to either head or tail of current merged path
        // 3. Attach (reversing if needed)
        // 4. Repeat

        let pool = [...selectedPaths].map(p => ({ ...p, points: [...p.points] })); // Deep clone points

        // Start with the first selected path in the list
        // Embed color into initial points
        let mergedPoints = pool[0].points.map(p => ({
            ...p,
            color: pool[0].stroke?.color || pool[0].color || '#000000',
            fill: pool[0].stroke?.fill || pool[0].fill // Embed original fill color
        }));
        pool.splice(0, 1);

        while (pool.length > 0) {
            const head = mergedPoints[0];
            const tail = mergedPoints[mergedPoints.length - 1];

            let bestIdx = -1;
            let bestDist = Infinity;
            let shouldReverse = false;
            let attachToHead = false;

            for (let i = 0; i < pool.length; i++) {
                const candidate = pool[i];
                const cStart = candidate.points[0];
                const cEnd = candidate.points[candidate.points.length - 1];

                // Distances to Tail
                const dTailStart = Math.hypot(tail.x - cStart.x, tail.y - cStart.y);
                const dTailEnd = Math.hypot(tail.x - cEnd.x, tail.y - cEnd.y);

                // Distances to Head
                const dHeadEnd = Math.hypot(head.x - cEnd.x, head.y - cEnd.y);
                const dHeadStart = Math.hypot(head.x - cStart.x, head.y - cStart.y);

                // Find minimum
                if (dTailStart < bestDist) { bestDist = dTailStart; bestIdx = i; shouldReverse = false; attachToHead = false; }
                if (dTailEnd < bestDist) { bestDist = dTailEnd; bestIdx = i; shouldReverse = true; attachToHead = false; }
                if (dHeadEnd < bestDist) { bestDist = dHeadEnd; bestIdx = i; shouldReverse = false; attachToHead = true; }
                if (dHeadStart < bestDist) { bestDist = dHeadStart; bestIdx = i; shouldReverse = true; attachToHead = true; }
            }

            if (bestIdx !== -1) {
                const match = pool[bestIdx];
                let segments = match.points;

                // Function to reverse a points array while maintaining gaps
                const reverseSegments = (pts) => {
                    if (!pts.some(p => p.isGap)) return [...pts].reverse();

                    // Split into sub-segments
                    let subs = [];
                    let current = [];
                    pts.forEach(p => {
                        if (p.isGap && current.length > 0) {
                            subs.push(current);
                            current = [];
                        }
                        current.push(p);
                    });
                    if (current.length > 0) subs.push(current);

                    // Reverse the order of segments AND each segment internally
                    subs.reverse();
                    const reversed = [];
                    subs.forEach((s, i) => {
                        const sRev = [...s].reverse();
                        // Clear gap on first point (it might have been a gap in original)
                        delete sRev[0].isGap;
                        // First point of every segment after the first one must be a gap
                        if (i > 0) sRev[0].isGap = true;
                        reversed.push(...sRev);
                    });
                    return reversed;
                };

                // Embed color into new segment points
                const segColor = match.stroke?.color || match.color || '#000000';
                const segFill = match.stroke?.fill || match.fill; // Embed original fill color
                segments = segments.map(p => ({ ...p, color: segColor, fill: segFill }));

                if (shouldReverse) {
                    segments = reverseSegments(segments);
                }

                // If points are far apart, insert gap to prevent straight line artifact
                // Changed: ALWAYS insert a gap for Join Objects to treat them as sub-paths
                const isDisjoint = true;

                if (attachToHead) {
                    if (mergedPoints.length > 0) {
                        // Mark existing HEAD as GAP (MoveTo) because we are prepending new segments before it
                        mergedPoints[0] = { ...mergedPoints[0], isGap: true };
                    }
                    mergedPoints = [...segments, ...mergedPoints];
                } else {
                    if (segments.length > 0) {
                        // Mark new segment START as GAP (MoveTo)
                        segments[0] = { ...segments[(0)], isGap: true };
                    }
                    mergedPoints = [...mergedPoints, ...segments];
                }
                pool.splice(bestIdx, 1);
            } else {
                break;
            }
        }

        // Final cleanup: Remove any points that are exactly duplicated and don't carry a gap/color change
        const finalPoints = [];
        for (let i = 0; i < mergedPoints.length; i++) {
            const p = mergedPoints[i];
            if (i > 0) {
                const prev = mergedPoints[i - 1];
                if (p.x === prev.x && p.y === prev.y && !p.isGap && p.color === prev.color && p.fill === prev.fill) {
                    continue; // Skip redundant identical point
                }
            }
            finalPoints.push(p);
        }

        // Combine colors for the base stroke color (fallback)
        const strokeColors = selectedPaths.map(p => p.stroke?.color || p.color || '#ffffff');
        const blendedStrokeColor = blendHexColors(strokeColors);

        const fillPaths = selectedPaths.filter(p => p.stroke?.fill || p.fill);
        let blendedFillColor = undefined;
        if (fillPaths.length > 0) {
            blendedFillColor = blendHexColors(fillPaths.map(p => p.stroke?.fill || p.fill));
        }

        // Use the top-most object (last in selection) for general properties
        const base = selectedPaths[selectedPaths.length - 1];

        const newPath = {
            ...base,
            id: Date.now().toString(),
            points: finalPoints, // Use the cleaned-up merged points
            stroke: {
                ...base.stroke,
                color: blendedStrokeColor, // Fallback color for the whole stroke
                fill: blendedFillColor
            }
        };

        onBatchUpdate(currentLayerIndex, {
            adds: [newPath],
            deletes: Array.from(selectedPathIds)
        });

        onSelectPaths(new Set([newPath.id]));
        setContextMenu(null);
    };

    const handleSeparate = () => {
        if (selectedPaths.length === 0) return;

        const pathsToDelete = [];
        const newPaths = [];
        const newSelectedIds = new Set();
        let processedAny = false;

        selectedPaths.forEach(path => {
            if (!path.points.some(p => p.isGap)) return;

            processedAny = true;
            pathsToDelete.push(path.id);

            let currentPoints = [];

            path.points.forEach((p) => {
                if (p.isGap && currentPoints.length > 0) {
                    const segColor = currentPoints[0].color || path.stroke?.color || path.color || '#000000';
                    const segFill = currentPoints[0].fill || path.stroke?.fill || path.fill;

                    const newPathObject = {
                        ...path,
                        id: Date.now() + Math.random().toString(),
                        points: [...currentPoints],
                        stroke: { ...path.stroke, color: segColor, fill: segFill },
                        color: segColor,
                        fill: segFill
                    };
                    newPaths.push(newPathObject);
                    newSelectedIds.add(newPathObject.id);
                    currentPoints = [];
                }
                const cleanP = { ...p };
                delete cleanP.isGap;
                currentPoints.push(cleanP);
            });

            if (currentPoints.length > 0) {
                const segColor = currentPoints[0].color || path.stroke?.color || path.color || '#000000';
                const segFill = currentPoints[0].fill || path.stroke?.fill || path.fill;

                const newPathObject = {
                    ...path,
                    id: Date.now() + Math.random().toString(),
                    points: [...currentPoints],
                    stroke: { ...path.stroke, color: segColor, fill: segFill },
                    color: segColor,
                    fill: segFill
                };
                newPaths.push(newPathObject);
                newSelectedIds.add(newPathObject.id);
            }
        });

        if (processedAny) {
            onBatchUpdate(currentLayerIndex, {
                adds: newPaths,
                deletes: pathsToDelete
            });
            onSelectPaths(newSelectedIds);
            setContextMenu(null);
        }
    };

    const handleDuplicate = () => {
        const newPaths = [];
        const newIds = new Set();
        selectedPaths.forEach(p => {
            const newPath = { ...p, id: Date.now() + Math.random().toString(), points: p.points.map(pt => ({ ...pt, x: pt.x + 20, y: pt.y + 20 })) };
            newPaths.push(newPath);
            newIds.add(newPath.id);
        });
        onAddPaths(currentLayerIndex, newPaths);
        onSelectPaths(newIds);
        setContextMenu(null);
    };

    // Expose methods to parent
    React.useImperativeHandle(ref, () => ({
        handleJoin,
        handleSeparate,
        handleDuplicate,
        handleStartFollowPath: () => {
            setInteractionMode('pick-path');
            setContextMenu(null);
        },
        handleStartAssignPath: () => {
            setInteractionMode('assign-path');
            setContextMenu(null);
        },
        handleStartPickOrigin: () => {
            setInteractionMode('pick-origin');
            setContextMenu(null);
        },
        handleMixColors: handleMixColorsInternal,
        handleResetPivot: () => {
            setCustomPivot(null);
            setContextMenu(null);
        },
        setCustomPivot
    }));

    const handleMixColorsInternal = () => {
        if (selectedPaths.length < 2) return;
        const colors = selectedPaths.map(p => p.stroke?.color || '#ffffff');
        const blended = blendHexColors(colors);
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, color: blended } }
        }));
        onUpdatePaths(currentLayerIndex, updates);
        setContextMenu(null);
    };

    const handleStartFollowPath = () => {
        setInteractionMode('pick-path');
        setContextMenu(null);
    };

    const handleStartAssignPath = () => {
        setInteractionMode('assign-path');
        setContextMenu(null);
    };

    // Close menu logic
    useEffect(() => {
        const closeMenu = () => {
            setContextMenu(null);
            setDeleteSubmenuOpen(false);
        };
        window.addEventListener('click', closeMenu);
        return () => window.removeEventListener('click', closeMenu);
    }, []);

    if (!isActive) return null;
    if (!currentFrame || !currentFrame.layers) return null;

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: isActive ? 'auto' : 'none' }} onContextMenu={handleContextMenu}>
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onDoubleClick={handleDoubleClick}
                style={{
                    position: 'absolute', width: '100%', height: '100%',
                    cursor: interactionMode === 'move' ? 'grabbing'
                        : (interactionMode === 'pick-path' ? 'crosshair'
                            : (interactionMode === 'assign-path' ? 'alias' : 'auto')) // 'alias' is like a link arrow
                }}
            />
            {interactionMode === 'pick-path' && (
                <div style={{
                    position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(0,0,0,0.8)', padding: '8px 16px', borderRadius: '20px',
                    color: '#fff', fontSize: '13px', pointerEvents: 'none'
                }}>
                    Click a line to assist as Motion Path
                </div>
            )}
            {interactionMode === 'assign-path' && (
                <div style={{
                    position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(80,120,255,0.9)', padding: '8px 16px', borderRadius: '20px',
                    color: '#fff', fontSize: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}>
                    <span>🎯 Click a path to assign it</span>
                </div>
            )}
            {interactionMode === 'pick-origin' && (
                <div style={{
                    position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(255,80,80,0.9)', padding: '8px 16px', borderRadius: '20px',
                    color: '#fff', fontSize: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}>
                    <span>📍 Click a vertex to set rotation origin</span>
                </div>
            )}
            {/* Floating Bar Removed - Moved to ObjectSettings Panel */}
            {contextMenu && createPortal((() => {
                const isBottom = contextMenu.y > window.innerHeight - 320;
                return (
                    <div style={{
                        position: 'fixed',
                        top: isBottom ? 'auto' : contextMenu.y,
                        bottom: isBottom ? (window.innerHeight - contextMenu.y) : 'auto',
                        left: contextMenu.x,
                        background: 'rgba(30,30,40,0.95)', backdropFilter: 'blur(10px)', border: '1px solid var(--border-color)',
                        borderRadius: '8px', padding: '4px', zIndex: 9999, color: '#fff',
                        transformOrigin: isBottom ? 'bottom left' : 'top left',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        overflow: 'visible'
                    }}>
                        <button className="btn" onClick={handleDuplicate} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <Repeat size={14} /> Duplicate
                        </button>
                        <button className="btn" onClick={() => { setInteractionMode('pick-path'); setContextMenu(null); }} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <Route size={14} /> Follow Path Animation
                        </button>
                        <button className="btn" onClick={() => { setInteractionMode('pick-origin'); setContextMenu(null); }} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <RotateCw size={14} /> {customPivot ? 'Change Rotation Origin' : 'Set Rotation Origin'}
                        </button>
                        {customPivot && (
                            <button className="btn" onClick={() => { setCustomPivot(null); setContextMenu(null); }} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                                <Maximize2 size={14} /> Reset Rotation Origin
                            </button>
                        )}
                        {selectedPathIds.size > 1 && (
                            <button className="btn" onClick={handleJoin} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                                <Merge size={14} /> Join Objects
                            </button>
                        )}
                        {selectedPathIds.size > 1 && (
                            <button className="btn" onClick={handleMixColorsInternal} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                                <Palette size={14} /> Mix Colors
                            </button>
                        )}
                        {Array.from(selectedPaths).some(p => p.points.some(pt => pt.isGap)) && (
                            <button className="btn" onClick={handleSeparate} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                                <Scissors size={14} /> Separate Objects
                            </button>
                        )}
                        <button className="btn" onClick={handleCopy} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <Copy size={14} /> Copy
                        </button>
                        <button className="btn" onClick={handlePaste} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <Clipboard size={14} /> Paste
                        </button>
                        <button className="btn" onClick={() => { onAddToFrames(selectedPaths, 'all'); setContextMenu(null); }} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <Layers size={14} /> Add to Entire Project
                        </button>
                        <button className="btn" onClick={() => { onAddToFrames(selectedPaths, 'future'); setContextMenu(null); }} style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }}>
                            <ArrowRightFromLine size={14} /> Add to All Next Frames
                        </button>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />
                        <div style={{ position: 'relative' }}>
                            <button
                                className="btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteSubmenuOpen(!deleteSubmenuOpen);
                                }}
                                onMouseEnter={() => setDeleteSubmenuOpen(true)}
                                style={{
                                    width: '100%',
                                    justifyContent: 'space-between',
                                    padding: '8px',
                                    color: 'var(--danger)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    backgroundColor: deleteSubmenuOpen ? 'rgba(255,255,255,0.1)' : 'transparent'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Trash2 size={14} /> Delete
                                </div>
                                <span style={{ fontSize: '10px' }}>{isBottom ? '▲' : '▼'}</span>
                            </button>
                            {deleteSubmenuOpen && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: 0,
                                        width: '100%',
                                        top: isBottom ? 'auto' : '100%',
                                        bottom: isBottom ? '100%' : 'auto',
                                        marginTop: isBottom ? 0 : '4px',
                                        marginBottom: isBottom ? '4px' : 0,
                                        background: 'rgba(30,30,40,0.95)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px',
                                        padding: '4px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                        zIndex: 1002,
                                        pointerEvents: 'auto'
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseLeave={() => setDeleteSubmenuOpen(false)}
                                >
                                    <button
                                        className="btn"
                                        onClick={() => {
                                            onDeletePaths(Array.from(selectedPathIds));
                                            setContextMenu(null);
                                            setDeleteSubmenuOpen(false);
                                        }}
                                        style={{
                                            width: '100%',
                                            justifyContent: 'flex-start',
                                            padding: '8px',
                                            color: 'var(--danger)'
                                        }}
                                    >
                                        <Trash2 size={14} /> Current Frame Only
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={() => {
                                            if (onDeleteFromNextFrames) {
                                                onDeleteFromNextFrames(Array.from(selectedPathIds));
                                                setContextMenu(null);
                                                setDeleteSubmenuOpen(false);
                                            }
                                        }}
                                        style={{
                                            width: '100%',
                                            justifyContent: 'flex-start',
                                            padding: '8px',
                                            color: 'var(--danger)'
                                        }}
                                    >
                                        <Trash2 size={14} /> All Next Frames
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={() => {
                                            if (onDeleteFromPreviousFrames) {
                                                onDeleteFromPreviousFrames(Array.from(selectedPathIds));
                                                setContextMenu(null);
                                                setDeleteSubmenuOpen(false);
                                            }
                                        }}
                                        style={{
                                            width: '100%',
                                            justifyContent: 'flex-start',
                                            padding: '8px',
                                            color: 'var(--danger)'
                                        }}
                                    >
                                        <Trash2 size={14} /> All Previous Frames
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })(), document.body)}
        </div>
    );
});

export default SelectTool;
