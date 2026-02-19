# 🎨 UI Update: Double Canvas Border

## What Changed
Added a **Double Outlining** effect to the canvas borders as requested.

### Visual Style
1.  **Inner Line**: Strong Blue - Marks the exact drawing area edges.
2.  **Outer Line**: Subtle Blue - Creates a "halo" or frame effect 5px outside the drawing area.

### Why?
This creates a clearer visual separation between your artwork and the workspace background, making it easier to see the canvas boundaries, especially when zoomed out.

### Technical Detail
- Implemented in `CanvasViewport.jsx`
- Uses vector scaling so the border thickness remains consistent relative to zoom level (it looks "thinner" on screen when zoomed out to maintain precision, or "thicker" when zoomed in - wait, actually `lineWidth` is divided by `zoom` so it stays constant *screen thickness*? Yes! `2 / zoom` means 2 screen pixels thick regardless of zoom. Perfect.)
