# 🎯 Editing Merged Layers - Complete Guide

## ✅ Already Working!

After merging layers, you can **select and edit nodes** of the entire merged object! Here's how:

## 🎨 Two Ways to Edit Merged Layers

### 1. Select Tool (Move Entire Object)

**Press `V` or click Move tool**

```
What you can do:
✅ Click and drag to move entire merged object
✅ All strokes move together as one unit
✅ Perfect for repositioning the whole object
```

**How to use:**
1. Press `V` (Select tool)
2. Click on any stroke in the merged layer
3. Drag to move the entire merged object
4. All strokes from all merged layers move together!

### 2. Node Editor (Edit Individual Nodes)

**Press `N` or click Node Editor tool**

```
What you can do:
✅ Click any stroke to see its nodes
✅ Click and drag individual nodes
✅ Shift+Click to select multiple nodes
✅ Alt+Click to delete nodes
✅ Use Node Control Manager:
   - Add nodes
   - Delete nodes
   - Simplify paths
   - Subdivide
```

**How to use:**
1. Press `N` (Node Editor)
2. Click on any stroke in the merged layer
3. See all nodes appear as blue circles
4. Click and drag nodes to reshape
5. Edit any path from any of the original layers!

## 🎯 Example Workflow

### Scenario: Merged Character

**You merged 3 layers:**
- Layer 1: Head (circle)
- Layer 2: Body (rectangle)
- Layer 3: Arms (lines)

**Result: "Merged Layer" with all strokes**

### Edit with Select Tool (V):
```
1. Press V
2. Click anywhere on character
3. Drag to move entire character
4. Head, body, and arms move together!
```

### Edit with Node Editor (N):
```
1. Press N
2. Click on the head circle
3. See all nodes of the circle
4. Drag nodes to reshape the head
5. Click on body rectangle
6. See all nodes of the rectangle
7. Edit body shape
8. Click on arm lines
9. Edit arm positions
```

## 💡 Advanced Node Editing

### Select Multiple Nodes:
```
1. Press N (Node Editor)
2. Click on a stroke
3. Click a node
4. Shift+Click more nodes
5. All selected nodes highlighted
6. Drag to move them together
```

### Delete Nodes:
```
Method 1 (Quick):
- Press N
- Alt+Click any node → Deleted!

Method 2 (Multiple):
- Press N
- Select nodes with Shift+Click
- Press Delete key
- Or click trash button
```

### Add Nodes:
```
1. Press N
2. Click on a stroke
3. Select 2 adjacent nodes
4. Click + button
5. New node added between them
```

### Simplify Paths:
```
1. Press N
2. Click on a stroke
3. Click ✨ (Simplify) button
4. Path optimized, fewer nodes
```

## 🎨 Visual Guide

### Before Merge:
```
Layer 1: ●───●───●  (Head)
Layer 2: ●───●───●  (Body)
Layer 3: ●───●───●  (Arms)
```

### After Merge:
```
Merged Layer:
  ●───●───●  (Head - editable)
  ●───●───●  (Body - editable)
  ●───●───●  (Arms - editable)
```

### Using Node Editor (N):
```
Click on head:
  ●───●───●  ← All nodes visible
  │   │   │
  └───┴───┘  Can drag any node!

Click on body:
  ●───●───●  ← Different stroke
  │   │   │
  └───┴───┘  Can edit separately!
```

## ⚡ Quick Tips

### Moving Entire Merged Object:
```
✅ Use Select Tool (V)
✅ Click and drag
✅ Everything moves together
```

### Editing Individual Parts:
```
✅ Use Node Editor (N)
✅ Click on specific stroke
✅ Edit just that part
✅ Other parts stay in place
```

### Reshaping Merged Object:
```
1. Press N
2. Click each stroke one by one
3. Edit nodes as needed
4. Build complex shapes!
```

## 🔧 Technical Details

**What's in a Merged Layer:**
```javascript
Merged Layer = {
  name: "Merged Layer",
  paths: [
    { points: [...], color: "red" },    // From Layer 1
    { points: [...], color: "blue" },   // From Layer 2
    { points: [...], color: "green" }   // From Layer 3
  ]
}
```

**Each path is individually editable:**
- Select Tool: Moves all paths together
- Node Editor: Edit each path's nodes separately

## 🎯 Use Cases

### 1. Adjust Character Pose
```
Merge all body parts → Use Node Editor
- Click head → Adjust position
- Click arm → Reshape
- Click leg → Reposition
All parts stay in merged layer!
```

### 2. Fine-tune Complex Drawing
```
Merge all elements → Use Node Editor
- Click outline → Edit shape
- Click details → Adjust nodes
- Click shadows → Reshape
Perfect control over every part!
```

### 3. Create Variations
```
Merge base design → Use Node Editor
- Edit specific strokes
- Create variations
- Keep everything in one layer
Easy to manage!
```

## ✅ Summary

**After merging layers, you can:**

✅ **Select Tool (V):**
- Move entire merged object
- All strokes move together

✅ **Node Editor (N):**
- Click any stroke to see nodes
- Edit individual nodes
- Reshape any part
- Delete/add nodes
- Simplify paths

**Everything works perfectly with merged layers!** 🎨✨

## 🧪 Try It Now

1. Go to http://localhost:5174
2. Merge some layers
3. Press `V` → Move entire object
4. Press `N` → Edit individual nodes
5. Click different strokes → Edit each part!

---

**Your merged layers are fully editable!** 🎉
