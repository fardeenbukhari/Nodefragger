# 🐛 Bug Fix: Selection Loss on Duplicate

## The Issue
When selecting objects and clicking "Duplicate Frame", the selection was lost in the new frame.
This forced the user to manually re-select the objects to continue editing, which disrupted the animation workflow.

## The Fix
- **Refactored Duplicate Logic**: Now performs Duplication and ID Mapping *synchronously* before updating the project state.
- **Immediate Re-selection**: Calculates the exact IDs of the cloned objects and applies the selection immediately after the frame switch.
- **Race Condition Solved**: Removed unreliable `useRef` + `requestAnimationFrame` dependency chains that caused the selection data to arrive too late.

Now, duplicating a frame seamlessly carries over your selection to the new frame. 🔄✨
