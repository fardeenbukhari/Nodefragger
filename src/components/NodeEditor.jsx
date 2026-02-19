import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Move, Plus, Minus, Sparkles, Trash2, Scissors, RotateCw } from 'lucide-react';

/**
 * NodeEditor Component
 * Standard usage:
 * - Click node to select
 * - Drag node to move
 * - Click empty space to deselect
 * - Drag empty space to marquee select
 */
export default function NodeEditor({
    currentFrame,
    currentLayerIndex,
    selectedPathId,
    onSelectPath,
    onUpdatePath,
    onCommitHistory,
    viewTransform,
    isActive,
    selectedNodes: propSelectedNodes,
    onSelectNodes,
    onSetCustomPivot,
    onFinish
}) {
    // Robust default for selectedNodes specific to Set type
    const selectedNodes = propSelectedNodes instanceof Set ? propSelectedNodes : new Set();

    // Alias for updating nodes
    const setSelectedNodes = (newSet) => {
        if (typeof onSelectNodes === 'function') {
            onSelectNodes(newSet);
        }
    };

    // UI State
    const [draggingNode, setDraggingNode] = useState(null); // Just for cursor style
    const [hoveredNode, setHoveredNode] = useState(null);
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectionBox, setSelectionBox] = useState(null);
    const [snapTarget, setSnapTarget] = useState(null); // { x, y, index }

    const canvasRef = useRef(null);

    // Refs for interaction state
    const dragStateRef = useRef({
        isDragging: false,
        mode: null, // 'node' | 'marquee'
        startX: 0,
        startY: 0,
        initialPoints: null, // Snapshot of points at start of drag
        marqueeStart: { x: 0, y: 0 }
    });

    const activeDragIndicesRef = useRef(new Set()); // Indices being dragged

    // Constants
    const NODE_RADIUS = 6;
    const NODE_HIT_RADIUS = 15;
    const SEGMENT_HIT_RADIUS = 8;
    const SELECT_THRESHOLD = 5;

    // Memoize the selected path
    const selectedPath = useMemo(() => {
        if (!currentFrame || !selectedPathId) return null;
        const layer = currentFrame.layers?.[currentLayerIndex];
        if (!layer) return null;
        return layer.paths.find(p => p.id === selectedPathId) || null;
    }, [currentFrame, currentLayerIndex, selectedPathId]);

    // Track latest selectedPath in Ref for event handlers (prevent stale closures)
    const selectedPathRef = useRef(selectedPath);
    useEffect(() => {
        selectedPathRef.current = selectedPath;
    }, [selectedPath]);

    // --- Actions ---

    const handleExtrudeNode = () => {
        if (!selectedPath || selectedNodes.size !== 1) return;
        const index = Array.from(selectedNodes)[0];
        const point = selectedPath.points[index];
        const newPoint = { x: point.x + 20, y: point.y + 20, pressure: point.pressure };
        const newPoints = [...selectedPath.points.slice(0, index + 1), newPoint, ...selectedPath.points.slice(index + 1)];
        onUpdatePath(currentLayerIndex, selectedPathId, { ...selectedPath, points: newPoints });
        selectedPathRef.current = { ...selectedPath, points: newPoints };
        setSelectedNodes(new Set([index + 1]));
        onCommitHistory();
    };

    const handleSubdivide = () => {
        if (!selectedPath || selectedPath.points.length < 2) return;
        const newPoints = [];
        const isClosed = selectedPath.closed;
        const count = isClosed ? selectedPath.points.length : selectedPath.points.length - 1;

        for (let i = 0; i < count; i++) {
            const point1 = selectedPath.points[i];
            const point2 = selectedPath.points[(i + 1) % selectedPath.points.length];
            newPoints.push(point1);
            newPoints.push({
                x: (point1.x + point2.x) / 2,
                y: (point1.y + point2.y) / 2,
                pressure: (point1.pressure + point2.pressure) / 2 || 0.5
            });
        }
        if (!isClosed) {
            newPoints.push(selectedPath.points[selectedPath.points.length - 1]);
        }

        const nextPath = { ...selectedPath, points: newPoints };
        onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
        selectedPathRef.current = nextPath;
        setSelectedNodes(new Set());
        onCommitHistory();
    };

    const handleDeleteNodes = () => {
        const latest = selectedPathRef.current || selectedPath;
        if (!latest || selectedNodes.size === 0) return;
        if (selectedNodes.size >= latest.points.length) {
            // If deleting all nodes, users should delete the path instead via other UI or Del key on unselected nodes
            // But for now, let's just warn or allow deleting the path
            alert('Cannot delete all nodes. Delete the entire path instead.');
            return;
        }
        const newPoints = latest.points.filter((_, index) => !selectedNodes.has(index));
        const nextPath = { ...latest, points: newPoints };
        onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
        selectedPathRef.current = nextPath;
        setSelectedNodes(new Set());
        onCommitHistory();
    };

    const handleCutNode = () => {
        const latest = selectedPathRef.current || selectedPath;
        if (!latest || selectedNodes.size !== 1) {
            alert("Please select exactly one node to cut.");
            return;
        }

        const nodeIndex = Array.from(selectedNodes)[0];

        // Case 1: Closed Path (Loop) -> Open at Node
        if (latest.closed) {
            // Reorder points so `nodeIndex` becomes start and end
            const count = latest.points.length;
            const newPoints = [];
            // Start from nodeIndex, go around loop
            for (let i = 0; i < count; i++) { // Don't duplicate end point yet if closed prop handles it?
                // Wait, if closed, usually points don't repeat start/end.
                // If we open it, we might want to duplicate the start point at the end?
                // Or just keep points unique but ordered differently?
                // If closed=false, the gap between start/end becomes visible.
                // If we cut at index i, we break connection i-1 -> i ? or i -> i+1 ?
                // Let's say we cut AT node i.
                // The loop breaks there. Point i becomes Start and End?
                // If open, we need two points at that location if we want visual continuity but separate ends.
                // For now, let's just rotate the array so it starts at i+1 and ends at i?
                // Or starts at i and ends at i-1?

                // If we break loop at node i, node i becomes TWO nodes (start and end).
                // So [A, B, C, D] closed. Cut at B (index 1).
                // New: [B, C, D, A, B] open.

                newPoints.push(latest.points[(nodeIndex + i) % count]);
            }
            // Add the closing point which is same as start
            newPoints.push({ ...latest.points[nodeIndex] });

            const nextPath = {
                ...latest,
                points: newPoints,
                closed: false
            };

            onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
            selectedPathRef.current = nextPath;
            setSelectedNodes(new Set([0, newPoints.length - 1]));
            onCommitHistory(); // Assuming onUpdatePath handles history if not batched
            return;
        }

        // Case 2: Open Path -> Split into Two
        if (nodeIndex === 0 || nodeIndex === latest.points.length - 1) {
            alert("Cannot cut at start or end of an open path.");
            return;
        }

        const points1 = latest.points.slice(0, nodeIndex + 1);
        const points2 = latest.points.slice(nodeIndex);

        // Update first path (keep ID)
        const path1 = { ...latest, points: points1 };

        // Create second path (new ID)
        const path2 = {
            ...latest,
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            points: points2
        };

        // Execute updates
        // Since we modify one and add one, let's do update then add.
        // Ideally batched.
        onUpdatePath(currentLayerIndex, selectedPathId, path1);

        // Small delay to ensure state doesn't clobber? 
        // No, React batching should handle it if synchronous.
        // But onAddPath might rely on prev state?
        if (onAddPath) {
            onAddPath(currentLayerIndex, path2);
        } else {
            console.error("onAddPath not provided to NodeEditor");
        }

        setSelectedNodes(new Set());
    };

    const handleSimplify = (tolerance = 2) => {
        if (!selectedPath || selectedPath.points.length < 3) return;

        // Ramer-Douglas-Peucker algorithm
        const simplifyPoints = (points, tolerance) => {
            if (points.length < 3) return points;
            let maxDistance = 0, maxIndex = 0;
            const start = points[0], end = points[points.length - 1];

            const perpendicularDistance = (point, lineStart, lineEnd) => {
                const dx = lineEnd.x - lineStart.x, dy = lineEnd.y - lineStart.y;
                const mag = Math.sqrt(dx * dx + dy * dy);
                if (mag === 0) return Math.sqrt((point.x - lineStart.x) ** 2 + (point.y - lineStart.y) ** 2);
                const u = ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (mag * mag);
                const closest = { x: lineStart.x + u * dx, y: lineStart.y + u * dy };
                return Math.sqrt((point.x - closest.x) ** 2 + (point.y - closest.y) ** 2);
            };

            for (let i = 1; i < points.length - 1; i++) {
                const d = perpendicularDistance(points[i], start, end);
                if (d > maxDistance) { maxDistance = d; maxIndex = i; }
            }
            if (maxDistance > tolerance) {
                const left = simplifyPoints(points.slice(0, maxIndex + 1), tolerance);
                const right = simplifyPoints(points.slice(maxIndex), tolerance);
                return [...left.slice(0, -1), ...right];
            }
            return [start, end];
        };

        const simplified = simplifyPoints(selectedPath.points, tolerance);
        const nextPath = { ...selectedPath, points: simplified };
        onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
        selectedPathRef.current = nextPath;
        setSelectedNodes(new Set());
        onCommitHistory();
    };

    // Helper: Distance to segment
    const distanceToLineSegmentDetail = (px, py, x1, y1, x2, y2) => {
        const dx = x2 - x1, dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return { distance: Math.sqrt((px - x1) ** 2 + (py - y1) ** 2), t: 0 };
        let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        const cx = x1 + t * dx, cy = y1 + t * dy;
        return { distance: Math.sqrt((px - cx) ** 2 + (py - cy) ** 2), t };
    };

    // --- Interaction Handlers ---

    const handleDoubleClick = (e) => {
        if (!isActive) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;
        const x = (canvasX - viewTransform.x) / viewTransform.zoom;
        const y = (canvasY - viewTransform.y) / viewTransform.zoom;

        const latestPath = selectedPathRef.current;
        if (!latestPath) return;

        // 1. Hit Test Segment (Split)
        const segR = (SEGMENT_HIT_RADIUS + 4) / viewTransform.zoom;
        let bestSeg = -1, bestT = 0, bestDist = Infinity;

        const isClosed = latestPath.closed;
        const count = isClosed ? latestPath.points.length : latestPath.points.length - 1;

        for (let i = 0; i < count; i++) {
            const p1 = latestPath.points[i];
            const p2 = latestPath.points[(i + 1) % latestPath.points.length];
            const { distance, t } = distanceToLineSegmentDetail(x, y, p1.x, p1.y, p2.x, p2.y);
            if (distance < segR && distance < bestDist) {
                bestDist = distance; bestSeg = i; bestT = t;
            }
        }

        if (bestSeg !== -1) {
            // Insert new point on segment
            const p1 = latestPath.points[bestSeg];
            const p2 = latestPath.points[(bestSeg + 1) % latestPath.points.length];
            const newPt = {
                x: p1.x + (p2.x - p1.x) * bestT,
                y: p1.y + (p2.y - p1.y) * bestT,
                pressure: (p1.pressure + (p2.pressure || 0.5)) / 2
            };

            // Check for duplicates
            if (Math.abs(newPt.x - p1.x) < 0.1 && Math.abs(newPt.y - p1.y) < 0.1) return;
            if (Math.abs(newPt.x - p2.x) < 0.1 && Math.abs(newPt.y - p2.y) < 0.1) return;

            const newPoints = [...latestPath.points.slice(0, bestSeg + 1), newPt, ...latestPath.points.slice(bestSeg + 1)];
            const nextPath = { ...latestPath, points: newPoints };

            onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
            selectedPathRef.current = nextPath;
            setSelectedNodes(new Set([bestSeg + 1]));
            onCommitHistory();
            return;
        }

        // 2. Append/Publish (Universal for open/closed)
        // If we didn't hit a segment, add node at cursor
        const newPt = { x, y, pressure: 0.5 };
        let newPoints = [...latestPath.points];
        let newIndex = -1;

        if (!isClosed) {
            // Append to nearest end of open path
            const startNode = latestPath.points[0];
            const endNode = latestPath.points[latestPath.points.length - 1];
            const distStart = Math.sqrt((x - startNode.x) ** 2 + (y - startNode.y) ** 2);
            const distEnd = Math.sqrt((x - endNode.x) ** 2 + (y - endNode.y) ** 2);

            if (distEnd <= distStart) {
                newPoints.push(newPt);
                newIndex = newPoints.length - 1;
            } else {
                newPoints.unshift(newPt);
                newIndex = 0;
            }
        } else {
            // Insert into closed path at nearest segment
            // (Even though hit test failed radius, we find the closest segment mathematically)
            let bestDistSq = Infinity;
            let insertIdx = -1;
            for (let i = 0; i < latestPath.points.length; i++) {
                const p1 = latestPath.points[i];
                const p2 = latestPath.points[(i + 1) % latestPath.points.length];
                const { distance } = distanceToLineSegmentDetail(x, y, p1.x, p1.y, p2.x, p2.y);
                if (distance < bestDistSq) {
                    bestDistSq = distance;
                    insertIdx = i + 1;
                }
            }
            newPoints.splice(insertIdx, 0, newPt);
            newIndex = insertIdx;
        }

        const nextPath = { ...latestPath, points: newPoints };
        onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
        selectedPathRef.current = nextPath;
        setSelectedNodes(new Set([newIndex]));
        onCommitHistory();
    };

    const handlePointerDown = (e) => {
        if (!isActive) return;
        // Only primary button (Left Click) triggers node/selection actions
        if (e.button !== 0) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;
        const x = (canvasX - viewTransform.x) / viewTransform.zoom;
        const y = (canvasY - viewTransform.y) / viewTransform.zoom;

        const latestPath = selectedPathRef.current;
        if (!latestPath) return;

        // 1. Hit Test Node
        let nodeIndex = -1;
        const hitR = NODE_HIT_RADIUS / viewTransform.zoom;

        for (let i = latestPath.points.length - 1; i >= 0; i--) {
            const p = latestPath.points[i];
            const dist = Math.sqrt((x - p.x) ** 2 + (y - p.y) ** 2);
            if (dist < hitR) {
                nodeIndex = i;
                break;
            }
        }

        if (nodeIndex >= 0) {
            // ALT Click -> Delete
            if (e.altKey) {
                if (latestPath.points.length <= 1) return;
                const newPoints = latestPath.points.filter((_, i) => i !== nodeIndex);
                const nextPath = { ...latestPath, points: newPoints };
                onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
                selectedPathRef.current = nextPath;
                setSelectedNodes(new Set());
                onCommitHistory();
                return;
            }

            // Selection Logic
            let newSelection = new Set(selectedNodes);
            if (e.shiftKey) {
                if (newSelection.has(nodeIndex)) newSelection.delete(nodeIndex);
                else newSelection.add(nodeIndex);
                setSelectedNodes(newSelection);
            } else {
                if (!newSelection.has(nodeIndex)) {
                    newSelection = new Set([nodeIndex]);
                    setSelectedNodes(newSelection);
                }
            }

            activeDragIndicesRef.current = newSelection;

            // Start Node Drag (Moves only when held)
            dragStateRef.current = {
                isDragging: true,
                hasMoved: false,
                isMoving: false, // NEW: track if we actually started moving
                mode: 'node',
                startX: x,
                startY: y,
                initialPoints: [...latestPath.points],
                marqueeStart: { x: 0, y: 0 }
            };
            setDraggingNode(nodeIndex);

            try { e.target.setPointerCapture(e.pointerId); } catch { }
            return;
        }

        // 2. Hit Test Segment (Prevent Deselect)
        const segR = (SEGMENT_HIT_RADIUS + 10) / viewTransform.zoom;
        const isClosed = latestPath.closed;
        const count = isClosed ? latestPath.points.length : latestPath.points.length - 1;

        for (let i = 0; i < count; i++) {
            const p1 = latestPath.points[i];
            const p2 = latestPath.points[(i + 1) % latestPath.points.length];
            const { distance } = distanceToLineSegmentDetail(x, y, p1.x, p1.y, p2.x, p2.y);
            if (distance < segR) return; // Allow double click to fire
        }

        // 3. Start Marquee / Deselect
        dragStateRef.current = {
            isDragging: true,
            mode: 'marquee',
            startX: x,
            startY: y,
            initialPoints: null,
            marqueeStart: { x: canvasX, y: canvasY }
        };
        setIsSelecting(true);
        setSelectionBox({ x: canvasX, y: canvasY, width: 0, height: 0 });

        try { e.target.setPointerCapture(e.pointerId); } catch { }
    };

    const handlePointerMove = (e) => {
        if (!isActive) return;

        const state = dragStateRef.current;
        const latestPath = selectedPathRef.current;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;
        const x = (canvasX - viewTransform.x) / viewTransform.zoom;
        const y = (canvasY - viewTransform.y) / viewTransform.zoom;

        // Hover Logic (Cursor feedback)
        if (!state.isDragging && latestPath) {
            let found = null;
            const hitR = NODE_HIT_RADIUS / viewTransform.zoom;
            for (let i = latestPath.points.length - 1; i >= 0; i--) {
                const p = latestPath.points[i];
                if (Math.sqrt((x - p.x) ** 2 + (y - p.y) ** 2) < hitR) {
                    found = i; break;
                }
            }
            if (hoveredNode !== found) setHoveredNode(found);
        }

        if (!state.isDragging) return;
        // Safety: if we are dragging but the left button is NOT pressed, clean up
        // This ensures "hold to move" is strictly enforced
        if (e.buttons === 0) {
            handlePointerUp(e);
            return;
        }

        // Node Dragging
        if (state.mode === 'node' && state.initialPoints) {
            const dx = x - state.startX;
            const dy = y - state.startY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Move threshold: 5 pixels to differentiate click (selection) from move (drag)
            if (!state.isMoving) {
                if (dist < 5) return;
                state.isMoving = true;
                state.hasMoved = true;
            }

            // Snapping Logic (Only if dragging single node)
            let snapPos = { dx: 0, dy: 0 };
            let foundSnap = null;

            if (activeDragIndicesRef.current.size === 1) {
                const dragIdx = Array.from(activeDragIndicesRef.current)[0];
                const screenThreshold = 15 / viewTransform.zoom;

                // Check end-to-start or start-to-end for closing
                const isStart = dragIdx === 0;
                const isEnd = dragIdx === state.initialPoints.length - 1;

                if (isStart || isEnd) {
                    const targetIdx = isStart ? state.initialPoints.length - 1 : 0;
                    const targetPt = state.initialPoints[targetIdx];

                    // Allow snapping to the OTHER end to close loop
                    // But we calculate distance based on CURRENT dragged position (not initial)
                    const curX = state.initialPoints[dragIdx].x + dx;
                    const curY = state.initialPoints[dragIdx].y + dy;

                    const dist = Math.sqrt((curX - targetPt.x) ** 2 + (curY - targetPt.y) ** 2);
                    if (dist < screenThreshold) {
                        // Snap!
                        snapPos.dx = targetPt.x - state.initialPoints[dragIdx].x - dx;
                        snapPos.dy = targetPt.y - state.initialPoints[dragIdx].y - dy;
                        foundSnap = targetIdx;
                    }
                }
            }
            if (snapTarget !== foundSnap) setSnapTarget(foundSnap);

            // Apply delta to all dragged nodes (including snap offset)
            const finalDx = dx + snapPos.dx;
            const finalDy = dy + snapPos.dy;

            const newPoints = state.initialPoints.map((p, i) => {
                if (activeDragIndicesRef.current.has(i)) {
                    return { ...p, x: p.x + finalDx, y: p.y + finalDy };
                }
                return p;
            });

            // Transient update (visuals only, don't commit to history yet)
            const nextPath = { ...latestPath, points: newPoints };
            onUpdatePath(currentLayerIndex, selectedPathId, nextPath, true);
            selectedPathRef.current = nextPath; // Optimistic ref update
        }

        // Marquee Dragging
        else if (state.mode === 'marquee') {
            const start = state.marqueeStart;
            const w = canvasX - start.x;
            const h = canvasY - start.y;
            setSelectionBox({
                x: w < 0 ? canvasX : start.x,
                y: h < 0 ? canvasY : start.y,
                width: Math.abs(w),
                height: Math.abs(h)
            });
        }
    };

    const handlePointerUp = (e) => {
        const state = dragStateRef.current;
        const latestPath = selectedPathRef.current;

        if (!state.isDragging) return;

        if (state.mode === 'node') {
            setDraggingNode(null);

            // Handle Snap Closing
            if (typeof snapTarget === 'number' && latestPath) {
                // If we snapped Start-to-End or End-to-Start
                latestPath.closed = true;
                // Optionally merge points? For now, we just close it.
                // If we want to truly merge, we could remove one point, but 'closed=true' is safer/reversible.
            }
            setSnapTarget(null);

            // Commit the final position ONLY if we actually moved
            if (latestPath && state.isMoving) {
                // Ensure non-transient update
                onUpdatePath(currentLayerIndex, selectedPathId, latestPath, false);
                onCommitHistory();
            }
        }
        else if (state.mode === 'marquee') {
            const start = state.marqueeStart;
            const canvasX = e.clientX - canvasRef.current.getBoundingClientRect().left;
            const canvasY = e.clientY - canvasRef.current.getBoundingClientRect().top;

            const w = canvasX - start.x;
            const h = canvasY - start.y;
            const dist = Math.sqrt(w * w + h * h);

            // If drag was very small, treat as a CLICK
            if (dist < SELECT_THRESHOLD) {
                if (!e.shiftKey) {
                    // Clicked empty space -> Deselect Nodes
                    // Note: We keep the path selected to allow DoubleClick appending to work correctly.
                    // Users can deselect the path via the "DONE" button or ESC key.
                    setSelectedNodes(new Set());
                }
            } else {
                // Apply Marquee Selection
                const finalBox = {
                    x: w < 0 ? canvasX : start.x,
                    y: h < 0 ? canvasY : start.y,
                    width: Math.abs(w),
                    height: Math.abs(h)
                };

                // Convert box to world coords
                const bx = (finalBox.x - viewTransform.x) / viewTransform.zoom;
                const by = (finalBox.y - viewTransform.y) / viewTransform.zoom;
                const bw = finalBox.width / viewTransform.zoom;
                const bh = finalBox.height / viewTransform.zoom;

                const newSel = e.shiftKey ? new Set(selectedNodes) : new Set();

                if (latestPath) {
                    latestPath.points.forEach((p, i) => {
                        if (p.x >= bx && p.x <= bx + bw && p.y >= by && p.y <= by + bh) {
                            newSel.add(i);
                        }
                    });
                }
                setSelectedNodes(newSel);
            }

            setIsSelecting(false);
            setSelectionBox(null);
        }

        // Reset Drag State
        dragStateRef.current = {
            isDragging: false,
            mode: null,
            startX: 0,
            startY: 0,
            initialPoints: null,
            marqueeStart: { x: 0, y: 0 }
        };
        try { e.target.releasePointerCapture(e.pointerId); } catch { }
    };

    // Handle selecting a path initially (when nothing is selected)
    const handleSelectPath = (e) => {
        if (!isActive) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - viewTransform.x) / viewTransform.zoom;
        const y = (e.clientY - rect.top - viewTransform.y) / viewTransform.zoom;

        if (!currentFrame || !currentFrame.layers) return;
        const layer = currentFrame.layers[currentLayerIndex];
        if (!layer || !layer.paths) return;

        // Simple Hit Test for Paths (Points only for now, can improve to segments)
        const hitRadius = 15 / viewTransform.zoom;
        for (let i = layer.paths.length - 1; i >= 0; i--) {
            const path = layer.paths[i];
            if (!path || !path.points) continue;

            for (const point of path.points) {
                const dx = x - point.x;
                const dy = y - point.y;
                if (Math.sqrt(dx * dx + dy * dy) < hitRadius) {
                    onSelectPath(path.id);
                    return;
                }
            }
        }
        // Clicked nothing -> Deselect path
        onSelectPath(null);
    };

    // Keyboard Shortcuts
    useEffect(() => {
        if (!isActive || !selectedPath) return;

        const handleKeyDown = (e) => {
            const shift = e.shiftKey;

            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedNodes.size > 0) {
                    e.preventDefault();
                    handleDeleteNodes();
                }
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                setSelectedNodes(new Set());
                if (selectedNodes.size === 0) onSelectPath(null);
                return;
            }
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedNodes.size > 0) {
                e.preventDefault();
                const step = shift ? 10 : 1;
                let dx = 0, dy = 0;
                if (e.key === 'ArrowLeft') dx = -step;
                if (e.key === 'ArrowRight') dx = step;
                if (e.key === 'ArrowUp') dy = -step;
                if (e.key === 'ArrowDown') dy = step;

                const zDx = dx / viewTransform.zoom;
                const zDy = dy / viewTransform.zoom;

                const latest = selectedPathRef.current || selectedPath;
                if (!latest) return;

                const newPoints = latest.points.map((p, i) => {
                    if (selectedNodes.has(i)) return { ...p, x: p.x + zDx, y: p.y + zDy };
                    return p;
                });
                const nextPath = { ...latest, points: newPoints };
                onUpdatePath(currentLayerIndex, selectedPathId, nextPath);
                selectedPathRef.current = nextPath;
                onCommitHistory();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, selectedPath, selectedNodes, viewTransform]);

    // Canvas Resize Observer
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !isActive) return;
        const dpr = window.devicePixelRatio || 1;
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, [isActive]);

    // Render Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !isActive) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Render Selection Box
        if (selectionBox) {
            ctx.save();
            ctx.fillStyle = 'rgba(80, 120, 255, 0.1)';
            ctx.strokeStyle = '#5078ff';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.fillRect(selectionBox.x, selectionBox.y, selectionBox.width, selectionBox.height);
            ctx.strokeRect(selectionBox.x, selectionBox.y, selectionBox.width, selectionBox.height);
            ctx.restore();
        }

        if (!selectedPath || !selectedPath.points) return;

        ctx.save();
        ctx.translate(viewTransform.x, viewTransform.y);
        ctx.scale(viewTransform.zoom, viewTransform.zoom);

        // Path
        ctx.strokeStyle = 'rgba(80, 120, 255, 0.5)';
        ctx.lineWidth = 2 / viewTransform.zoom;
        ctx.beginPath();
        selectedPath.points.forEach((point, i) => {
            if (i === 0 || point.isGap) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();

        // Nodes
        selectedPath.points.forEach((point, index) => {
            const isSelected = selectedNodes.has(index);
            const isHovered = hoveredNode === index;
            const radius = (isSelected || isHovered) ? (NODE_RADIUS + 2) : NODE_RADIUS;

            ctx.beginPath();
            ctx.arc(point.x, point.y, radius / viewTransform.zoom, 0, Math.PI * 2);
            ctx.fillStyle = isSelected ? '#5078ff' : '#ffffff';
            ctx.strokeStyle = isSelected || isHovered ? '#ffffff' : '#5078ff';
            if (isHovered && !isSelected) {
                ctx.strokeStyle = '#5078ff';
                ctx.fillStyle = '#ffffff';
                ctx.lineWidth = 3 / viewTransform.zoom;
            } else {
                ctx.lineWidth = 2 / viewTransform.zoom;
            }
            ctx.fill();
            ctx.stroke();
            ctx.stroke();
        });

        // Snap Highlight
        if (typeof snapTarget === 'number' && selectedPath.points[snapTarget]) {
            const p = selectedPath.points[snapTarget];
            ctx.beginPath();
            ctx.arc(p.x, p.y, (NODE_RADIUS + 6) / viewTransform.zoom, 0, Math.PI * 2);
            ctx.strokeStyle = '#ff00ff'; // Magenta for snap
            ctx.lineWidth = 2 / viewTransform.zoom;
            ctx.stroke();
        }

        ctx.restore();
    }, [selectedPath, selectedNodes, viewTransform, isActive, selectionBox, hoveredNode, snapTarget]);


    if (!isActive) return null;

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: isActive ? 'auto' : 'none' }}>
            <canvas
                ref={canvasRef}
                onPointerDown={selectedPath ? handlePointerDown : handleSelectPath}
                onDoubleClick={handleDoubleClick}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onContextMenu={(e) => e.preventDefault()}
                style={{
                    position: 'absolute',
                    top: 0, left: 0, width: '100%', height: '100%',
                    cursor: draggingNode !== null ? 'grabbing' : (hoveredNode !== null ? 'grab' : (isSelecting ? 'crosshair' : 'default')),
                    touchAction: 'none'
                }}
            />

            {selectedPath && (
                <>
                    <div
                        className="glass-panel"
                        onPointerDown={e => e.stopPropagation()}
                        onDoubleClick={e => e.stopPropagation()}
                        style={{
                            position: 'absolute',
                            top: '20px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            zIndex: 100,
                            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        <div className="tooltip-container">
                            <button className="btn btn-icon" onClick={handleExtrudeNode} disabled={selectedNodes.size !== 1} title="Extrude Selected Node">
                                <Plus size={18} />
                            </button>
                        </div>
                        <button className="btn btn-icon" onClick={handleSubdivide} title="Subdivide All (Add Nodes Between All Points)">
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Plus size={12} style={{ position: 'absolute', top: -4, left: -4, opacity: 0.5 }} />
                                <Plus size={18} />
                            </div>
                        </button>
                        <div style={{ height: '24px', width: '1px', backgroundColor: 'var(--border-color)' }} />
                        <button className="btn btn-icon" onClick={handleDeleteNodes} disabled={selectedNodes.size === 0} title="Delete Selected Nodes">
                            <Trash2 size={18} />
                        </button>
                        <button className="btn btn-icon" onClick={handleCutNode} disabled={selectedNodes.size !== 1} title="Cut Path at Node (Scissors)">
                            <Scissors size={18} />
                        </button>
                        <button className="btn btn-icon" onClick={() => handleSimplify(1.5)} title="Simplify (Reduce Nodes)">
                            <Sparkles size={18} />
                        </button>
                        <button
                            className="btn btn-icon"
                            onClick={() => {
                                const index = Array.from(selectedNodes)[0];
                                const point = selectedPath.points[index];
                                if (point && onSetCustomPivot) onSetCustomPivot({ x: point.x, y: point.y });
                            }}
                            disabled={selectedNodes.size !== 1}
                            title="Set as Rotation Origin"
                            style={{ color: '#ff5050' }}
                        >
                            <RotateCw size={18} />
                        </button>
                        <div style={{ height: '24px', width: '1px', backgroundColor: 'var(--border-color)' }} />
                        <button className="btn btn-icon" style={{ padding: '0 10px', fontSize: '14px', fontWeight: 600 }} onClick={() => { onSelectPath(null); setSelectedNodes(new Set()); if (onFinish) onFinish(); }} title="Finish Editing">
                            DONE
                        </button>
                    </div>

                    <div
                        className="glass-panel"
                        style={{
                            position: 'absolute',
                            top: '80px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            padding: '6px 16px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            zIndex: 25,
                            pointerEvents: 'none',
                            fontSize: '11px',
                            opacity: 0.8
                        }}
                    >
                        <Move size={14} style={{ color: 'var(--accent-primary)' }} />
                        <span>
                            {selectedNodes.size > 0
                                ? `${selectedNodes.size} selected`
                                : 'Double-click line to add node'}
                        </span>
                        <div style={{ height: '12px', width: '1px', backgroundColor: 'var(--border-color)' }} />
                        <span>
                            {selectedPath?.points?.length || 0} nodes
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}
