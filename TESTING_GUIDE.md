# Testing Guide: Node Editor Fix

## Quick Test Steps

### Test 1: Basic Node Editing Across Multiple Frames
1. **Open the app** (should already be running at http://localhost:5173)
2. **Draw some strokes** on Frame 1 using the Brush tool (press `B` or click brush icon)
3. **Add more frames** by pressing `A` or clicking the "+" button in the timeline (add at least 6-7 frames)
4. **Draw strokes on each frame** (optional but helpful for testing)
5. **Navigate to Frame 6 or later**
6. **Switch to Node Editor** by pressing `N` or clicking the node tool icon
7. **Click on a stroke** to select it
8. **Click on individual nodes** (points) on the stroke
9. **Try dragging nodes** - they should move smoothly
10. **Try Shift+Click** to select multiple nodes
11. **Drag multiple nodes** together

### Test 2: Select Tool Across Multiple Frames
1. **Navigate to Frame 6 or later**
2. **Switch to Select Tool** by pressing `V` or clicking the select tool icon
3. **Click on a stroke** to select it
4. **Try dragging the stroke** - it should move smoothly
5. **Try Shift+Click** to select multiple strokes
6. **Drag multiple strokes** together
7. **Press Delete** or click the trash icon to delete selected strokes

### Test 3: Frame Duplication with Selection
1. **Select a stroke** using either Node Editor or Select Tool
2. **Duplicate the frame** by pressing `D` or clicking the duplicate button
3. **Verify** that the selection is preserved in the duplicated frame
4. **Try editing** the selected nodes/strokes in the new frame

### Test 4: Rapid Frame Switching
1. **Create 10+ frames** with strokes on each
2. **Switch to Node Editor** (press `N`)
3. **Rapidly switch between frames** using the timeline
4. **On each frame**, try to select and edit nodes
5. **Verify** that the tool works consistently on all frames

## Expected Results ✅

- **Node Editor** should work on all frames (not just frames 1-5)
- **Select Tool** should work on all frames
- **No lag or freezing** when switching frames
- **Smooth dragging** of nodes and strokes
- **Selections are preserved** when duplicating frames
- **No console errors** in the browser developer tools

## What Was Fixed

The issue was that the canvas was being constantly re-initialized due to unstable React dependencies. This caused:
- Performance degradation after several frame operations
- Event handlers to stop working properly
- The tools to become unresponsive after frame 5

The fix:
- Uses `useMemo` to create stable references for selected paths/nodes
- Separates canvas sizing from rendering logic
- Only resizes the canvas when absolutely necessary
- Resets the canvas context without clearing it

## If You Still Experience Issues

1. **Clear browser cache** and reload the page
2. **Check browser console** for any error messages (F12 → Console tab)
3. **Try in a different browser** (Chrome, Firefox, Edge)
4. **Report the issue** with:
   - Which frame number you're on
   - Which tool you're using (Node Editor or Select Tool)
   - Any console error messages
   - Steps to reproduce the issue

## Performance Improvements

You should also notice:
- **Faster frame switching** - less lag when navigating between frames
- **Smoother animations** - better playback performance
- **Lower memory usage** - fewer canvas allocations
- **More responsive UI** - tools respond immediately
