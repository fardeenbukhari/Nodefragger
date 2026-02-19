# Canvas Viewport & Zoom Controls

## Overview
The application now features a defined canvas workspace area with comprehensive zoom and pan controls, providing a professional drawing experience similar to industry-standard tools.

## Features

### 1. **Defined Canvas Area**
- **Canvas Size**: 1920 × 1080 pixels (Full HD)
- **Visual Boundaries**: Blue outlined border with corner markers
- **Background**: Semi-transparent dark background within canvas area
- **Grid System**: Optional 50px grid for alignment assistance

### 2. **Mouse Wheel Zoom**
- **Zoom In/Out**: Scroll mouse wheel up/down
- **Cursor-Centered**: Zoom focuses on mouse cursor position
- **Zoom Range**: 10% to 1000% (0.1x to 10x)
- **Smooth Scaling**: Gradual zoom with precise control

### 3. **Pan Controls**
- **Middle Mouse Button**: Click and drag to pan
- **Shift + Left Click**: Alternative pan method
- **Visual Feedback**: Cursor changes to "grabbing" during pan
- **Unlimited Movement**: Navigate freely around canvas area

### 4. **Zoom Control Panel**
Located on the right side of the screen:
- **Zoom In Button** (⊕): Increase zoom level
- **Zoom Out Button** (⊖): Decrease zoom level
- **Fit to Screen** (⛶): Auto-fit canvas to viewport
- **Toggle Grid** (✥): Show/hide alignment grid

### 5. **Zoom Indicator**
Centered at bottom of screen:
- **Current Zoom**: Displays percentage (e.g., "100%")
- **Canvas Dimensions**: Shows canvas size (1920 × 1080px)

## Usage Guide

### Zooming
1. **Mouse Wheel**: Most intuitive - scroll to zoom in/out
2. **Zoom Buttons**: Click + or - buttons on right panel
3. **Keyboard Shortcuts** (planned): `Ctrl +` / `Ctrl -`

### Panning
1. **Middle Mouse**: Hold middle button and drag
2. **Shift + Drag**: Hold Shift, click left button, and drag
3. **Visual Cue**: Move icon appears during panning

### Resetting View
- Click the **Fit to Screen** button (⛶) to:
  - Reset zoom to fit canvas in viewport
  - Center canvas in view
  - Optimal for starting new work

### Grid Toggle
- Click the **Grid** button (✥) to:
  - Show/hide alignment grid
  - Grid spacing: 50 pixels
  - Useful for precise alignment

## Technical Details

### Canvas Workspace
```javascript
canvasWidth: 1920   // Full HD width
canvasHeight: 1080  // Full HD height
```

### Zoom Limits
```javascript
MIN_ZOOM: 0.1  // 10% - far view
MAX_ZOOM: 10   // 1000% - close-up detail
```

### Grid System
- **Grid Size**: 50px squares
- **Color**: Subtle white (5% opacity)
- **Dynamic**: Only visible lines rendered based on viewport
- **Performance**: Optimized for smooth zooming

## Integration with Tools

All drawing tools work seamlessly with zoom and pan:
- **Brush/Pencil**: Draw at any zoom level
- **Eraser**: Precise erasing when zoomed in
- **Node Editor**: Edit nodes with zoom precision
- **Select Tool**: Select and transform at any scale

## Performance Optimizations

1. **Dynamic Grid Rendering**: Only visible grid lines are drawn
2. **Transform Caching**: View transform state managed efficiently
3. **Event Throttling**: Smooth zoom without lag
4. **Canvas Layering**: Separate layers for grid, content, and tools

## Keyboard Shortcuts (Planned)

| Action | Shortcut |
|--------|----------|
| Zoom In | `Ctrl +` or `+` |
| Zoom Out | `Ctrl -` or `-` |
| Fit to Screen | `Ctrl 0` |
| Toggle Grid | `G` |
| Pan Mode | Hold `Space` |
| Reset Zoom | `Ctrl Alt 0` |

## Visual Indicators

### Canvas Boundary
- **Border**: Blue outline (rgba(80, 120, 255, 0.5))
- **Thickness**: 2px (scales with zoom)
- **Corner Markers**: L-shaped markers at each corner

### Grid
- **Color**: White at 5% opacity
- **Line Weight**: 1px (scales with zoom)
- **Pattern**: Uniform 50px squares

### Zoom Level
- **Display**: Bottom center panel
- **Format**: Percentage with canvas dimensions
- **Color**: Accent blue for zoom value

## Tips & Best Practices

1. **Starting Work**: Use "Fit to Screen" to see entire canvas
2. **Detail Work**: Zoom in (200-400%) for precise editing
3. **Overview**: Zoom out (50-75%) to see composition
4. **Navigation**: Use middle mouse for quick panning
5. **Alignment**: Enable grid for structured layouts
6. **Frame Scaling**: Zoom near timeline frames to scale them precisely

## Troubleshooting

### Zoom feels too fast/slow
- Adjust scroll sensitivity in browser settings
- Use zoom buttons for controlled increments

### Lost canvas position
- Click "Fit to Screen" button to reset view
- Canvas will center and fit in viewport

### Grid not visible
- Check if grid is enabled (button should be highlighted)
- Zoom level might make grid too dense/sparse

### Pan not working
- Ensure middle mouse button is functional
- Try Shift + Left Click alternative
- Check if another tool is capturing input

## Future Enhancements

- [ ] Customizable canvas dimensions
- [ ] Multiple canvas presets (HD, 4K, Square, etc.)
- [ ] Keyboard shortcut customization
- [ ] Zoom history (previous zoom levels)
- [ ] Mini-map navigator
- [ ] Ruler guides
- [ ] Snap-to-grid functionality
- [ ] Custom grid spacing
- [ ] Multiple grid styles (dots, lines, isometric)

## Related Files

- `src/components/CanvasViewport.jsx` - Main viewport component
- `src/App.jsx` - Integration and state management
- `src/components/Canvas.jsx` - Drawing canvas
- `src/components/NodeEditor.jsx` - Node editing with zoom
- `src/components/SelectTool.jsx` - Selection with zoom

---

**Version**: 1.0  
**Last Updated**: 2026-01-25  
**Feature Status**: ✅ Implemented
