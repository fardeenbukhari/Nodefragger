# Node Control Manager - User Guide

## Overview
The **Node Control Manager** is a powerful feature in the Node Editor tool that allows you to add, delete, and optimize nodes (points) on your strokes. This gives you precise control over the shape and complexity of your paths.

## Accessing the Node Control Manager

1. **Select a path**: Press `N` to activate the Node Editor tool
2. **Click on a stroke** to select it
3. The **Node Control Manager** toolbar appears above the info panel

## Features

### 🎯 Node Information Panel
Shows real-time information about your selection:
- **Selected nodes count**: "2 nodes selected"
- **Total nodes**: "Total: 45 nodes"
- **Selection hints**: "Click nodes to select • Shift+Click for multiple"

### ➕ Add Node Between Selected
**Icon**: Plus (+)  
**Requirement**: Select exactly 2 adjacent nodes

**How to use:**
1. Click on a node to select it
2. Shift+Click on an adjacent node
3. Click the **Add Node** button (first plus icon)
4. A new node appears at the midpoint between the two selected nodes

**Use cases:**
- Add detail to a specific area of your stroke
- Create sharper corners
- Refine curves

### ➕➕ Subdivide All Segments
**Icon**: Bold Plus (++)  
**Requirement**: Path must have at least 2 nodes

**How to use:**
1. Select a path (no need to select specific nodes)
2. Click the **Subdivide** button (second plus icon with bold stroke)
3. All segments are subdivided, doubling the node count

**Use cases:**
- Increase overall path resolution
- Prepare for detailed editing
- Create smoother curves

**Example:**
```
Before: 10 nodes → After: 19 nodes
Before: 50 nodes → After: 99 nodes
```

### 🗑️ Delete Selected Nodes
**Icon**: Trash can (red when active)  
**Requirement**: At least 1 node selected

**How to use:**
1. Click on nodes to select them (Shift+Click for multiple)
2. Click the **Delete** button (trash icon)
3. Selected nodes are removed from the path

**Safety features:**
- Cannot delete all nodes (path must have at least 1 node)
- Shows alert if you try to delete all nodes
- Suggests deleting the entire path instead

**Use cases:**
- Remove unnecessary detail
- Simplify complex paths
- Fix mistakes in node placement

### ✨ Simplify Path
**Icon**: Sparkles (✨)  
**Algorithm**: Douglas-Peucker simplification

**How to use:**
1. Select a path with many nodes
2. Click the **Simplify** button (sparkles icon)
3. The path is automatically simplified while maintaining its shape

**How it works:**
- Uses the Douglas-Peucker algorithm
- Default tolerance: 2 pixels
- Removes nodes that don't significantly affect the shape
- Preserves the overall appearance

**Results:**
```
Before: 150 nodes → After: 35 nodes (typical)
File size reduction: ~75%
Visual quality: Maintained
```

**Use cases:**
- Optimize file size
- Improve performance
- Clean up hand-drawn strokes
- Reduce complexity for animation

## Workflow Examples

### Example 1: Refining a Curve
```
1. Draw a rough circle with the Brush tool
2. Press N to activate Node Editor
3. Click on the circle to select it
4. Click Simplify (✨) to clean up the path
5. Select two adjacent nodes where you want more detail
6. Click Add Node (+) to insert a point
7. Drag the new node to refine the curve
```

### Example 2: Creating a Sharp Corner
```
1. Select a smooth curve
2. Press N for Node Editor
3. Select two nodes where you want the corner
4. Click Add Node (+) to insert a midpoint
5. Drag the new node outward to create an angle
6. Repeat if needed for sharper corners
```

### Example 3: Optimizing for Animation
```
1. Draw detailed character outline (200+ nodes)
2. Press N for Node Editor
3. Click on the path
4. Click Simplify (✨) multiple times if needed
5. Result: Cleaner path with 50-80 nodes
6. Easier to animate and better performance
```

### Example 4: Adding Detail to Specific Area
```
1. Select a path with a flat section
2. Press N for Node Editor
3. Click Subdivide (++) to double node count
4. Select and delete nodes in areas that don't need detail
5. Keep extra nodes only where you need precision
```

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Activate Node Editor | `N` |
| Select node | Click |
| Select multiple nodes | Shift+Click |
| Deselect all | Click empty space |
| Undo | Ctrl+Z |
| Redo | Ctrl+Shift+Z |

## Tips & Best Practices

### 💡 Node Count Guidelines
- **Simple shapes**: 10-30 nodes
- **Detailed illustrations**: 50-150 nodes
- **Complex paths**: 150-300 nodes
- **Avoid**: 500+ nodes (performance issues)

### 🎨 When to Add Nodes
- ✅ Creating sharp corners
- ✅ Adding detail to specific areas
- ✅ Refining curves
- ✅ Preparing for complex transformations

### 🗑️ When to Delete Nodes
- ✅ Path looks jagged or noisy
- ✅ Too many nodes for smooth animation
- ✅ File size is too large
- ✅ Performance is slow

### ✨ When to Simplify
- ✅ After hand-drawing with mouse/tablet
- ✅ Before exporting
- ✅ When animating (smoother motion)
- ✅ When file size matters

### ⚠️ Warnings
- **Don't over-simplify**: You might lose important details
- **Test after simplifying**: Check if the shape still looks good
- **Save before major changes**: Use Ctrl+S frequently
- **Undo is your friend**: Ctrl+Z if you make a mistake

## Technical Details

### Douglas-Peucker Algorithm
The simplify function uses the Douglas-Peucker algorithm:
1. Finds the point farthest from the line between start and end
2. If distance > tolerance (2px), recursively simplify both halves
3. If distance ≤ tolerance, keep only start and end points
4. Results in optimal node reduction while preserving shape

### Node Addition
- New nodes are placed at the exact midpoint
- Pressure is averaged between the two nodes
- Works only with adjacent nodes (prevents gaps)

### Node Deletion
- Maintains path continuity
- Prevents deletion of all nodes
- Automatically deselects after deletion

## Troubleshooting

**Problem: "Add Node" button is disabled**
- **Solution**: Select exactly 2 adjacent nodes
- **Cause**: Either wrong number of nodes selected, or nodes aren't adjacent

**Problem: Can't delete nodes**
- **Solution**: Make sure you haven't selected all nodes
- **Cause**: System prevents deleting all nodes to maintain path integrity

**Problem: Simplify removes too much detail**
- **Solution**: The tolerance is fixed at 2px. Undo (Ctrl+Z) and manually delete nodes instead
- **Future**: Adjustable tolerance slider coming soon

**Problem: Path looks different after simplifying**
- **Solution**: Undo and try manual node deletion for more control
- **Cause**: Tolerance might be too high for your specific path

## Performance Notes

- **Subdivide**: Doubles node count, may slow down with very complex paths
- **Simplify**: Fast even on paths with 500+ nodes
- **Add/Delete**: Instant, no performance impact

## Future Enhancements

Planned features:
- [ ] Adjustable simplify tolerance slider
- [ ] Smooth nodes (convert corners to curves)
- [ ] Align nodes (horizontal/vertical)
- [ ] Distribute nodes evenly
- [ ] Convert nodes to curves (Bezier handles)
- [ ] Batch operations on multiple paths
- [ ] Node snapping to grid
- [ ] Symmetry tools

---

**Master your paths with precise node control!** 🎯✨
