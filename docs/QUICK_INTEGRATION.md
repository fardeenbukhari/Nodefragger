# Quick Integration - Multi-Layer Merge

## Add to App.jsx

### Step 1: Add the handler function

Add this function in App.jsx (after other layer handlers):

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
    
    // Merge into lowest selected layer (becomes single object)
    const targetIndex = Math.min(...indices);
    frame.layers[targetIndex].paths = allPaths;
    frame.layers[targetIndex].name = 'Merged Layer';
    
    // Remove other layers (from highest to lowest to maintain indices)
    indices
      .filter(i => i !== targetIndex)
      .sort((a, b) => b - a)
      .forEach(i => {
        frame.layers.splice(i, 1);
      });
    
    return { ...prev, frames: newFrames };
  });
  
  // Set the merged layer as active
  setCurrentLayerIndex(Math.min(...indices));
};
```

### Step 2: Pass to LayersPanel

Find the LayersPanel component in App.jsx and add the prop:

```javascript
<LayersPanel
  layers={currentFrame.layers}
  currentLayerIndex={currentLayerIndex}
  onLayerSelect={setCurrentLayerIndex}
  onLayerToggleVisibility={handleLayerToggleVisibility}
  onLayerToggleLock={handleLayerToggleLock}
  onLayerDuplicate={handleLayerDuplicate}
  onLayerDelete={handleLayerDelete}
  onLayerAdd={handleLayerAdd}
  onLayerReorder={handleLayerReorder}
  onLayerMergeDown={handleLayerMergeDown}
  onLayerMergeSelected={handleLayerMergeSelected}  // ← ADD THIS LINE
/>
```

## That's It!

After adding these 2 things, the feature will work:

1. **Shift+Click** multiple layers
2. **Blue merge button** appears
3. **Click merge** → All selected layers become one single object!

## Example Usage

```
Before:
Layer 1: Head strokes     ← Shift+Click
Layer 2: Body strokes     ← Shift+Click  
Layer 3: Arms strokes     ← Shift+Click
Layer 4: Background

After clicking Merge:
Layer 1: Merged Layer (all head, body, arms strokes)
Layer 2: Background
```

All the strokes from selected layers are now in ONE layer = ONE OBJECT!

---

**The UI is ready, just add the handler!** 🎨✨
