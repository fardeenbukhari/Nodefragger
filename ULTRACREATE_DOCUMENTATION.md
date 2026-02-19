# UltraCreate - Complete Software Documentation

## Overview
UltraCreate is a professional-grade vector animation and drawing application designed for web browsers. It combines powerful vector illustration tools with advanced animation capabilities, including physics simulations and AI-assisted morphing.

---

## 🎨 Drawing & Creation Tools

### 1. **Brush Tool**
   - Freehand vector drawing with pressure sensitivity simulation.
   - Customizable size, opacity, and color.
   - **Neon Glow**: Add a specialized glow effect to strokes for a futuristic look.

### 2. **Pen Tool**
   - Precise Bezier curve creation.
   - Click-to-place points for accurate path definitions.

### 3. **Curve Tool**
   - Simplified curve generator for creating smooth arcs and flowing lines easily.

### 4. **Shape Tools**
   - **Circle**: Quickly create perfect circles or ellipses.
   - **Icon Library**: Insert pre-defined vector icons/shapes from a built-in library.

### 5. **Text Tool**
   - Add vector text to your canvas.
   - Fully scalable and editable like any other path.

### 6. **Fill Tool**
   - Smart flood fill for enclosed vector areas.

### 7. **Eraser**
   - Remove parts of paths or entire objects with intuition.

---

## 🛠️ Editing & Manipulation

### **Select Tool**
   - **Transform**: Move, Scale, and Rotate selected objects.
   - **Marquee Selection**: Click and drag to select multiple objects.
   - **Grouping**: Join multiple paths into a single object or separate them.
   - **Snapping**: Smart guides to align objects to the canvas center or other objects.

### **Node Editor**
   - Deep dive into path structure.
   - Move individual points/nodes.
   - Adjust control handles for Bezier curves.
   - Delete specific nodes to refine shapes.

### **Object Properties Panel**
   - **Appearance**: Real-time adjustment of Stroke Width, Color, Opacity.
   - **Arrangement**: Control Z-index (Bring to Front, Send to Back, etc.).
   - **Actions**: Quick access to Join, Separate, Clone, and Delete.
   - **Physics Properties**: Toggle "Fluid" or "Soft Body" states for specific objects.

---

## 🎬 Animation System

### **Timeline**
   - **Keyframe-based Animation**: Classic frame-by-frame workflow.
   - **Layers**: Organize content into overlapping layers. Lock or hide layers as needed.
   - **Management**: Add, Duplicate, Delete, or Reorder frames and layers.

### **Smart Morph (Auto-Tweening)**
   - Automatically generates intermediate frames between two keyframes.
   - Uses advanced path interpolation to morph one shape into another smoothly.

### **Motion Path System**
   - **Follow Path**: Select objects and a curve, then generate an animation of them following the line.
     - **Modes**: Move as Group or Individual Objects.
     - **Stagger**: Add delays for trail/snake effects.
     - **Rotate**: Auto-orient objects to the path direction.
   - **Assign Motion Path**: Permanently link an object to a specific motion path for batch animation.

### **Onion Skinning**
   - View faint overlays of previous and next frames to guide your animation timing and spacing.

### **Physics Engine**
   - **Real-time Simulation**: Objects fall and collide based on gravity and boundaries.
   - **Interactive**: Drag and throw objects while the simulation runs.
   - **Types**:
     - **Rigid Bodies**: Solid objects that bounce.
     - **Soft Bodies**: Deformable jelly-like objects.
     - **Fluids**: Objects that break apart into droplets.
   - **Motion Trails**: Visualize movement paths during simulation.

---

## 💾 Project Management

### **Creative Hub**
   - Central dashboard to view all your local projects.
   - Create new projects or load existing ones.
   - **.FAR File Format**: Proprietary JSON-based file format for saving/loading full projects with all layer/frame data.

### **Settings**
   - **Canvas Configuration**: Resize canvas (presets like 1080p, 4K, Mobile) and change background color.
   - **UI Modes**: Switches for "Desktop" or "Touch/Mobile" optimized interfaces.

---

## 📤 Export Options

UltraCreate supports a wide range of export formats for various use cases:

| Format | Type | Use Case |
| :--- | :--- | :--- |
| **PNGSequence** | Image | High-quality frame export for compositing in video editors. |
| **SVG** | Vector | Scalable vector graphics for web or print (Single frame or all frames). |
| **GIF** | Animation | Quick sharing on web/social media. |
| **MP4** | Video | Standard video format for publishing. |
| **WebM** | Video | High-efficiency video for web usage. |
| **JSON** | Data | Raw project data export. |

---

## ⌨️ Shortcuts Cheat Sheet

- **V**: Select Tool
- **B**: Brush Tool
- **P**: Pen Tool
- **E**: Eraser Tool
- **N**: Node Editor
- **T**: Text Tool
- **Ctrl + Z**: Undo
- **Ctrl + Y**: Redo
- **Space**: Play/Pause Animation
