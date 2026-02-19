# Node Editor Snapping & Closing

## Feature Added: Node Snapping
**Request**: "like snapping when i bring a node close to another it show highlght the snapping of nodes option inorder to close the figure"

**Implementation**:
1.  **Smart Snapping**: When dragging the **Start Node** near the **End Node** (or vice versa), the editor now detects this proximity.
2.  **Visual Feedback**: A **Magenta Ring** appears around the target node to indicate it will snap.
3.  **Snap & Close**: 
    - The node positions will align perfectly.
    - Dropping the node will **Close the Figure** (connect start to end).

## How to use:
1. Select a path with the Node Editor.
2. Drag the **last node** towards the **first node**.
3. Watch for the **Magenta Ring**.
4. Release the mouse to snap and close the shape!
