# 👻 Fixed: Onion Skin Transparency

## The Issue
Filled shapes in the Onion Skin (Ghost view) were appearing solid/opaque, blocking the view of the current frame.

## The Cause
The renderer was prioritizing the shape's original opacity (100%) over the global onion skin setting.

## The Fix
Override the shape's opacity during the Onion Skin render pass.
- **Previous Frames**: Appear as transparent Blue ghosts.
- **Next Frames**: Appear as transparent Green ghosts.
- **Fills**: Are now also transparent and tinted correctly.
