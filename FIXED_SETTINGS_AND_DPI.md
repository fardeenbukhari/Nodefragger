# 🔧 Fixes for Settings & Scale

## 1. Fixed "Settings Option Not Working"
**The Problem**: The Settings window was technically opening, but it was **invisible**! This was because the CSS styles for the popup window (`.modal-overlay`) were missing.

**The Fix**: I've added the missing styles to `index.css`.
- **Try it now**: Click the Settings ⚙️ icon. A beautiful glass-panel modal should now appear in the center of your screen.

## 2. DPI / Scaling Issues
**The Issue**: You mentioned the "software DPI changed" and the UI looks very small (tiny text/buttons).

**Explanation**: 
- The app uses standard web units. If your screen is high resolution (like 4K) and browser zoom is at 100%, everything will look small.
- The default styling aligns with standard web apps.

**How to Fix UI Size**:
- **Option A (Quickest)**: Hold `Ctrl` and press `+` (plus key) to zoom in the browser. The app handles zoom perfectly and the canvas will stay sharp.
- **Option B (System)**: Check your Windows Display Settings > Scale & Layout (e.g. set to 150%).

## 🎨 Canvas Color
- Now that the Settings menu works, you can easily change the canvas color from White to Dark Gray if you prefer a darker workspace!

## ✅ Checklist
1. **Refresh** `http://localhost:5173`
2. Click **Settings** ⚙️ -> **Menu should appear**.
3. If UI is small -> **Zoom in (Ctrl +)**.

Enjoy!
