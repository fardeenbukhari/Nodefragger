# 👻 Ghost Line Fixed

## The Issue
Even after fixing the Join Logic, a straight line still appeared connecting joined objects.
This turned out to be the **Selection Highlight** (Green Outline), not the object itself!

## The Fix
- Updated the `SelectTool` renderer to respect the `isGap` property.
- Now, when you select a "Joined Group" (Compound Path), the Green Outline correctly jumps between parts instead of drawing a line across them.

Visually, your joined groups will now look perfectly clean! ✨
