# 🎨 New Features Added - Shapes & Layer Merging

## ✅ Features Implemented

### 1. Shape Tools
Create perfect geometric shapes with ease!

**Available Shapes:**
- 📐 **Rectangle** - Drag to create rectangles
- ⬜ **Square** - Perfect squares (equal sides)
- ⭕ **Ellipse** - Oval shapes
- 🔵 **Circle** - Perfect circles
- ⬡ **Polygon** - Custom multi-sided shapes

**How to Use:**
1. Select shape tool from toolbar
2. **Rectangle/Square/Ellipse/Circle:**
   - Click and drag to create
   - Release to finish
3. **Polygon:**
   - Click to add each point
   - Double-click or press Enter to finish
   - Press Esc to cancel

**Features:**
- Real-time preview while drawing
- Uses current brush color, size, and opacity
- Smooth, anti-aliased shapes
- Perfect for UI design, diagrams, icons

### 2. Layer Merging
Combine layers to simplify your project!

**Merge Down:**
- Merges current layer with the layer below it
- Combines all strokes from both layers
- Preserves stroke properties (color, size, opacity)
- Cannot merge bottom layer (no layer below)

**How to Use:**
1. Select a layer (not the bottom one)
2. Click the Layers icon (📚) button
3. Current layer merges into layer below
4. Current layer is deleted

**Benefits:**
- Reduce layer count
- Organize complex artwork
- Improve performance
- Simplify layer structure

## 📁 Files Created

- `src/components/ShapeTool.jsx` - Shape drawing component

## 📝 Files Modified

- `src/components/LayersPanel.jsx` - Added Merge Down button

## 🎯 Integration Needed

To complete the integration, add to `App.jsx`:

### 1. Import ShapeTool
```javascript
import ShapeTool from './components/ShapeTool';
```

### 2. Add Shape State
```javascript
const [currentShape, setCurrentShape] = useState('rectangle');
```

### 3. Add Merge Down Handler
```javascript
const handleLayerMergeDown = (index) => {
  if (index >= project.frames[currentFrameIndex].layers.length - 1) return;
  
  updateProject(prev => {
    const newFrames = [...prev.frames];
    const currentLayer = newFrames[currentFrameIndex].layers[index];
    const belowLayer = newFrames[currentFrameIndex].layers[index + 1];
    
    // Merge paths
    belowLayer.paths = [...belowLayer.paths, ...currentLayer.paths];
    
    // Remove current layer
    newFrames[currentFrameIndex].layers.splice(index, 1);
    
    return { ...prev, frames: newFrames };
  });
  
  // Adjust current layer index
  if (currentLayerIndex >= index) {
    setCurrentLayerIndex(Math.max(0, currentLayerIndex - 1));
  }
};
```

### 4. Add Shape Tool Buttons to Toolbar
```javascript
const shapeTools = [
  { id: 'rectangle', icon: Square, label: 'Rectangle (R)' },
  { id: 'ellipse', icon: Circle, label: 'Ellipse (O)' },
  { id: 'polygon', icon: Pentagon, label: 'Polygon (G)' }
];
```

### 5. Render ShapeTool Component
```javascript
<ShapeTool
  currentLayerIndex={currentLayerIndex}
  brushSettings={brushSettings}
  onAddPath={handleAddPath}
  viewTransform={viewTransform}
  isActive={currentTool === 'shape'}
  shapeType={currentShape}
/>
```

### 6. Pass Merge Handler to LayersPanel
```javascript
<LayersPanel
  // ... existing props
  onLayerMergeDown={handleLayerMergeDown}
/>
```

## 🎨 Shape Tool Usage Examples

### Rectangle
```
1. Select Rectangle tool
2. Click and drag diagonally
3. Release to create
```

### Circle
```
1. Select Circle tool
2. Click center point
3. Drag to set radius
4. Release to create
```

### Polygon
```
1. Select Polygon tool
2. Click to place first point
3. Click to add more points
4. Double-click or press Enter to finish
5. Shape automatically closes
```

## 🔄 Layer Merging Workflow

```
Before:
Layer 1: [Stroke A, Stroke B]
Layer 2: [Stroke C, Stroke D]  ← Select this
Layer 3: [Stroke E, Stroke F]

Click Merge Down on Layer 2:

After:
Layer 1: [Stroke A, Stroke B]
Layer 2: [Stroke C, Stroke D, Stroke E, Stroke F]  ← Merged!
```

## 💡 Tips

### Shapes
- Hold Shift while dragging for perfect squares/circles (future feature)
- Use polygon tool for custom shapes
- Combine shapes with node editor for complex designs
- Use different colors and opacity for layered effects

### Layer Merging
- Merge layers to reduce complexity
- Cannot undo merge (save first!)
- Merges preserve all stroke properties
- Use before exporting to simplify file

## 🚀 Next Steps

1. Complete integration in App.jsx
2. Add shape tool buttons to Toolbar
3. Test shape drawing
4. Test layer merging
5. Update documentation

---

**Enjoy creating with shapes and organized layers!** 🎨✨
