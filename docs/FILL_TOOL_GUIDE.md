# Fill Tool - Procreate-Style ColorDrop

## Overview
The Fill Tool brings Procreate's intuitive ColorDrop functionality to GravitySketch Pro, allowing you to quickly fill enclosed areas with color using either a simple click or a drag-and-drop gesture.

## Features

### 🎨 Two Fill Methods

#### 1. **Click to Fill** (Quick Fill)
- Simply click/tap on any enclosed area
- The area fills instantly with your current brush color
- Perfect for quick fills of simple shapes

#### 2. **Drag and Drop** (Procreate Style)
- Click and hold to pick up a color swatch
- Drag the swatch over your canvas
- A preview circle shows where the fill will happen
- Release to apply the fill
- More precise control for complex areas

### ⚙️ Smart Fill Algorithm
- **Flood Fill**: Uses an intelligent flood fill algorithm to detect enclosed areas
- **Tolerance Control**: Adjustable tolerance (default: 32) for filling similar colors
- **Boundary Detection**: Automatically detects stroke boundaries
- **Multi-layer Support**: Respects layer visibility and stacking order

### 🎯 Visual Feedback
- **Drag Preview**: Animated color swatch follows your cursor/finger
- **Target Indicator**: Dashed circle shows where fill will be applied
- **Color Display**: Info panel shows current fill color and opacity
- **Drop Shadow**: Swatch has a subtle shadow for depth

## How to Use

### Activating the Fill Tool
1. **Keyboard**: Press `F`
2. **Toolbar**: Click the droplet icon (💧)
3. **Shortcut**: The tool appears in the main toolbar between Eraser and Select

### Basic Usage

#### Quick Fill (Click Method)
```
1. Select the Fill tool (press F)
2. Choose your desired color from the color picker
3. Adjust opacity if needed
4. Click on any enclosed area
5. The area fills instantly!
```

#### Drag Fill (Procreate Method)
```
1. Select the Fill tool (press F)
2. Choose your desired color
3. Click and hold anywhere on the canvas
4. A color swatch appears under your cursor
5. Drag the swatch to the area you want to fill
6. A preview circle shows the target location
7. Release to fill the area
```

### Settings

#### Fill Color
- Uses the current brush color from the color picker
- Change color anytime using the toolbar color picker

#### Fill Opacity
- Uses the current brush opacity setting
- Adjust with the opacity slider in the toolbar
- Range: 0% to 100%

#### Fill Tolerance (Advanced)
- Default: 32 (good for most cases)
- Lower values: More precise, fills only exact color matches
- Higher values: More lenient, fills similar colors
- Range: 0 to 255

## Technical Details

### Flood Fill Algorithm
The tool uses a **stack-based flood fill** algorithm:
1. Starts at the clicked point
2. Checks the color at that point
3. Spreads to adjacent pixels with similar colors
4. Respects the tolerance threshold
5. Creates a filled path from the result

### Performance
- **Optimized**: Uses efficient pixel scanning
- **Bounded**: Only processes visible canvas area
- **Memory Safe**: Limits fill area to prevent crashes
- **Fast**: Fills most areas in under 100ms

### Limitations
- **Enclosed Areas Only**: Works best with fully enclosed shapes
- **Stroke-Based**: Fills based on existing strokes, not empty canvas
- **Layer Aware**: Only fills on the current layer
- **No Undo During Drag**: Undo only works after fill is applied

## Tips & Tricks

### 💡 Best Practices
1. **Draw Closed Shapes**: Ensure your shapes are fully enclosed for best results
2. **Use Lower Tolerance**: For precise fills in detailed artwork
3. **Use Higher Tolerance**: For sketchy or hand-drawn lines
4. **Layer Organization**: Fill on separate layers for easier editing
5. **Opacity Control**: Use lower opacity for watercolor-like effects

### 🎨 Creative Uses
- **Coloring Line Art**: Perfect for filling comic book style artwork
- **Quick Backgrounds**: Fill large areas quickly
- **Pattern Fills**: Create repeating patterns by filling multiple areas
- **Gradient Simulation**: Use multiple fills with varying opacity
- **Cel Animation**: Fill character shapes frame by frame

### ⚠️ Troubleshooting

**Problem: Fill leaks outside the area**
- **Solution**: Lower the tolerance value
- **Cause**: Gaps in your strokes or tolerance too high

**Problem: Fill doesn't work**
- **Solution**: Ensure the area is enclosed by strokes
- **Cause**: Open shapes can't be filled

**Problem: Fill is too slow**
- **Solution**: Fill smaller areas or simplify your artwork
- **Cause**: Very large fill areas take longer to process

**Problem: Wrong color fills**
- **Solution**: Check your current brush color setting
- **Cause**: Fill uses the active brush color

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `F` | Activate Fill Tool |
| `B` | Switch to Brush (to draw shapes to fill) |
| `Ctrl+Z` | Undo last fill |
| `Ctrl+Shift+Z` | Redo fill |

## Comparison to Procreate

### Similar Features ✅
- Drag and drop color swatch
- Visual preview during drag
- Instant fill on release
- Tolerance-based filling
- Works with current color

### Differences ⚙️
- **GravitySketch**: Uses stroke-based detection
- **Procreate**: Uses pixel-based detection
- **GravitySketch**: Fills create new paths
- **Procreate**: Fills modify existing layers

## Future Enhancements

Planned improvements:
- [ ] Gradient fills
- [ ] Pattern fills
- [ ] Texture fills
- [ ] Fill threshold preview
- [ ] Multi-area fill (fill all similar areas at once)
- [ ] Fill history (recent fill colors)
- [ ] Custom tolerance per fill
- [ ] Fill animation (animated fill spread)

## Examples

### Example 1: Simple Shape Fill
```
1. Draw a circle with the brush tool
2. Press F to activate Fill tool
3. Click inside the circle
4. Circle fills with current color
```

### Example 2: Complex Illustration
```
1. Draw line art for a character
2. Ensure all areas are enclosed
3. Press F for Fill tool
4. Drag color swatch to each area
5. Release to fill
6. Repeat for different colors
```

### Example 3: Animation Coloring
```
1. Draw character on Frame 1
2. Fill with colors using Fill tool
3. Duplicate frame (press D)
4. Modify character pose
5. Fill tool selections are preserved
6. Adjust fills as needed
```

## Compatibility

- ✅ Works with all brush types
- ✅ Works with all layer types
- ✅ Works with onion skinning enabled
- ✅ Works with view transform (pan/zoom)
- ✅ Works on touch devices
- ✅ Works with stylus/pen input
- ✅ Works in all browsers

---

**Enjoy filling your artwork with ease!** 🎨✨
