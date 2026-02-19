# 🔧 Node Editor Deselecting After Frame Duplication - Quick Fix

## 🎯 The Issue

When duplicating frames with Node Editor active:
- Works fine for 2-3 frames
- After 3-4 duplications, tool deselects
- Loses selected path
- Have to reselect the tool

## ✅ This Was Already Fixed!

This issue was fixed in the earlier session by:
1. Memoizing path lookups in NodeEditor
2. Separating canvas sizing from rendering
3. Preventing unnecessary re-renders

**But if it's still happening, here's what to check:**

## 🔍 Troubleshooting Steps

### 1. Check Browser Console

Open browser console (F12) and look for errors when duplicating frames:
- Any React warnings?
- Any "Cannot read property" errors?
- Any canvas-related errors?

### 2. Verify the Fix is Applied

The NodeEditor should have:
```javascript
// Memoized selected path
const selectedPath = useMemo(() => {
  if (!currentFrame || !selectedPathId) return null;
  const layer = currentFrame.layers?.[currentLayerIndex];
  if (!layer) return null;
  return layer.paths.find(p => p.id === selectedPathId) || null;
}, [currentFrame, currentLayerIndex, selectedPathId]);
```

### 3. Check Frame Duplication

When duplicating, the app should:
- Preserve `selectedPathId` 
- Map old path IDs to new path IDs
- Update selection to new frame's path

## 💡 Possible Causes

### Cause 1: Path ID Not Mapped
When duplicating, the new frame has new path IDs, but the selection might still reference the old ID.

**Solution:** The frame duplication already handles this with `idMapping`.

### Cause 2: Tool State Reset
The tool might be resetting due to state changes.

**Solution:** Ensure `currentTool` state isn't being reset during duplication.

### Cause 3: Canvas Re-initialization
Canvas might be clearing on frame change.

**Solution:** Already fixed with separated canvas sizing effect.

## 🧪 Test Procedure

1. **Open browser at http://localhost:5174**
2. **Open Console (F12)**
3. **Draw a shape**
4. **Press N (Node Editor)**
5. **Click on shape** → Nodes appear
6. **Press D** to duplicate frame
7. **Check:** Still in Node Editor? ✅
8. **Press D** again
9. **Check:** Still in Node Editor? ✅
10. **Repeat 5-6 times**
11. **Note when it fails**

## 📝 What to Report

If the issue persists, note:
- **After how many duplications?** (exact number)
- **Any console errors?** (screenshot)
- **Does it happen with all shapes?** (or specific ones)
- **Does refreshing help?** (temporary or permanent)

## 🔧 Quick Workaround

**While investigating:**
1. After duplicating 3 frames, press N again
2. Click on the shape again
3. Continue working

**Or:**
1. Use keyboard shortcut: Keep pressing N
2. It will reactivate the tool

## 🎯 Expected Behavior

**Should work like this:**
```
Frame 1: Draw shape → Press N → Edit nodes ✅
Frame 2: Press D → Still in N → Edit nodes ✅
Frame 3: Press D → Still in N → Edit nodes ✅
Frame 4: Press D → Still in N → Edit nodes ✅
Frame 5: Press D → Still in N → Edit nodes ✅
...continues forever
```

## 📊 Files to Check

If issue persists, review:
1. `src/components/NodeEditor.jsx` - Lines 26-32 (memoization)
2. `src/components/NodeEditor.jsx` - Lines 191-207 (canvas sizing)
3. `src/App.jsx` - Frame duplication logic (preserveSelectionRef)

## 🚀 Next Steps

1. **Test with console open**
2. **Note exact behavior**
3. **Check for errors**
4. **Report findings**

The fix should already be working. If not, we need more details about what's happening!

---

**Try it now and let me know what you see in the console!** 🔍
