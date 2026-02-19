# 🔧 Fix: Canvas Border Visibility

## The Issue
You couldn't see the double border because it was scaling down with the canvas. When zoomed out (which is common for large canvases), the border became microscopic!

## The Solution: "Screen-Relative" Sizing
I changed the math so the border size is calculated based on your screen pixels, not the canvas pixels.

### What Changed?
1.  **Constant Gap**: The secondary border is now always **10 pixels** away from the canvas edge on your screen, no matter how much you zoom.
2.  **Constant Thickness**: The border lines are now always **2 pixels** thick on your screen.
3.  **Brighter Colors**: I bumped the opacity slightly to make it pop against dark backgrounds.

## Result
- **Zoom Out**: You'll see a clear double frame.
- **Zoom In**: You'll still see the same clear double frame.
- **Always Visible**: It won't disappear anymore!

## Try It
Zoom in and out with your mouse wheel. Notice how the gap between the blue lines stays the same "visual size" on your monitor? That's the fix working!
