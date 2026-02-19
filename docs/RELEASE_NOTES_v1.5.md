# 🚀 GravitySketch Pro v1.5 Release Notes

## 🎉 New Features

### 🎬 Frame Navigation
Navigate your animation timeline faster than ever!
- **Previous Frame:** Press `<` or `,`
- **Next Frame:** Press `>` or `.`
- **Toolbar Buttons:** New `<` and `>` buttons added to Timeline

### 🔧 Node Editor Stability
- **Fixed:** Node selection now persists correctly when duplicating frames!
- **Fixed:** Dragging and selecting nodes is smoother and more robust.
- **Improved:** Architecture updated to "Lifted State" for better reliability.

### 💻 Desktop App Implemented
- **Windows Installer:** Created setup executable
- **Native Menus:** File, Edit, View menus working
- **Electron:** Full desktop environment integration

## 🛠️ Fixes & Improvements
- **Multi-Layer Merge:** Combine layers into one easily
- **Select Tool:** Click anywhere on lines to select (not just points)
- **Clear All Frames:** Safely reset your animation
- **Keyboard Shortcuts:** Added support for frame navigation keys

## 🧪 Quick Test Plan

1. **Refresh Browser:** Hard refresh to load new logic.
2. **Test Navigation:** Press `<` and `>` keys to change frames.
3. **Test Duplication:**
   - Draw shape -> Press N (Node Editor)
   - Select nodes -> Press D (Duplicate)
   - ✅ Nodes should stay selected!
4. **Test Merge:** Shift+Click layers -> Merge.

## 📝 Usage Tips
- Use `,` and `.` for rapid frame scrubbing (like video editors).
- Create a walk cycle by selecting nodes, duplicating (D), and moving nodes slightly. Repeat!

---

**GravitySketch Pro is getting better every day!** 🎨
