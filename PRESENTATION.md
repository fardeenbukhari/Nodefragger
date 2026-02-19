# Node Fragger - Feature Overview

Welcome to **Node Fragger**, a professional-grade vector animation studio designed for high-performance web-based content creation. This guide covers every function and feature available in the application.

---

## 1. Interface Overview

The workspace is divided into four main areas:
1.  **Toolbar (Left)**: Contains all drawing and manipulation tools.
2.  **Canvas (Center)**: The infinite workspace where you create your content.
3.  **Timeline (Bottom)**: Manages frames, playback, and animation timing.
4.  **Properties Panel (Right)**: Context-aware settings for tools and selected objects.

---

## 2. Drawing Tools 🎨

Located on the **Left Toolbar**.

| Icon | Tool Name | Shortcut | Description |
| :--- | :--- | :--- | :--- |
| <img src="https://lucide.dev/icons/move" width="16"/> | **Select Tool** | `Ctrl+V` | **Move, Scale, Rotate**. Click to select objects. Drag to marquee select. Use corner handles to resize. |
| <img src="https://lucide.dev/icons/brush" width="16"/> | **Brush Tool** | `Ctrl+B` | **Freehand Drawing**. Creates smooth pressure-sensitive paths. Settings: *Size, Opacity, Smoothing*. |
| <img src="https://lucide.dev/icons/pen-tool" width="16"/> | **Pen Tool** | `P` | **Precision Curve Drawing**. Click to add points. Click & Drag to create Bezier curves. |
| <img src="https://lucide.dev/icons/eraser" width="16"/> | **Eraser** | `Ctrl+E` | **Remove Objects**. Click or drag over objects to delete them. |
| <img src="https://lucide.dev/icons/paint-bucket" width="16"/> | **Fill Tool** | `F` | **Fill Shapes**. Click inside a closed shape to fill it with the current color. |
| <img src="https://lucide.dev/icons/circle" width="16"/> | **Circle** | `C` | **Draw Circles/Ovals**. Hold `Shift` for a perfect circle. |
| <img src="https://lucide.dev/icons/square" width="16"/> | **Rectangle** | `R` | **Draw Rectangles/Squares**. Hold `Shift` for a perfect square. |
| <img src="https://lucide.dev/icons/circle-dot" width="16"/> | **Node Editor** | `Ctrl+N` | **Vertex Editing**. Move individual points of a path to reshape it. |
| <img src="https://lucide.dev/icons/route" width="16"/> | **Curve Tool** | - | **Draw Smooth Curves**. Creates mathematically smooth curves automatically. |
| <img src="https://lucide.dev/icons/type" width="16"/> | **Text Tool** | `Ctrl+T` | **Add Text**. Click to type. Supports Font Family, Size, and Alignment. |
| <img src="https://lucide.dev/icons/shapes" width="16"/> | **Icon Library** | - | **Insert Assets**. Browse and insert pre-made vector icons (Arrows, Symbols, etc.). |

---

## 3. Object Properties ⚙️

Located on the **Right Panel** (when an object is selected).

### **Appearance**
*   **Color**: Choose stroke color via Color Picker or Hex Code.
*   **Size**: Adjust stroke width (0.1px - 100px).
*   **Opacity**: Adjust transparency (0% - 100%).
*   **Neon Glow**: Add a glowing aura effect to lines.

### **Text Settings** (Text Objects Only)
*   **Edit Content**: Update text in the text area.
*   **Font Family**: Choose from Inter, Arial, Times New Roman, etc.
*   **Alignment**: Left, Center, or Right align.

### **Arrange**
*   **Z-Index Control**:
    *   `Front`: Bring to very top.
    *   `Forward`: Move up one level.
    *   `Backward`: Move down one level.
    *   `Back`: Send to very bottom.

### **Rotation & Pivot**
*   **Set Origin**: Click a specific vertex to set it as the center of rotation.
*   **Reset Origin**: Return rotation center to the object's geometric center.

### **Physics** ⚛️
Turn your drawings into physical objects!
*   **Physics Type**:
    *   `None`: Static object.
    *   `Rigid Body`: Solid object that falls and collides.
    *   `Fluid`: Object breaks into liquid particles.
    *   `Soft Body`: Object deforms (squishes) on impact.
*   **Start Delay**: Number of frames to wait before physics activates (gravity takes hold).

---

## 4. Animation Timeline 🎬

Located at the **Bottom**.

### **Frame Controls**
*   **Navigation**: Go to Previous/Next Frame (`<` / `>`).
*   **Add Frame** (`+`): Create a new blank frame.
*   **Duplicate Frame** (Copy Icon): Clone the current frame (Shortcut: `D` or `Ctrl+D`).
*   **Delete Frame** (Trash Icon): Remove the current frame.
*   **Clear All**: Reset the entire animation project.

### **Playback**
*   **Play/Pause** (`Spacebar`): View your animation.
*   **Smart Morph** (Sparkles Icon): **Auto-Generate In-Betweens**.
    *   Select two frames with similar drawings.
    *   Click Smart Morph to automatically generate intermediate frames for smooth motion.
    *   Supports "Growing Line" (drawing on) effects.

### **Onion Skinning**
*   Visualize the **Previous Frame** (faint red) and **Next Frame** (faint green) to help you draw consistent motion.

---

## 5. Advanced Motion Features 🚀

### **Motion Paths**
Make objects follow a drawn line automatically.
1.  Select an object.
2.  Select a path (line/curve) to serve as the trajectory.
3.  Click **"Follow Path"** in the properties panel.
4.  **Options**:
    *   **Duration**: How many frames the movement takes.
    *   **Alignment**:
        *   `Center`: Object centered on path.
        *   `Top`: Object hangs *below* the path.
        *   `Bottom`: Object sits *on top* of the path.
    *   **Rotate Along Path**: Object turns to face the direction of travel.
    *   **Stagger**: If multiple objects are selected, delay their start times for a "following" effect.

### **Camera System** 🎥
*   **Pan/Zoom**: Use `Space + Drag` to pan, `Scroll` to zoom.
*   **Camera Lock**: Record camera movements as part of the animation.
    *   Enable Camera Lock in the menu.
    *   Move the viewport on specific frames. The camera will animate between these positions.

---

## 6. Menu Bar Functions

### **File**
*   **New Project**: Start fresh.
*   **Open Project**: Load a `.nodefragger` project file.
*   **Save Project**: Save work as `.nodefragger`.
*   **Import Image**: Add reference images or textures.
*   **Export**: Render animation as:
    *   `JSON` (Data)
    *   `PNG Sequence` (High Quality)
    *   `GIF` (Web Ready)
    *   `MP4 / WebM` (Video)

### **Edit**
*   **Undo/Redo**: Infinite history.
*   **Preferences**:
    *   **Smooth Interpolation**: Enable high-framerate playback (60fps) even for low-framerate (12fps) animations.
    *   **Theme**: Toggle Dark/Light mode.

### **Physics**
*   **Interactive Mode**: Toggle real-time gravity simulation in the canvas to test physics settings.

---

## 7. Keyboard Shortcuts Reference

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Z` | Undo |
| `Ctrl + Shift + Z` | Redo |
| `Ctrl + D` | Duplicate Frame |
| `Space` | Play / Pause |
| `Space + Drag` | Pan Viewport |
| `Alt + Scroll` | Zoom Timeline |
| `Ctrl + B` | Brush Tool |
| `Ctrl + V` | Select Tool |
| `Ctrl + E` | Eraser Tool |
| `Ctrl + N` | Node Editor |
| `<` / `>` | Prev / Next Frame |
