# 🐛 Fixed: Video & Export Alignment

## The Issue
Exports (Video, PNG, SVG) were rendering drawings **shifted to the bottom-right corner**.
This happened because the export tool was trying to "center" the drawing (moving 0,0 to center), but your drawing data is actually stored starting from top-left (0,0).

## The Fix
I removed the "centering" logic from the export engine.
- **Videos/PNGs**: Now render exactly where you drew them on the canvas.
- **SVGs**: Now import correctly into Illustrator/Inkscape without being offset.

## Status
- **Background**: Captures your color correctly.
- **Position**: Captures your strokes correctly (no shifting).
- **Scale**: Matches 1920x1080 (or your project size) exactly.

**Everything should now look perfect in the output file!** 🎥
