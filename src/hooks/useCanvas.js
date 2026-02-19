import { useEffect, useRef } from 'react';

/**
 * Custom hook for handling canvas drawing with pointer events
 * Supports pen, touch, and mouse input
 */
export function useCanvas(onDraw, onDrawStart, onDrawEnd, isDisabled = false) {
    const canvasRef = useRef(null);
    const isDrawingRef = useRef(false);
    const currentStrokeRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || isDisabled) return;

        const getPointerPosition = (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Safety check for invalid coordinates (NaN or undefined)
            if (typeof x !== 'number' || isNaN(x) || typeof y !== 'number' || isNaN(y)) {
                return null;
            }

            return {
                x,
                y,
                pressure: e.pressure || 0.5
            };
        };

        const handlePointerDown = (e) => {
            // Only allow left click (button 0) for drawing
            // This also supports touch and pen contacts which are usually button 0
            if (e.button !== 0) return;

            e.preventDefault();
            // Capture pointer to track movement outside canvas
            e.target.setPointerCapture(e.pointerId);

            isDrawingRef.current = true;
            currentStrokeRef.current = [];

            const point = getPointerPosition(e);
            if (point) {
                currentStrokeRef.current.push(point);
                if (onDrawStart) {
                    onDrawStart(point);
                }
            }
        };

        const handlePointerMove = (e) => {
            if (!isDrawingRef.current) return;

            // Safety check: ensure left button is actually held down
            // 1 = Left Mouse / Touch Contact / Pen Contact
            if (e.buttons !== 1) {
                isDrawingRef.current = false;
                if (onDrawEnd) onDrawEnd(currentStrokeRef.current);
                currentStrokeRef.current = [];
                return;
            }

            e.preventDefault();

            const point = getPointerPosition(e);
            if (point) {
                currentStrokeRef.current.push(point);
                if (onDraw) {
                    onDraw(currentStrokeRef.current);
                }
            }
        };

        const handlePointerUp = (e) => {
            if (!isDrawingRef.current) return;
            e.preventDefault();

            // Release pointer capture
            if (e.target.hasPointerCapture(e.pointerId)) {
                e.target.releasePointerCapture(e.pointerId);
            }

            isDrawingRef.current = false;

            if (onDrawEnd) {
                onDrawEnd(currentStrokeRef.current);
            }

            currentStrokeRef.current = [];
        };

        canvas.addEventListener('pointerdown', handlePointerDown);
        canvas.addEventListener('pointermove', handlePointerMove);
        canvas.addEventListener('pointerup', handlePointerUp);
        canvas.addEventListener('pointercancel', handlePointerUp);

        return () => {
            canvas.removeEventListener('pointerdown', handlePointerDown);
            canvas.removeEventListener('pointermove', handlePointerMove);
            canvas.removeEventListener('pointerup', handlePointerUp);
            canvas.removeEventListener('pointercancel', handlePointerUp);
        };
    }, [onDraw, onDrawStart, onDrawEnd]);

    return canvasRef;
}

/**
 * Custom hook for gesture controls (pan, zoom, pinch)
 */
