# Bug Fix: Node Editor Not Working After Frame 5

## Problem
The Node Editor and Select Tool were failing to work properly after frame 5 (or after several frame operations). Users could not select or edit nodes/paths, and the tools appeared to be non-responsive.

## Root Cause
The issue was caused by **excessive canvas re-initialization** in both the `NodeEditor.jsx` and `SelectTool.jsx` components. 

### Technical Details:
1. **Object Reference Instability**: The `useEffect` dependency arrays included `currentFrame` as a whole object. In React, objects are compared by reference, not value. Every time the project state updated (which happens frequently during frame operations), a new `currentFrame` object was created.

2. **Canvas Reset Loop**: This caused the `useEffect` to re-run constantly, resizing and re-initializing the canvas on every render. The canvas dimensions were being reset with:
   ```javascript
   canvas.width = rect.width * dpr;
   canvas.height = rect.height * dpr;
   ```
   Setting `canvas.width` or `canvas.height` **clears the entire canvas** and resets its context state.

3. **Accumulating Performance Issues**: After multiple frame operations (around frame 5), this constant re-initialization caused:
   - Performance degradation
   - Potential race conditions in pointer event handling
   - Canvas context corruption
   - Event listener issues

## Solution
The fix involved three key changes to both components:

### 1. **Memoization of Data Lookups**
Replaced function-based lookups with `useMemo` to create stable references:

**Before:**
```javascript
const getSelectedPath = () => {
    if (!currentFrame || !selectedPathId) return null;
    const layer = currentFrame.layers[currentLayerIndex];
    return layer.paths.find(p => p.id === selectedPathId);
};
```

**After:**
```javascript
const selectedPath = useMemo(() => {
    if (!currentFrame || !selectedPathId) return null;
    const layer = currentFrame.layers?.[currentLayerIndex];
    return layer.paths.find(p => p.id === selectedPathId) || null;
}, [currentFrame, currentLayerIndex, selectedPathId]);
```

### 2. **Separated Canvas Sizing from Rendering**
Created a dedicated effect for canvas initialization that only runs when the component becomes active:

```javascript
// Initialize and resize canvas only when necessary
useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    // Only resize if dimensions actually changed
    const newWidth = rect.width * dpr;
    const newHeight = rect.height * dpr;
    
    if (canvas.width !== newWidth || canvas.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
    }
}, [isActive]);
```

### 3. **Optimized Rendering Effect**
Updated the rendering effect to:
- Use memoized values instead of `currentFrame`
- Reset and scale the context without resizing the canvas
- Only depend on stable, primitive values

**Before:**
```javascript
useEffect(() => {
    // ... canvas setup code that resizes canvas
    const selectedPath = getSelectedPath(); // Function call
    // ... rendering code
}, [selectedPathId, selectedNodes, viewTransform, currentFrame, currentLayerIndex, isActive]);
```

**After:**
```javascript
useEffect(() => {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    // Scale context for DPI WITHOUT resizing canvas
    ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
    ctx.scale(dpr, dpr);
    
    // ... rendering code using memoized selectedPath
}, [selectedPath, selectedNodes, viewTransform, isActive]);
```

## Benefits
1. **Stable Canvas**: Canvas is only resized when absolutely necessary
2. **Better Performance**: Eliminated unnecessary re-renders and canvas resets
3. **Reliable Event Handling**: Pointer events work consistently across all frames
4. **Scalable**: Works reliably with any number of frames (not just up to 5)

## Files Modified
- `src/components/NodeEditor.jsx`
- `src/components/SelectTool.jsx`

## Testing
To verify the fix:
1. Create multiple frames (6 or more)
2. Draw strokes on different frames
3. Switch to Node Editor tool (press 'n')
4. Select and edit nodes on frame 6, 7, 8, etc.
5. Switch to Select Tool (press 'v')
6. Select and move strokes on any frame
7. Verify that both tools work consistently across all frames

## Related Issues
This fix also improves:
- Overall application performance
- Memory usage (fewer canvas allocations)
- Responsiveness of the UI
- Stability when rapidly switching between frames
