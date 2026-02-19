# Node Editor and Canvas Fixes

## 1. Node Editor: Double Click to Add Node
**Issue**: User reported needing to specific clicks to "deploy" (add) nodes, preferring Double Click.
**Fix**: 
- **Removed** "Single Click on Segment adds Node" logic.
- **Added** "Double Click on Segment adds Node" logic.
- **Benefit**: Much cleaner workflow. You can select paths and nodes freely with single clicks. To actually add a new geometry point, you deliberately double-click the line.

## 2. Canvas Panning: Removed Shift Conflict
**Issue**: `Shift + Left Click` was triggering Panning, which conflicted with `Shift + Click` for Multi-Selecting nodes.
**Fix**: 
- **Removed Shift key** from panning triggers.
- **Panning Methods**: 
    1. **Spacebar + Drag** (Best standard)
    2. **Middle Mouse Drag**

## How to use:
1. **Select Node Editor** (Circle Dot icon).
2. **Click** a path to select it.
3. **Double Click** anywhere on the blue line to **Add a Node**.
4. **Drag** nodes to move them.
5. **Shift + Click** nodes to select multiple (now works without panning!).
