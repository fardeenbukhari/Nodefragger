# Grid Visibility Fix

## Problem
The "Toggle Grid" functionality stopped working because recent changes to fix canvas blinking made the main canvas opaque (`fillRect`), which obscured the grid lines drawn by the parent `CanvasViewport` component.

## Solution
Moved the grid drawing logic into the main `Canvas` component itself, so the grid is drawn on top of the opaque background but behind the content.

## Changes Made

### 1. **Lifted State (`App.jsx`)**
- Added `showGrid` state to `App.jsx`.
- Passed `showGrid` and `width/height` props to `Canvas`, `CanvasViewport`, and `PhysicsCanvas`.

### 2. **Controlled Component (`CanvasViewport.jsx`)**
- Updated `CanvasViewport` to accept `showGrid` and `onToggleGrid` props.
- This allows external control of grid visibility (syncing state with `App`).

### 3. **Grid Drawing in `Canvas.jsx`**
- Implemented grid drawing logic inside the `useEffect` render loop of `Canvas.jsx`.
- The grid is drawn:
  - **After** clearing the canvas (filling background).
  - **Before** drawing drawing layers (onion skins and content).
  - **Using view transform** to match scene scaling.
- Added logic to automatically switch grid color (light/dark) based on the background color for visibility.

### 4. **Physics Canvas (`PhysicsCanvas.jsx`)**
- Updated to receive `showGrid` prop (implementation pending/optional as it's a playback mode, but prop is passed for consistency).

## Result
- The grid is now visible again on the main canvas.
- The toggle button in `CanvasViewport` works correctly.
- Background color and blinking fix remain intact.