export function useGestures(elementRef, options = {}) {
    const {
        onPan,
        onZoom,
        onDoubleTap,
        enablePan = true,
        enableZoom = true,
        enableDoubleTap = true
    } = options;

    const touchesRef = useRef([]);
    const lastTapRef = useRef(0);
    const initialDistanceRef = useRef(0);
    const isPanningRef = useRef(false);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const getTouchDistance = (touches) => {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.sqrt(dx * dx + dy * dy);
        };

        const getTouchCenter = (touches) => {
            return {
                x: (touches[0].clientX + touches[1].clientX) / 2,
                y: (touches[0].clientY + touches[1].clientY) / 2
            };
        };

        const handleTouchStart = (e) => {
            touchesRef.current = Array.from(e.touches);

            if (e.touches.length === 2 && enableZoom) {
                initialDistanceRef.current = getTouchDistance(touchesRef.current);
            } else if (e.touches.length === 2 && enablePan) {
                isPanningRef.current = true;
            }

            // Double tap detection
            if (enableDoubleTap && e.touches.length === 1) {
                const now = Date.now();
                if (now - lastTapRef.current < 300) {
                    if (onDoubleTap) {
                        onDoubleTap();
                    }
                }
                lastTapRef.current = now;
            }
        };

        const handleTouchMove = (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();

                const currentTouches = Array.from(e.touches);

                // Pinch zoom
                if (enableZoom && initialDistanceRef.current > 0) {
                    const currentDistance = getTouchDistance(currentTouches);
                    const scale = currentDistance / initialDistanceRef.current;
                    const center = getTouchCenter(currentTouches);

                    if (onZoom) {
                        onZoom(scale, center);
                    }

                    initialDistanceRef.current = currentDistance;
                }

                // Two-finger pan
                if (enablePan && isPanningRef.current) {
                    const prevCenter = getTouchCenter(touchesRef.current);
                    const currentCenter = getTouchCenter(currentTouches);

                    const dx = currentCenter.x - prevCenter.x;
                    const dy = currentCenter.y - prevCenter.y;

                    if (onPan) {
                        onPan(dx, dy);
                    }
                }

                touchesRef.current = currentTouches;
            }
        };

        const handleTouchEnd = (e) => {
            if (e.touches.length < 2) {
                initialDistanceRef.current = 0;
                isPanningRef.current = false;
            }
            touchesRef.current = Array.from(e.touches);
        };

        element.addEventListener('touchstart', handleTouchStart, { passive: false });
        element.addEventListener('touchmove', handleTouchMove, { passive: false });
        element.addEventListener('touchend', handleTouchEnd);

        return () => {
            element.removeEventListener('touchstart', handleTouchStart);
            element.removeEventListener('touchmove', handleTouchMove);
            element.removeEventListener('touchend', handleTouchEnd);
        };
    }, [elementRef, onPan, onZoom, onDoubleTap, enablePan, enableZoom, enableDoubleTap]);
}

/**
 * Custom hook for undo/redo functionality
 */
export function useHistory(initialState, maxHistory = 50) {
    const historyRef = useRef([initialState]);
    const indexRef = useRef(0);

    const push = (state) => {
        // Remove any states after current index
        historyRef.current = historyRef.current.slice(0, indexRef.current + 1);

        // Add new state
        historyRef.current.push(state);

        // Limit history size
        if (historyRef.current.length > maxHistory) {
            historyRef.current.shift();
        } else {
            indexRef.current++;
        }
    };

    const undo = () => {
        if (indexRef.current > 0) {
            indexRef.current--;
            return historyRef.current[indexRef.current];
        }
        return null;
    };

    const redo = () => {
        if (indexRef.current < historyRef.current.length - 1) {
            indexRef.current++;
            return historyRef.current[indexRef.current];
        }
        return null;
    };

    const canUndo = () => indexRef.current > 0;
    const canRedo = () => indexRef.current < historyRef.current.length - 1;

    const clear = (newState) => {
        historyRef.current = [newState || initialState];
        indexRef.current = 0;
    };

    return {
        push,
        undo,
        redo,
        canUndo,
        canRedo,
        clear
    };
}

/**
 * Custom hook for keyboard shortcuts
 */
export function useKeyboardShortcuts(shortcuts) {
    const shortcutsRef = useRef(shortcuts);
    useEffect(() => {
        shortcutsRef.current = shortcuts;
    }, [shortcuts]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ignore if typing in an input
            const target = e.target;
            const isInput = ['input', 'textarea'].includes(target.tagName.toLowerCase()) ||
                target.isContentEditable ||
                target.closest('.ql-container'); // Support for rich text editors if any

            if (isInput) return;

            const key = e.key.toLowerCase();
            const ctrl = e.ctrlKey || e.metaKey;
            const shift = e.shiftKey;
            const alt = e.altKey;

            for (const [combo, handler] of Object.entries(shortcutsRef.current)) {
                const parts = combo.toLowerCase().split('+');
                const requiredCtrl = parts.includes('ctrl') || parts.includes('cmd');
                const requiredShift = parts.includes('shift');
                const requiredAlt = parts.includes('alt');
                let requiredKey = parts[parts.length - 1];

                // Normalize 'space' to actual space character or common variants
                if (requiredKey === 'space') {
                    if (key !== ' ' && key !== 'spacebar') continue;
                } else if (key !== requiredKey) {
                    continue;
                }

                if (
                    ctrl === requiredCtrl &&
                    shift === requiredShift &&
                    alt === requiredAlt
                ) {
                    e.preventDefault();
                    handler(e);
                    break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []); // Bind once and use Ref
}

/**
 * Custom hook for debounced value
 */
export function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = React.useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}
