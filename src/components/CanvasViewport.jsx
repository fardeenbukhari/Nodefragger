import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Grid, Move, X } from 'lucide-react';

/**
 * CanvasViewport Component
 * Manages canvas area, zoom, and pan controls
 * Provides a defined workspace with grid and boundaries
 */
const CanvasViewport = forwardRef(({
    viewTransform,
    onViewTransformChange,
    canvasWidth = 1920,
    canvasHeight = 1080,
    canvasColor = '#ffffff',
    showGrid: propShowGrid,
    onToggleGrid,
    isCameraLocked = false,
    children
}, ref) => {
    const containerRef = useRef(null);
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [internalShowGrid, setInternalShowGrid] = useState(true);

    const showGrid = propShowGrid !== undefined ? propShowGrid : internalShowGrid;
    const handleToggleGrid = onToggleGrid || (() => setInternalShowGrid(!internalShowGrid));

    useImperativeHandle(ref, () => ({
        resetView: () => handleResetView(),
        getDimensions: () => {
            if (containerRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                return { width, height };
            }
            return { width: 0, height: 0 };
        }
    }));

    const [isSpacePressed, setIsSpacePressed] = useState(false);

    // Track Space key for panning
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code === 'Space' && !e.repeat && !e.target.matches('input, textarea')) {
                setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e) => {
            if (e.code === 'Space') {
                setIsSpacePressed(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);


    // Zoom limits
    const MIN_ZOOM = 0.1;
    const MAX_ZOOM = 10;

    // Handle mouse wheel zoom
    const handleWheel = (e) => {
        e.preventDefault();

        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();

        // Get mouse position relative to container
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Calculate zoom delta
        const delta = -e.deltaY * 0.001;
        const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, viewTransform.zoom * (1 + delta)));

        // Calculate new pan to zoom towards mouse cursor
        const zoomRatio = newZoom / viewTransform.zoom;
        const newX = mouseX - (mouseX - viewTransform.x) * zoomRatio;
        const newY = mouseY - (mouseY - viewTransform.y) * zoomRatio;

        let finalX = newX;
        let finalY = newY;

        if (isCameraLocked) {
            finalX = Math.max(rect.width * 0.1, Math.min(rect.width * 0.9, newX + (canvasWidth * newZoom) / 2)) - (canvasWidth * newZoom) / 2;
            finalY = Math.max(rect.height * 0.1, Math.min(rect.height * 0.9, newY + (canvasHeight * newZoom) / 2)) - (canvasHeight * newZoom) / 2;
        }

        onViewTransformChange({
            x: finalX,
            y: finalY,
            zoom: newZoom
        });
    };

    // Zoom controls
    const handleZoomIn = () => {
        const newZoom = Math.min(MAX_ZOOM, viewTransform.zoom * 1.2);
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const zoomRatio = newZoom / viewTransform.zoom;
        const newX = centerX - (centerX - viewTransform.x) * zoomRatio;
        const newY = centerY - (centerY - viewTransform.y) * zoomRatio;

        let finalX = newX;
        let finalY = newY;

        if (isCameraLocked) {
            finalX = Math.max(rect.width * 0.1, Math.min(rect.width * 0.9, newX + (canvasWidth * newZoom) / 2)) - (canvasWidth * newZoom) / 2;
            finalY = Math.max(rect.height * 0.1, Math.min(rect.height * 0.9, newY + (canvasHeight * newZoom) / 2)) - (canvasHeight * newZoom) / 2;
        }

        onViewTransformChange({
            x: finalX,
            y: finalY,
            zoom: newZoom
        });
    };

    const handleZoomOut = () => {
        const newZoom = Math.max(MIN_ZOOM, viewTransform.zoom / 1.2);
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const zoomRatio = newZoom / viewTransform.zoom;
        const newX = centerX - (centerX - viewTransform.x) * zoomRatio;
        const newY = centerY - (centerY - viewTransform.y) * zoomRatio;

        let finalX = newX;
        let finalY = newY;

        if (isCameraLocked) {
            finalX = Math.max(rect.width * 0.1, Math.min(rect.width * 0.9, newX + (canvasWidth * newZoom) / 2)) - (canvasWidth * newZoom) / 2;
            finalY = Math.max(rect.height * 0.1, Math.min(rect.height * 0.9, newY + (canvasHeight * newZoom) / 2)) - (canvasHeight * newZoom) / 2;
        }

        onViewTransformChange({
            x: finalX,
            y: finalY,
            zoom: newZoom
        });
    };

    const handleResetView = () => {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();

        // Safety check if rect is invalid
        if (rect.width === 0 || rect.height === 0) return;

        // Calculate zoom to fit canvas in viewport with padding
        // Calculate zoom to fit canvas in viewport with padding
        const padding = 40; // Add some breathing room
        const availableWidth = rect.width - padding;
        const availableHeight = rect.height - padding;

        const zoomX = availableWidth / canvasWidth;
        const zoomY = availableHeight / canvasHeight;

        // Auto-fit to the smaller dimension to ensure full visibility
        let fitZoom = Math.min(zoomX, zoomY);

        // Clamp between min and max zoom
        fitZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fitZoom));

        // If fitZoom is very close to 0.5 or 0.25 (common steps), maybe snap? 
        // No, true "fit" is better. But we can floor/round to 2 decimals for cleaner numbers if desired.
        // Let's keep it precise for exact fitting.

        // Center the canvas
        const x = (rect.width - canvasWidth * fitZoom) / 2;
        const y = (rect.height - canvasHeight * fitZoom) / 2;

        onViewTransformChange({
            x: Number.isFinite(x) ? x : 0,
            y: Number.isFinite(y) ? y : 0,
            zoom: Number.isFinite(fitZoom) ? fitZoom : 1
        });
    };

    // Reset view on mount, resize, OR dimension change
    useEffect(() => {
        handleResetView();
        window.addEventListener('resize', handleResetView);
        return () => window.removeEventListener('resize', handleResetView);
    }, [canvasWidth, canvasHeight]);

    // Add event listeners for wheel zoom and pan
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Wheel zoom
        container.addEventListener('wheel', handleWheel, { passive: false });

        // Global pan listeners (works from anywhere)
        const handleGlobalPointerDown = (e) => {
            // Intercept Middle Mouse (button 1) or Space+Left Click
            if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
                e.preventDefault();
                e.stopPropagation();
                setIsPanning(true);
                setPanStart({ x: e.clientX, y: e.clientY });
            }
            // Normal left clicks pass through for drawing
        };

        const handleGlobalPointerMove = (e) => {
            if (!isPanning) return;

            const dx = e.clientX - panStart.x;
            const dy = e.clientY - panStart.y;

            // Invert movement if locked
            const moveX = isCameraLocked ? -dx : dx;
            const moveY = isCameraLocked ? -dy : dy;

            let newX = viewTransform.x + moveX;
            let newY = viewTransform.y + moveY;

            if (isCameraLocked) {
                const container = containerRef.current;
                if (container) {
                    const rect = container.getBoundingClientRect();
                    newX = Math.max(rect.width * 0.1, Math.min(rect.width * 0.9, newX + (canvasWidth * viewTransform.zoom) / 2)) - (canvasWidth * viewTransform.zoom) / 2;
                    newY = Math.max(rect.height * 0.1, Math.min(rect.height * 0.9, newY + (canvasHeight * viewTransform.zoom) / 2)) - (canvasHeight * viewTransform.zoom) / 2;
                }
            }

            onViewTransformChange({
                ...viewTransform,
                x: newX,
                y: newY
            });

            setPanStart({ x: e.clientX, y: e.clientY });
        };

        const handleGlobalPointerUp = () => {
            setIsPanning(false);
        };

        window.addEventListener('pointerdown', handleGlobalPointerDown);
        window.addEventListener('pointermove', handleGlobalPointerMove);
        window.addEventListener('pointerup', handleGlobalPointerUp);
        window.addEventListener('pointercancel', handleGlobalPointerUp);

        return () => {
            container.removeEventListener('wheel', handleWheel);
            window.removeEventListener('pointerdown', handleGlobalPointerDown);
            window.removeEventListener('pointermove', handleGlobalPointerMove);
            window.removeEventListener('pointerup', handleGlobalPointerUp);
            window.removeEventListener('pointercancel', handleGlobalPointerUp);
        };
    }, [viewTransform, isPanning, panStart, isSpacePressed, isCameraLocked, canvasWidth, canvasHeight]);

    // Draw grid and canvas boundary
    const canvasRef = useRef(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;

        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const safeX = Number.isFinite(viewTransform.x) ? viewTransform.x : 0;
        const safeY = Number.isFinite(viewTransform.y) ? viewTransform.y : 0;
        const safeZoom = (Number.isFinite(viewTransform.zoom) && viewTransform.zoom > 0) ? viewTransform.zoom : 1;

        ctx.save();
        ctx.translate(safeX, safeY);
        ctx.scale(safeZoom, safeZoom);

        // 1. Draw canvas background FIRST (use prop color)
        ctx.fillStyle = canvasColor;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // 2. Draw canvas boundary (Double Border)
        // Inner border (Canvas Edge)
        ctx.strokeStyle = '#18181b'; // Zinc-900
        ctx.lineWidth = 2 / viewTransform.zoom; // 2 screen pixels
        ctx.strokeRect(0, 0, canvasWidth, canvasHeight);

        // Outer border (Screen-relative Frame)
        // Keeps a constant gap of 10 screen pixels regardless of zoom
        const screenGap = 10;
        const gap = screenGap / viewTransform.zoom;

        const secondaryColor = 'rgba(24, 24, 27, 0.2)'; // Zinc-900 with opacity
        ctx.strokeStyle = secondaryColor;
        ctx.lineWidth = 2 / viewTransform.zoom; // 2 screen pixels
        ctx.strokeRect(
            -gap,
            -gap,
            canvasWidth + (gap * 2),
            canvasHeight + (gap * 2)
        );

        // 3. Draw grid if enabled (on top of background)
        if (showGrid) {
            const gridSize = 50;
            const startX = Math.floor(-viewTransform.x / viewTransform.zoom / gridSize) * gridSize;
            const startY = Math.floor(-viewTransform.y / viewTransform.zoom / gridSize) * gridSize;
            const endX = startX + (rect.width / viewTransform.zoom) + gridSize;
            const endY = startY + (rect.height / viewTransform.zoom) + gridSize;

            // Use a dark grid color that is visible on white/light backgrounds
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.lineWidth = 1 / viewTransform.zoom;

            // Vertical lines
            for (let x = startX; x < endX; x += gridSize) {
                // Only draw grid inside canvas area
                if (x >= 0 && x <= canvasWidth) {
                    ctx.beginPath();
                    ctx.moveTo(x, Math.max(0, startY));
                    ctx.lineTo(x, Math.min(canvasHeight, endY));
                    ctx.stroke();
                }
            }

            // Horizontal lines
            for (let y = startY; y < endY; y += gridSize) {
                // Only draw grid inside canvas area
                if (y >= 0 && y <= canvasHeight) {
                    ctx.beginPath();
                    ctx.moveTo(Math.max(0, startX), y);
                    ctx.lineTo(Math.min(canvasWidth, endX), y);
                    ctx.stroke();
                }
            }
        }

        // 4. Draw corner markers (on top)
        const markerSize = 20 / viewTransform.zoom;
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2 / viewTransform.zoom;

        // Top-left
        ctx.beginPath();
        ctx.moveTo(0, markerSize);
        ctx.lineTo(0, 0);
        ctx.lineTo(markerSize, 0);
        ctx.stroke();

        // Top-right
        ctx.beginPath();
        ctx.moveTo(canvasWidth - markerSize, 0);
        ctx.lineTo(canvasWidth, 0);
        ctx.lineTo(canvasWidth, markerSize);
        ctx.stroke();

        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(0, canvasHeight - markerSize);
        ctx.lineTo(0, canvasHeight);
        ctx.lineTo(markerSize, canvasHeight);
        ctx.stroke();

        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(canvasWidth - markerSize, canvasHeight);
        ctx.lineTo(canvasWidth, canvasHeight);
        ctx.lineTo(canvasWidth, canvasHeight - markerSize);
        ctx.stroke();

        // 5. Draw Frame Mask (Passepartout) if locked
        if (isCameraLocked) {
            ctx.restore(); // Exit canvas space back to screen space for mask

            ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'; // Dark viewfinder mask

            const cx = safeX;
            const cy = safeY;
            const cw = canvasWidth * safeZoom;
            const ch = canvasHeight * safeZoom;

            // Top
            ctx.fillRect(0, 0, rect.width, cy);
            // Bottom
            ctx.fillRect(0, cy + ch, rect.width, rect.height - (cy + ch));
            // Left
            ctx.fillRect(0, cy, cx, ch);
            // Right
            ctx.fillRect(cx + cw, cy, rect.width - (cx + cw), ch);

            // Frame Highlight (RED for Lock)
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx, cy, cw, ch);
        } else {
            ctx.restore();
        }
    }, [viewTransform, showGrid, canvasWidth, canvasHeight, canvasColor, isCameraLocked]);

    return (
        <div
            ref={containerRef}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                cursor: isPanning ? 'grabbing' : 'default'
            }}
        >
            {/* Grid and boundary canvas */}
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none'
                }}
            />

            {/* Children (Canvas, tools, etc.) */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex', // Ensure flex children expand
                flexDirection: 'column',
                pointerEvents: 'none', // Allow events to pass through wrapper
                zIndex: 10, // Ensure strictly above grid
                touchAction: 'none'
            }}>
                {children}
            </div>

            {/* Zoom controls */}
            <div
                className="glass-panel"
                style={{
                    position: 'absolute',
                    bottom: '160px',
                    right: '20px',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    zIndex: 25
                }}
            >
                <button
                    className="btn btn-icon"
                    onClick={handleZoomIn}
                    title="Zoom In (Scroll Up)"
                    style={{ width: '36px', height: '36px' }}
                >
                    <ZoomIn size={18} />
                </button>

                <button
                    className="btn btn-icon"
                    onClick={handleZoomOut}
                    title="Zoom Out (Scroll Down)"
                    style={{ width: '36px', height: '36px' }}
                >
                    <ZoomOut size={18} />
                </button>

                <div style={{
                    height: '1px',
                    width: '100%',
                    backgroundColor: 'var(--border-color)'
                }} />

                <button
                    className="btn btn-icon"
                    onClick={handleResetView}
                    title="Fit to Screen"
                    style={{ width: '36px', height: '36px' }}
                >
                    <Maximize2 size={18} />
                </button>

                <button
                    className="btn btn-icon"
                    onClick={handleToggleGrid}
                    title="Toggle Grid"
                    style={{
                        width: '36px',
                        height: '36px',
                        opacity: showGrid ? 1 : 0.5
                    }}
                >
                    <Grid size={18} />
                </button>
            </div>

            {/* Zoom indicator */}
            <div
                className="glass-panel"
                style={{
                    position: 'absolute',
                    bottom: '160px',
                    right: '80px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    zIndex: 25,
                    minWidth: '120px',
                    textAlign: 'center'
                }}
            >
                <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                    {Math.round(viewTransform.zoom * 100)}%
                </div>
                <div style={{ fontSize: '10px', marginTop: '2px' }}>
                    {canvasWidth} × {canvasHeight}px
                </div>
            </div>

            {/* Pan hint */}
            {isPanning && (
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        pointerEvents: 'none',
                        color: 'var(--accent-primary)',
                        fontSize: '14px',
                        fontWeight: 600,
                        textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                        zIndex: 30
                    }}
                >
                    <Move size={24} style={{ filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5))' }} />
                </div>
            )}


        </div>
    );
});

export default CanvasViewport;
