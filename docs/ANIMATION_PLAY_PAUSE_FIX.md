# Animation Play/Pause Fix

## Issues Fixed
1. **Spacebar Reliability**:
   - The `useKeyboardShortcuts` hook originally re-bound the window listener every time the app re-rendered. Since the app re-renders every frame during animation, there was a high chance of missing "Space" key events or causing performance stutters.
   - **Fix**: Refactored the hook to use a `Ref` for shortcuts. Now the window listener is bound only once and always has access to the latest handlers.

2. **Double-Toggle Conflict**:
   - If a button (like the Play button) was clicked, it stayed focused. Pressing Space would then trigger BOTH the global shortcut AND the button's native "click" event, causing the animation to toggle twice (e.g., Play -> Pause -> Play back).
   - **Fix**: Added `tabIndex="-1"` to all buttons in the Timeline. This prevents them from staying focused, ensuring Spacebar only triggers the intended shortcut once.

3. **Key Name Support**:
   - Improved key detection to handle both `' '` and `'Spacebar'` (reported by some older browsers/OS).

## How to use:
- Press **Spacebar** anywhere to Play/Pause the animation.
- It will now be consistent and responsive, even during playback.
