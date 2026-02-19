# Rectangle Drawing Tool

## Overview
Added a rectangle shape drawing tool to complement the existing circle tool, allowing users to easily create perfect rectangular shapes with drag-and-draw interaction.

## Implementation Details

### Changes Made

#### 1. **ToolsPanel.jsx**
- Added `Square` icon import from lucide-react
- Added rectangle tool to the tools array with:
  - ID: `'rectangle'`
  - Icon: `Square`
  - Label: `'Rectangle Shape'`

#### 2. **Canvas.jsx**

**State Management:**
- Reuses existing `shapeStart` and `shapePreview` state (shared with circle tool)

**Rectangle Preview Rendering:**
- Added rectangle preview section in overlay rendering (section 2b)
- Renders live preview as user drags
- Applies brush settings (color, width, opacity, glow)
- Shows start point indicator (blue dot)

**Rectangle Generation Logic:**
- In `handleShapeMove()`: Creates 5 points forming a closed rectangle
  - Point 1: Start corner (top-left)
  - Point 2: Top-right corner
  - Point 3: Bottom-right corner
  - Point 4: Bottom-left corner
  - Point 5: Back to start (closes the shape)

**Event Handlers:**
- Modified `handleShapeStart()` to accept both 'circle' and 'rectangle' tools
- Modified `handleShapeMove()` with conditional logic:
  - Circle: Generates circular points using trigonometry
  - Rectangle: Generates 4-corner rectangular points
- Modified `handleShapeEnd()` to handle both shape types

**Integration:**
- Added 'rectangle' to `isCustomTool` check
- Updated `onPointerDown()`, `onPointerMove()`, and `onPointerUp()` to include rectangle tool

## User Experience

### How to Use
1. **Select Tool**: Click the rectangle (square) icon in the tools panel
2. **Start Drawing**: Click and hold where you want one corner of the rectangle
3. **Drag**: Move the mouse to define the opposite corner
4. **Release**: Let go to create the rectangle

### Visual Feedback
- **Blue dot** marks the starting corner
- **Live preview** shows the rectangle as you drag
- **Respects brush settings**: color, size, opacity, and glow effects
- **Smooth rendering** with anti-aliasing

## Technical Details

### Rectangle Point Generation
```javascript
const points = [
    { x: startX, y: startY, pressure: 0.5 },      // Top-left
    { x: endX, y: startY, pressure: 0.5 },        // Top-right
    { x: endX, y: endY, pressure: 0.5 },          // Bottom-right
    { x: startX, y: endY, pressure: 0.5 },        // Bottom-left
    { x: startX, y: startY, pressure: 0.5 }       // Close path
];
```

### Features
- ✅ **Drag-to-draw interaction** - Click and drag from one corner to the opposite
- ✅ **Live preview** - See the rectangle as you draw
- ✅ **Brush settings support** - Color, size, opacity, glow all work
- ✅ **Node editable** - Can be edited with the Node Editor tool after creation
- ✅ **Closed path** - Automatically creates a closed shape
- ✅ **Zoom aware** - Works correctly at any zoom level

### Position in Tools Panel
The rectangle tool is positioned between the circle tool and the node editor tool, grouping shape tools together logically.

## Future Enhancements (Optional)
- Square mode (hold Shift to constrain to square)
- Rounded corners option
- Rotation while drawing
- Center-out drawing mode (Alt key)
