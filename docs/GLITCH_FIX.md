# 🚑 Fixed: Canvas "Fan" Glitch

## The Issue
You saw a visual glitch where huge weird lines or fans connected your drawing to the corner.
This happens when the browser sends an "invalid" coordinate (NaN) — which can happen with touch screens or styluses occasionally — and the app tried to draw it, resulting in a mathematical explosion.

## The Fix
I added a **Safety Shield** to the input engine (`useCanvas`).
1.  **Validation**: Every time you move your pen/mouse, the code validates the numbers.
2.  **Filter**: If a number is bogus (NaN), it is **ignored** completely.
3.  **Result**: Your strokes will remain clean, and any glitchy input from hardware will be silently discarded.

## Try It
Draw freely! The glitch should be gone.
