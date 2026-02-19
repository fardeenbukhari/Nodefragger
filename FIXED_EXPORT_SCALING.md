# 🐛 Bug Fix: Export Scaling

## The Issue
When exporting to different resolutions (like 4K), the drawing was not scaling up to fill the frame, resulting in it appearing small and uncentered.

## The Fix
- Updated `renderFrameToCanvas` to accept `src` and `dest` dimensions.
- Applied a Scale Transformation to the Canvas Context based on the ratio.

Now, exporting a 1080p project to 4K will render crisp vectors scaled up by 2x to fill the 4K frame perfectly.
