# 🎯 Node Control Manager - Quick Reference

## What Is It?
A powerful toolset for managing nodes (points) on your strokes. Add, delete, and optimize nodes with precision!

## How to Access
1. Press **`N`** (Node Editor tool)
2. Click on any stroke
3. The **Node Control Manager** toolbar appears

## The 4 Controls

### 1. ➕ Add Node
**Button**: First + icon  
**Requirement**: Select 2 adjacent nodes

```
Steps:
1. Click a node
2. Shift+Click the next node
3. Click + button
4. New node appears between them
```

### 2. ➕➕ Subdivide
**Button**: Bold ++ icon  
**Effect**: Doubles node count

```
Steps:
1. Select any path
2. Click ++ button
3. All segments get midpoints
Result: 50 nodes → 99 nodes
```

### 3. 🗑️ Delete Nodes
**Button**: Trash icon (red)  
**Requirement**: Select at least 1 node

```
Steps:
1. Click nodes to select (Shift for multiple)
2. Click trash button
3. Selected nodes removed
```

### 4. ✨ Simplify
**Button**: Sparkles icon  
**Effect**: Reduces node count intelligently

```
Steps:
1. Select any path
2. Click ✨ button
3. Path optimized automatically
Result: 150 nodes → 35 nodes (typical)
```

## Visual Guide

```
Node Control Manager Toolbar:
┌─────────────────────────────────────┐
│  +  │  ++ │  │  🗑️  │  ✨  │  │  ×  │
│ Add │ Sub │  │ Del │ Sim │  │Close│
└─────────────────────────────────────┘

Info Panel (below toolbar):
┌──────────────────────────────────────┐
│ 🔵 2 nodes selected │ Total: 45 nodes│
└──────────────────────────────────────┘
```

## Common Workflows

### Refine a Curve
```
1. Press N
2. Click path
3. Select 2 nodes where you want detail
4. Click + to add node
5. Drag new node to shape curve
```

### Clean Up Hand-Drawn Stroke
```
1. Press N
2. Click messy path
3. Click ✨ (Simplify)
4. Path cleaned up automatically
```

### Add Detail to Entire Path
```
1. Press N
2. Click path
3. Click ++ (Subdivide)
4. Now you have 2x nodes to work with
```

### Remove Unnecessary Detail
```
1. Press N
2. Click path
3. Select unwanted nodes (Shift+Click)
4. Click 🗑️ (Delete)
```

## Tips

✅ **DO:**
- Simplify before animating
- Add nodes only where needed
- Save before major changes (Ctrl+S)
- Use Undo if you make mistakes (Ctrl+Z)

❌ **DON'T:**
- Over-subdivide (causes lag)
- Delete all nodes (use path delete instead)
- Simplify too many times (may lose detail)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `N` | Node Editor |
| Click | Select node |
| Shift+Click | Select multiple |
| Ctrl+Z | Undo |
| Ctrl+S | Save |

## Button States

| Icon | State | Meaning |
|------|-------|---------|
| ➕ (bright) | Enabled | 2 adjacent nodes selected |
| ➕ (dim) | Disabled | Wrong selection |
| 🗑️ (red) | Active | Nodes selected |
| 🗑️ (gray) | Inactive | No selection |
| ➕➕ | Always on | Works on any path |
| ✨ | Always on | Works on any path |

## Troubleshooting

**+ button disabled?**
→ Select exactly 2 adjacent nodes

**Can't delete nodes?**
→ You selected all nodes (not allowed)

**Simplify removed too much?**
→ Press Ctrl+Z to undo

**Path looks weird after subdivide?**
→ Normal! Drag nodes to reshape

---

**Quick Tip**: Start with Simplify (✨) to clean up, then Add Nodes (+) where you need detail!

Press `N` and try it now! 🎯
