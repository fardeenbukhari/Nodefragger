# 🔗 Bug Fix: Joining Objects

## The Issue
When joining multiple objects (like a character's separate limbs), the app was drawing unwanted straight lines connecting them, creating a messy web of lines.

## The Fix
- **Compound Paths**: I've upgraded the drawing engine to support "Gaps" (Multi-stroke paths).
- **Smart Join**: When you join objects that are far apart (>50px), the app now creates a **Gap** instead of a line.
- **Result**: You can now merge multiple separate drawings into a single Selectable Object without any visual artifacts connecting them.

Use **Join** to group your character parts into one easy-to-animate layer! 🎨
