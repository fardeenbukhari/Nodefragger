# Brush/Pencil Snapping Feature

## Overview
Added node snapping functionality to the brush and pencil drawing tools, allowing users to close shapes by drawing near the starting point - similar to the existing pen tool behavior.

## Implementation Details

### Changes Made to `Canvas.jsx`

1. **New State Variable**
   - Added `brushSnapToStart` state to track when the current stroke endpoint is near the starting point

2. **Snap Detection Logic** (in `handleDraw`)
   - Checks if current tool is brush or pencil
   - Requires at least 10 points in the stroke
   - Calculates distance between start and end points
   - Sets snap threshold to 20 pixels (adjusted for zoom level)
   - Updates `brushSnapToStart` state when within threshold

3. **Visual Feedback** (in overlay rendering)
   - When snapping is active:
     - Highlights the start point with a yellow circle (2.5x node size)
     - Displays "Release to Join" text near the cursor
   - Similar to the pen tool's "Click to Join" indicator

4. **Path Closing Logic** (in `handleDrawEnd`)
   - When `brushSnapToStart` is true and within threshold:
     - Automatically adds the start point to the end of the path
     - Creates a closed loop
   - Resets snap state after drawing completes

## User Experience

### How It Works
1. Start drawing with brush or pencil tool
2. As you draw back toward the starting point, a yellow highlight appears
3. Text "Release to Join" indicates snapping is active
4. Release the mouse/pen to automatically close the shape
5. The path connects seamlessly to create a closed loop

### Visual Indicators
- **Yellow circle** around the start point when snap is active
- **"Release to Join"** text follows the cursor
- Consistent with existing pen tool UX patterns

## Technical Notes
- Snap threshold: 20 pixels (zoom-adjusted)
- Minimum stroke length for snapping: 10 points
- Works with both brush and pencil tools
- Integrates with existing stroke processing (pressure simulation, interpolation, simplification)
