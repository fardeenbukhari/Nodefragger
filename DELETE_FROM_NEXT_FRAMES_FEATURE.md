# Delete from All Next Frames Feature

## Overview
Added a new "Delete from All Next Frames" option to the context menu that allows users to delete selected objects from the current frame and all subsequent frames in the animation.

## Feature Description

When you right-click on selected objects, you now have three deletion options:
1. **Delete** - Deletes from the current frame only
2. **Delete from All Frames** - Deletes from every frame in the project
3. **Delete from All Next Frames** (NEW) - Deletes from the current frame and all frames after it

## Use Cases

This feature is particularly useful for:
- **Removing objects mid-animation**: When you want an object to disappear from a certain point onwards
- **Cleaning up animation sequences**: Removing objects that should only appear in the first part of an animation
- **Editing generated animations**: Removing path-animated objects from specific frames onwards

## Implementation Details

### Files Modified

1. **`src/App.jsx`**
   - Added `handleDeleteFromNextFrames()` function (lines 1360-1406)
   - Passed the function to SelectTool component (line 1630)

2. **`src/components/SelectTool.jsx`**
   - Added `onDeleteFromNextFrames` prop (line 39)
   - Added context menu button (lines 1021-1023)

### How It Works

The `handleDeleteFromNextFrames` function:
1. Prompts for confirmation showing how many frames will be affected
2. Uses two deletion strategies:
   - **Strategy 1 (ID-based)**: Deletes objects by matching their unique IDs
   - **Strategy 2 (Index-based)**: For animation frames where IDs might differ, deletes by position/index
3. Only processes frames from the current frame index onwards
4. Respects locked layers (won't delete from locked layers)
5. Shows a success message with the count of affected frames

### Code Example

```javascript
const handleDeleteFromNextFrames = (pathIds) => {
  // Prompt confirmation
  const frameCount = project.frames.length - currentFrameIndex;
  if (!window.confirm(`Are you sure you want to delete these objects from this frame and all ${frameCount - 1} frames after it?`)) return;

  // Identify indices of to-be-deleted paths
  const currentLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
  const indicesToDelete = new Set();
  currentLayer.paths.forEach((p, idx) => {
    if (pathIds.includes(p.id)) indicesToDelete.add(idx);
  });

  updateProject(prev => {
    const newFrames = prev.frames.map((frame, fIndex) => {
      // Only process frames from current frame onwards
      if (fIndex < currentFrameIndex) return frame;

      const newLayers = frame.layers.map((layer, lIdx) => {
        if (layer.locked) return layer;

        // Strategy 1: Delete by ID
        const pathsAfterIdDelete = layer.paths.filter(p => !pathIds.includes(p.id));
        const deletedById = layer.paths.length - pathsAfterIdDelete.length;

        if (deletedById > 0) {
          return { ...layer, paths: pathsAfterIdDelete };
        }

        // Strategy 2: Delete by Index (for animation tracks)
        if (lIdx === currentLayerIndex &&
          layer.paths.length === currentLayer.paths.length &&
          indicesToDelete.size > 0 &&
          fIndex !== currentFrameIndex) {

          const newPaths = layer.paths.filter((_, idx) => !indicesToDelete.has(idx));
          return { ...layer, paths: newPaths };
        }

        return layer;
      });
      return { ...frame, layers: newLayers };
    });
    return { ...prev, frames: newFrames };
  });
  
  setSelectedPathIds(new Set());
  showInfo('Deleted', `Objects removed from ${frameCount} frames (current + next)`);
};
```

## User Interface

### Context Menu Location
Right-click on selected object(s) → Context menu appears with deletion options:

```
┌─────────────────────────────────┐
│ Duplicate                       │
│ Join Objects                    │
│ Copy                            │
│ Paste                           │
│ Add to Entire Project           │
│ Add to All Next Frames          │
│ ───────────────────────────     │
│ Delete from All Frames          │ ← Existing
│ Delete from All Next Frames     │ ← NEW!
│ Delete                          │ ← Existing
└─────────────────────────────────┘
```

### Confirmation Dialog

When clicked, shows:
```
Are you sure you want to delete these objects from this frame and all X frames after it?
[Cancel] [OK]
```

Where X = number of frames after the current frame.

## Testing

To test the feature:

1. **Create a multi-frame animation**:
   - Create several frames (e.g., 10 frames)
   - Draw an object that appears in all frames

2. **Navigate to a middle frame** (e.g., frame 5)

3. **Select the object** and right-click

4. **Choose "Delete from All Next Frames"**

5. **Verify**:
   - Frames 1-4: Object still exists
   - Frames 5-10: Object is deleted
   - Confirmation shows correct count (6 frames affected)

## Edge Cases Handled

- **Locked Layers**: Objects in locked layers are not deleted
- **Single Frame**: If on the last frame, only that frame is affected
- **Animation Tracks**: Uses index-based deletion for generated animation frames where IDs might differ
- **Empty Selection**: Button only appears when objects are selected

## Benefits

- ✅ **Precise Control**: Delete objects from a specific point in the timeline
- ✅ **Time-Saving**: No need to manually delete from each frame
- ✅ **Non-Destructive**: Previous frames remain untouched
- ✅ **Undo Support**: Changes are part of the project state and can be undone
- ✅ **Smart Deletion**: Works with both regular objects and animation-generated frames

## Future Enhancements

Potential improvements:
- Add "Delete from All Previous Frames" option
- Add "Delete from Frame Range" with custom start/end
- Visual preview of which frames will be affected
- Batch operations on multiple selections
