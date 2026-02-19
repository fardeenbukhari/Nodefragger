# 🌉 Bridge Fixed

## The Issue
Although the Stroke and Selection lines were fixed, **Filled Shapes** still showed an unwanted thin line connecting joined objects.
This was because the "Fill" layer was still calculating a single continuous polygon.

## The Fix
- Updated the Fill Renderer to respect `isGap`.
- It now renders disjoint shapes as separate sub-paths.
- This effectively cuts the "Bridge" line, leaving two clean, filled shapes that act as one group.
