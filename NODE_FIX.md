# 🐛 Fixed: Node Editor Glitch

## The Issue
Users reported that "Filled Node Shapes" (and nodes in general) behaved erratically when moved, creating "unusual shapes" or flying off screen.

## The Cause
The drag calculation was using a **Cumulative Error** approach (applying delta to the *current* position instead of the *start* position). This caused exponential acceleration of the points.

## The Fix
Implemented **Snapshot Dragging**:
1.  **On Click**: App saves a snapshot of the shape's points.
2.  **On Move**: App calculates `Original Position + Mouse Movement`.
3.  **Result**: Rock-solid stability. No more flying nodes or distorted fills.
