# 🎮 Control Update: Left-Click Only

## Change
Restricted drawing gestures to **Left Click Only** (or Touch/Pen contact).

## Why?
Previously, clicking with the Right Mouse Button or Middle Mouse Button could accidentally start a drawing stroke. Now:
- **Left Click**: Draws.
- **Middle Click**: Safe to use for panning (if enabled).
- **Right Click**: Safe (does not draw).

## Technical Details
- Updated `useCanvas` hook.
- Added checks for `e.button === 0` (Primary button) on start.
- Added strict safety check `e.buttons === 1` (Primary held) during movement.
