# 🎯 Fixed: Selection Hit Testing

## The Issue
Users found it difficult to select filled shapes because they had to click exactly on the edge/outline. Clicking the "body" of the shape did nothing.

## The Fix
Updated the **Select Tool** to perform a "Point-in-Polygon" check.
- **Filled Shapes**: You can now click anywhere inside the color fill to select the object.
- **Unfilled Shapes**: You still click the edge (as they are transparent).
