# Enhanced Delete Menu with Submenu

## Overview
Redesigned the delete functionality to use a single "Delete" button with a submenu that provides three deletion options, removing all confirmation prompts for a streamlined workflow.

## Changes Made

### 1. **Single Delete Button with Submenu**
Instead of having three separate delete buttons, there's now one "Delete" button that opens a submenu with three options:
- **Current Frame Only** - Deletes from the current frame only
- **All Next Frames** - Deletes from current frame and all frames after it
- **All Previous Frames** - Deletes from all frames before the current frame (NEW!)

### 2. **Removed Confirmation Prompts**
All delete operations now execute immediately without confirmation dialogs for faster workflow.

### 3. **Added "Delete from All Previous Frames"**
New function that deletes selected objects from all frames before the current frame.

## User Interface

### Context Menu Structure

```
┌─────────────────────────────────┐
│ Duplicate                       │
│ Join Objects                    │
│ Copy                            │
│ Paste                           │
│ Add to Entire Project           │
│ Add to All Next Frames          │
│ ───────────────────────────     │
│ Delete                      ▶   │ ← Hover/Click to open submenu
└─────────────────────────────────┘
                                  ┌──────────────────────────┐
                                  │ Current Frame Only       │
                                  │ All Next Frames          │
                                  │ All Previous Frames      │
                                  └──────────────────────────┘
```

### Interaction Flow

1. **Right-click** on selected object(s)
2. **Hover over** or **click** the "Delete" button
3. **Submenu appears** to the right
4. **Click** one of the three options:
   - **Current Frame Only**: Deletes from current frame
   - **All Next Frames**: Deletes from current + all next frames
   - **All Previous Frames**: Deletes from all previous frames
5. **Instant deletion** - no confirmation needed

## Implementation Details

### Files Modified

1. **`src/App.jsx`**
   - Removed confirmation from `handleDeleteFromAllFrames()` (line 1310)
   - Removed confirmation from `handleDeleteFromNextFrames()` (line 1360)
   - Added `handleDeleteFromPreviousFrames()` function (lines 1407-1456)
   - Passed new function to SelectTool (line 1681)

2. **`src/components/SelectTool.jsx`**
   - Added `onDeleteFromPreviousFrames` prop (line 40)
   - Added `deleteSubmenuOpen` state (line 60)
   - Replaced three delete buttons with single button + submenu (lines 1019-1111)
   - Updated close menu logic to close submenu (lines 934-942)

### New Function: handleDeleteFromPreviousFrames

```javascript
const handleDeleteFromPreviousFrames = (pathIds) => {
  // No confirmation - direct deletion
  const frameCount = currentFrameIndex;
  if (frameCount === 0) {
    showInfo('Info', 'No previous frames to delete from');
    return;
  }

  const currentLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
  const indicesToDelete = new Set();
  currentLayer.paths.forEach((p, idx) => {
    if (pathIds.includes(p.id)) indicesToDelete.add(idx);
  });

  updateProject(prev => {
    const newFrames = prev.frames.map((frame, fIndex) => {
      // Only process frames before current frame
      if (fIndex >= currentFrameIndex) return frame;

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
          indicesToDelete.size > 0) {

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
  showInfo('Deleted', `Objects removed from ${frameCount} previous frames`);
};
```

## Features

### Submenu Behavior
- **Hover to Open**: Submenu opens when you hover over the Delete button
- **Click to Toggle**: Can also click to toggle submenu
- **Auto-Close**: Submenu closes when mouse leaves the submenu area
- **Clean Close**: Both menu and submenu close when clicking elsewhere

### Visual Design
- **Arrow Indicator**: Small arrow (▶) shows that Delete has a submenu
- **Consistent Styling**: Submenu matches main menu styling
- **Proper Positioning**: Submenu appears to the right of the main menu
- **Z-Index Management**: Submenu appears above main menu (z-index: 1001)

## Benefits

✅ **Cleaner UI**: Single delete button instead of three
✅ **No Interruptions**: No confirmation dialogs to slow down workflow
✅ **More Options**: Added "Delete from All Previous Frames"
✅ **Better Organization**: Related delete actions grouped in submenu
✅ **Faster Workflow**: Hover + click is faster than scrolling through options
✅ **Visual Hierarchy**: Submenu clearly shows delete is a multi-option action

## Use Cases

### Current Frame Only
- Quick cleanup of mistakes in current frame
- Removing objects that shouldn't be in this specific frame

### All Next Frames
- Making objects disappear from a certain point onwards
- Cleaning up the end of an animation

### All Previous Frames
- Making objects appear from a certain point onwards
- Cleaning up the beginning of an animation
- Useful when you add an object late and want to remove it from earlier frames

## Example Scenarios

### Scenario 1: Object Appears Mid-Animation
You have 20 frames. An object should only appear from frame 10 onwards.
1. Go to frame 1
2. Select the object
3. Right-click → Delete → All Previous Frames
4. Object is removed from frames 1-9, appears from frame 10 onwards

### Scenario 2: Object Disappears Mid-Animation
You have 20 frames. An object should disappear after frame 15.
1. Go to frame 16
2. Select the object
3. Right-click → Delete → All Next Frames
4. Object appears in frames 1-15, disappears from frame 16 onwards

### Scenario 3: Fix Single Frame
You have an unwanted object in frame 10 only.
1. Go to frame 10
2. Select the object
3. Right-click → Delete → Current Frame Only
4. Object removed from frame 10 only

## Technical Notes

### State Management
- `deleteSubmenuOpen` state tracks submenu visibility
- State resets when context menu closes
- Prevents submenu from staying open incorrectly

### Event Handling
- `onMouseEnter`: Opens submenu on hover
- `onMouseLeave`: Closes submenu when mouse leaves
- `onClick`: Toggles submenu (alternative to hover)
- Global click listener closes both menus

### Styling
- Uses existing CSS variables for consistency
- `var(--danger)` for delete button color
- `var(--border-color)` for borders
- Backdrop blur for modern glass effect

## Future Enhancements

Potential improvements:
- Add keyboard shortcuts for delete options (Del, Shift+Del, Ctrl+Del)
- Add "Delete from Frame Range" with custom start/end
- Visual preview showing which frames will be affected
- Undo/Redo support (already works with existing system)
- Batch delete across multiple selections
