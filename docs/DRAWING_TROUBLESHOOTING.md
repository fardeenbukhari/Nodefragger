# Drawing Troubleshooting Guide

## ✅ Current Status

The canvas viewport has been updated to allow drawing while supporting pan and zoom.

## 🎯 How Drawing Should Work

### Normal Drawing
1. Select a tool (Brush, Pencil, etc.) from the toolbar
2. **Left Click + Drag** on the canvas
3. Draw your strokes normally

### Pan (Without Interfering with Drawing)
- **Middle Mouse + Drag**: Pan the view
- **Shift + Left Click + Drag**: Alternative pan
- Normal left clicks are NOT intercepted

### Zoom
- **Mouse Wheel**: Zoom in/out
- **Zoom Buttons**: Right side panel

## 🔍 If Drawing Still Doesn't Work

### Check 1: Tool Selection
- Make sure you have a drawing tool selected (Brush/Pencil)
- Check the toolbar - the active tool should be highlighted
- Try pressing `B` key to select Brush tool

### Check 2: Layer Not Locked
- Check the Layers panel on the left
- Make sure the current layer is NOT locked (no lock icon)
- If locked, click the lock icon to unlock

### Check 3: Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for any error messages
4. Share any errors you see

### Check 4: Pointer Events
The canvas should:
- Respond to left click + drag for drawing
- NOT be blocked by the viewport
- Allow normal mouse interactions

## 🧪 Quick Test

Try this sequence:
1. Open `http://localhost:5173`
2. Press `B` key (select Brush)
3. Click and drag on the white canvas area
4. You should see a stroke appear

## 🔧 Technical Details

### Event Flow
```
User Left Click
  ↓
Global listener checks: Is it middle mouse or Shift+click?
  ↓ NO (normal click)
Event passes through to Canvas component
  ↓
Drawing tool handles the event
  ↓
Stroke is drawn
```

### Pan Event Flow
```
User Middle Click or Shift+Click
  ↓
Global listener intercepts
  ↓
preventDefault() called
  ↓
Pan mode activated
  ↓
View transform updated
```

## 📝 What Was Changed

### Latest Fix (Version 1.2)
- Removed `e.preventDefault()` from `handleGlobalPointerMove`
- Only prevent default on pan gesture initiation
- Normal mouse moves pass through
- Drawing should work now!

### Code Structure
```javascript
// Global listener only intercepts pan gestures
const handleGlobalPointerDown = (e) => {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        e.preventDefault();  // Only for pan
        e.stopPropagation();
        setIsPanning(true);
    }
    // Normal clicks pass through!
};
```

## 🎨 Expected Behavior

### ✅ Should Work
- Drawing with brush
- Drawing with pencil
- Erasing strokes
- Node editing
- Select tool
- Middle mouse pan
- Shift + drag pan
- Mouse wheel zoom

### ❌ Should NOT Happen
- Drawing blocked
- Clicks not registering
- Strokes not appearing
- Canvas unresponsive

## 💡 Alternative: Disable Pan Temporarily

If you need to draw urgently and pan is causing issues, you can:

1. Use zoom buttons instead of mouse wheel
2. Use "Fit to Screen" to reset view
3. Avoid using Shift key while drawing
4. Don't use middle mouse button

## 🆘 Still Not Working?

If drawing still doesn't work:

1. **Check browser console** for errors
2. **Try different browser** (Chrome, Firefox, Edge)
3. **Clear browser cache** (Ctrl+Shift+R)
4. **Restart dev server**:
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

## 📊 Debug Checklist

- [ ] Dev server running
- [ ] Browser open to localhost:5173
- [ ] No console errors
- [ ] Brush tool selected (press B)
- [ ] Layer not locked
- [ ] White canvas visible
- [ ] Blue border visible
- [ ] Tried left click + drag
- [ ] Checked if stroke appears

## 🔄 Next Steps

1. Open the app in browser
2. Try drawing
3. If it works: Great! ✅
4. If not: Check console and report errors

---

**Last Updated**: 2026-01-25 20:03  
**Version**: 1.2  
**Status**: Should be working now
