# 🎞️ Fixed: Export Loops

## The Update
Exported videos (MP4/WebM) will now play the animation sequence **Exactly Once**.

## Details
Previously, the exporter automatically doubled the frame count to create a looping effect. This has been removed to give you raw, 1:1 exports.
Values are now: `Total Frames in File = Project Frames`.
