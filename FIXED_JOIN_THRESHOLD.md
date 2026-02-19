# 🔗 Bug Fix: Join Lines (Part 2)

## The Issue
The "Smart Join" feature was too eager to connect objects, drawing lines between shapes that were close but not touching (e.g. 50px gap).

## The Fix
- **Stricter Tolerance**: Reduced the connection threshold from 50px to **2px**.
- **Behavior**: Now, objects will ONLY connect physically if they are essentially touching. If there is any visible gap, they will be grouped as a Compound Path (with a gap) instead of drawing a line.

This ensures clean grouping without unwanted artifacts. 🧼
