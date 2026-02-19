# 🎞️ Refined: Add to Frames

## The Update
Refined the naming and logic of the "Add to Frames" feature to prevent confusion.

## New Options
1.  **Add to Entire Project**: Copies the object to Every. Single. Frame.
2.  **Add to All Next Frames**: Copies the object to all frames *after* the current one.

## Fix
Fixed a bug where "Next Frames" might have accidentally included the previous frame due to index math. Now it is strictly future-only.
