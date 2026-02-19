# 🎯 Fixed: Selection Group Hit Test

## The Issue
When multiple objects were selected, the bounding box "captured" all clicks within its area, even in the empty space between objects. This made it impossible to select objects located "inside" the gaps of a group selection.

## The Fix
Updated the Hit Test logic for moving groups.
- You must now click **ON** a selected object (or its fill) to drag the group.
- Clicking the **Empty Space** inside the selection box now "passes through", allowing you to select objects behind it or deselect.
