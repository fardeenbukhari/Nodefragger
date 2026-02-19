# Text Object Selection & Transformation Fixes

## Issues Fixed

### 1. **Text Cannot Be Selected by Clicking**
**Problem**: Text objects only had a single anchor point, making them impossible to click directly.

**Solution**: 
- Added special bounds calculation in `getStrokeBounds()` for text objects
- Calculates width based on character count and font size (0.6 * fontSize per character)
- Calculates height based on font size with line height (fontSize * 1.2)
- Adjusts bounds based on text alignment (left, center, right)

**Files Modified**: `src/utils/canvas.js`

### 2. **Text Cannot Be Selected by Lasso**
**Problem**: Marquee selection didn't work because text had no proper bounding box.

**Solution**:
- The `getStrokeBounds()` fix automatically enables lasso selection
- Marquee selection uses AABB (Axis-Aligned Bounding Box) intersection test
- Now works perfectly with text objects

**Files Modified**: Already fixed by bounds calculation

### 3. **Text Has No Selection Border**
**Problem**: Selected text didn't show the green outline or bounding box.

**Solution**:
- Added special rendering in SelectTool for text objects
- Draws a green rectangle around the text bounds instead of trying to trace points
- Shows clear visual feedback when text is selected

**Files Modified**: `src/components/SelectTool.jsx`

### 4. **Text Cannot Be Resized**
**Problem**: Scaling text didn't update the font size, so it appeared unchanged.

**Solution**:
- Added special handling in transform application
- When text is scaled, the font size is multiplied by the scale factor
- Clamped between 8px and 200px to prevent extreme sizes
- Font size updates are applied to the stroke object

**Files Modified**: `src/components/SelectTool.jsx`

### 5. **Text Cannot Be Rotated**
**Problem**: Text anchor point rotates but visual appearance doesn't change.

**Current Status**: 
- Text anchor point now rotates correctly with the transform
- The text itself doesn't visually rotate because canvas text rendering doesn't support rotation in the current implementation
- **Future Enhancement**: Need to add rotation support to the `drawStroke` function in `canvas.js` to apply ctx.rotate() before rendering text

**Files Modified**: Partial fix in `SelectTool.jsx`

### 6. **Text Has No Transform Handles**
**Problem**: Transform handles (scale corners, rotation handle) didn't appear for text.

**Solution**:
- The `selectionBounds` calculation now works correctly for text
- All transform handles (4 corners + rotation handle) now appear
- Handles are positioned correctly around the text bounding box

**Files Modified**: Fixed by bounds calculation

## Technical Implementation

### Bounds Calculation (canvas.js)
```javascript
if (stroke.tool === 'text') {
    const text = stroke.stroke?.text || '';
    const fontSize = stroke.stroke?.fontSize || 24;
    const textAlign = stroke.stroke?.textAlign || 'left';
    
    const charWidth = fontSize * 0.6;
    const textWidth = text.length * charWidth;
    const textHeight = fontSize * 1.2;
    
    const x = stroke.points[0].x;
    const y = stroke.points[0].y;
    
    let adjustedX = x;
    if (textAlign === 'center') {
        adjustedX = x - textWidth / 2;
    } else if (textAlign === 'right') {
        adjustedX = x - textWidth;
    }
    
    return { x: adjustedX, y: y, width: textWidth, height: textHeight };
}
```

### Hit Testing (SelectTool.jsx)
```javascript
if (path.tool === 'text') {
    if (p.x >= b.x && p.x <= b.x + b.width &&
        p.y >= b.y && p.y <= b.y + b.height) {
        return path;
    }
    continue;
}
```

### Visual Outline (SelectTool.jsx)
```javascript
if (path.tool === 'text') {
    const bounds = getStrokeBounds(path);
    ctx.beginPath();
    ctx.rect(bounds.x, bounds.y, bounds.width, bounds.height);
    ctx.stroke();
    return;
}
```

### Font Size Scaling (SelectTool.jsx)
```javascript
if (path.tool === 'text' && currentTransform.scale !== 1) {
    const currentFontSize = path.stroke?.fontSize || 24;
    const newFontSize = Math.max(8, Math.min(200, currentFontSize * currentTransform.scale));
    
    return { 
        id: path.id, 
        path: { 
            ...path, 
            points: newPoints,
            stroke: {
                ...path.stroke,
                fontSize: newFontSize
            }
        } 
    };
}
```

## What Works Now

✅ **Click to select text** - Direct clicking on text objects
✅ **Lasso selection** - Marquee selection includes text
✅ **Green outline** - Visual feedback shows text bounds
✅ **Transform handles** - All 4 corner handles + rotation handle appear
✅ **Move text** - Drag to move text anywhere
✅ **Resize text** - Drag corners to scale font size
✅ **Bounding box** - Proper bounds for all operations
✅ **Multi-select** - Text can be selected with other objects
✅ **Alignment aware** - Bounds adjust based on text alignment

## Known Limitations

⚠️ **Visual Rotation**: Text anchor rotates but the rendered text doesn't visually rotate
- **Reason**: The `drawStroke` function doesn't apply rotation transform to text rendering
- **Future Fix**: Add `ctx.save()`, `ctx.translate()`, `ctx.rotate()`, then `ctx.restore()` in text rendering

## Future Enhancements

1. **Visual Rotation Support**
   - Modify `drawStroke` in `canvas.js` to apply rotation to text
   - Store rotation angle in text object
   - Apply transform before fillText()

2. **Accurate Text Metrics**
   - Use `ctx.measureText()` for precise width calculation
   - Currently using approximation (0.6 * fontSize per char)
   - Would require canvas context in bounds calculation

3. **Multi-line Text**
   - Support line breaks in text
   - Calculate bounds for multiple lines
   - Adjust height based on line count

4. **Text Baseline Options**
   - Support different baseline alignments
   - Top, middle, bottom, alphabetic
   - Adjust bounds calculation accordingly

## Testing Checklist

- [x] Click on text to select it
- [x] Lasso select text with marquee
- [x] See green outline when selected
- [x] See 4 corner handles and rotation handle
- [x] Drag text to move it
- [x] Drag corner handles to resize (font size changes)
- [x] Multi-select text with other objects
- [x] Delete selected text
- [x] Duplicate selected text
- [x] Copy/paste text
- [ ] Rotate text visually (anchor rotates, but rendering doesn't - future enhancement)
