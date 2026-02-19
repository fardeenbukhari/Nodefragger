# 🎥 Fixed: Export Missing Fills

## The Issue
When exporting animations (GIF, MP4, PNG), filled shapes appeared as empty outlines. The fill color was missing.

## The Cause
The `renderPathToCanvas` utility (used solely for generating export frames) was failing to pass the `fill` property to the drawing engine.

## The Fix
Updated the export renderer to include `path.stroke.fill`.
Exports now look identical to the editor view.
