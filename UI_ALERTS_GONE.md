# 🎨 UI Polish: No More Browser Alerts

## The Update
Replaced the remaining native browser alerts (specifically for Video Export) with custom Dialogs.

## Changes
- **Video Export (MP4/WebM)**: Now uses a sleek custom success dialog instead of `window.alert`.
- **Error Messages**: Export errors are also shown in the custom dialog style.

## Technical Details
- Refactored `exportAsVideo` to return Promises.
- Extended `ConfirmDialog` to support "Info Mode" (OK button only).
