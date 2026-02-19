# 🎨 Multi-Layer Selection & Merging - User Guide

## ✅ Feature Implemented

### Multi-Layer Selection with Shift+Click
Select multiple layers at once and merge them into a single layer!

## 🎯 How to Use

### Selecting Multiple Layers

**Method 1: Shift+Click**
```
1. Click on a layer (selects it)
2. Hold Shift
3. Click on another layer
4. Both layers are now selected!
5. Continue Shift+Clicking to add more layers
```

**Method 2: Toggle Selection**
```
1. Shift+Click a layer to select it
2. Shift+Click the same layer again to deselect it
3. Build your selection one layer at a time
```

### Visual Feedback

**Single Layer (Active):**
- Solid blue background
- Solid blue border
- This is your current working layer

**Multiple Layers (Selected):**
- Light blue background
- **Dashed blue border** ← Easy to identify!
- All selected layers show this style

### Merging Selected Layers

**When 2+ layers are selected:**
1. A **blue Merge button** (📚) appears in the header
2. Shows count: "Merge 3 Selected Layers"
3. Click the button
4. All selected layers merge into one!

**Result:**
- All strokes from selected layers combined
- Merged into the lowest selected layer
- Other selected layers are deleted
- New merged layer becomes active

## 📊 Example Workflow

### Before:
```
Layer 1: [Stroke A, Stroke B]  ← Shift+Click
Layer 2: [Stroke C, Stroke D]
Layer 3: [Stroke E, Stroke F]  ← Shift+Click
Layer 4: [Stroke G, Stroke H]  ← Shift+Click
```

**Selection:** Layers 1, 3, and 4 are selected (dashed borders)

### After Clicking Merge:
```
Layer 1: [Stroke A, Stroke B, Stroke E, Stroke F, Stroke G, Stroke H]  ← Merged!
Layer 2: [Stroke C, Stroke D]
```

**Result:** Layers 3 and 4 deleted, content merged into Layer 1

## 🎨 Visual Guide

### Layer States

**Normal Layer:**
```
┌─────────────────────────┐
│ [Thumbnail] Layer 1     │  ← Gray border
│             5 strokes   │
└─────────────────────────┘
```

**Active Layer (Current):**
```
┌═════════════════════════┐
│ [Thumbnail] Layer 2     │  ← Solid blue border
│             3 strokes   │  ← Blue background
└═════════════════════════┘
```

**Selected Layers (Multi-select):**
```
┌┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┐
│ [Thumbnail] Layer 1     │  ← Dashed blue border
│             5 strokes   │  ← Light blue background
└┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┘

┌┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┐
│ [Thumbnail] Layer 3     │  ← Dashed blue border
│             2 strokes   │  ← Light blue background
└┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┘
```

### Merge Button

**When 2+ layers selected:**
```
┌──────────────────────────────────┐
│ Layers            [📚] [+]       │  ← Blue merge button appears!
│                   ↑               │
│              Merge 3 Layers       │
└──────────────────────────────────┘
```

## 💡 Use Cases

### 1. Organize Complex Artwork
```
Problem: 10 layers for one character
Solution:
1. Shift+Click all character layers
2. Click Merge
3. Now 1 character layer!
```

### 2. Simplify Before Export
```
Problem: 20 layers, need to export clean file
Solution:
1. Shift+Click related layers
2. Merge into groups
3. Export with fewer layers
```

### 3. Combine Similar Elements
```
Problem: Multiple layers with same color/style
Solution:
1. Shift+Click all similar layers
2. Merge into one
3. Easier to manage
```

## ⚠️ Important Notes

**Merge Order:**
- Layers merge into the **lowest selected layer**
- Example: Select layers 2, 5, 7 → All merge into layer 2
- Layers 5 and 7 are deleted

**Cannot Undo:**
- Merging is permanent
- Save your project first!
- Or use Ctrl+Z immediately after

**Minimum Selection:**
- Need at least 2 layers to merge
- Alert shows if you try with 1 layer

**Preserves Properties:**
- All stroke colors preserved
- All stroke sizes preserved
- All stroke opacities preserved
- Layer visibility/lock settings lost

## 🎯 Tips & Tricks

### Quick Selection
```
1. Click first layer
2. Shift+Click last layer
3. All layers in between selected? No!
4. Must Shift+Click each layer individually
```

### Deselect All
```
1. Click any layer without Shift
2. All multi-selections cleared
3. Only clicked layer selected
```

### Check Selection Count
```
Look at merge button tooltip:
"Merge 5 Selected Layers" ← Shows count!
```

### Organize First
```
Before merging:
1. Rename layers clearly
2. Group related content
3. Then Shift+Click and merge
```

## 🔧 Technical Details

**Selection State:**
- Stored in component state
- Independent of active layer
- Persists until you click without Shift

**Merge Process:**
1. Sort selected indices (descending)
2. Collect all paths from selected layers
3. Add paths to lowest selected layer
4. Delete other selected layers
5. Update current layer index

**Visual Styling:**
- Selected: Dashed blue border
- Active: Solid blue border
- Can be both selected AND active

## 📝 Files Modified

- `src/components/LayersPanel.jsx` - Multi-select logic
- `src/styles/index.css` - Selected layer styling

## 🚀 Integration Needed

Add to `App.jsx`:

```javascript
const handleLayerMergeSelected = (indices) => {
  if (indices.length < 2) return;
  
  updateProject(prev => {
    const newFrames = [...prev.frames];
    const frame = newFrames[currentFrameIndex];
    
    // Collect all paths from selected layers
    const allPaths = [];
    indices.forEach(index => {
      allPaths.push(...frame.layers[index].paths);
    });
    
    // Add to lowest selected layer
    const targetIndex = Math.min(...indices);
    frame.layers[targetIndex].paths = allPaths;
    
    // Remove other layers (from highest to lowest)
    indices
      .filter(i => i !== targetIndex)
      .sort((a, b) => b - a)
      .forEach(i => {
        frame.layers.splice(i, 1);
      });
    
    return { ...prev, frames: newFrames };
  });
  
  // Update current layer
  setCurrentLayerIndex(Math.min(...indices));
};
```

Then pass to LayersPanel:
```javascript
<LayersPanel
  // ... existing props
  onLayerMergeSelected={handleLayerMergeSelected}
/>
```

---

**Enjoy powerful multi-layer management!** 🎨✨
