# Node Editor Fixes - Final

## Logic Update
1. **Double Click to Add Node**: 
   - Before: Added on Single Click (annoying).
   - Now: Requires **Double Click** on a line segment to add a node.

2. **Selection Bug Fix**:
   - **Problem**: The first click of a double-click would unintentionally deselect the path because it thought you clicked "empty space".
   - **Fix**: Added hit-testing for line segments in the single-click handler. If you click a line, it effectively "ignores" the click for selection purposes (keeping the path selected), paving the way for the double-click to register correctly.

3. **Shift Key Conflict Removed**:
   - Removed Shift+Click as a panning trigger in `CanvasViewport`. 
   - Shift+Click now correctly Multi-Selects nodes in the Node Editor.

## How to use:
- **Add Node**: Double-click on any blue line.
- **Select**: Single click on nodes.
- **Multi-Select**: Shift + Click nodes.
- **Deselect**: Click on empty space (background).
- **Move**: Drag nodes.
