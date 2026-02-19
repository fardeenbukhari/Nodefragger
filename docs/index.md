---
layout: home

hero:
  name: "Node Fragger Platform"
  text: "Documentation & Knowledge Base"
  tagline: "Comprehensive docs for the vector animation engine"
  actions:
    - theme: brand
      text: Get Started
      link: /GUIDE
    - theme: alt
      text: View Architecture
      link: /ARCHITECTURE

featured:
  - title: Features
    details: Explore the powerful vector animation tools.
    link: /GUIDE
  - title: Architecture
    details: Deep dive into the React + Canvas engine.
    link: /ARCHITECTURE
  - title: Strategy
    details: Product roadmap and competitive analysis.
    link: /PRODUCT_STRATEGY
---

# Project Overview

# Node Fragger

A **Procreate-inspired** professional digital drawing and frame-based animation web application with a smooth touch-first interface, layered canvas, onion skinning, and real-time playback.

![Node Fragger](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

## ✨ Features

### 🎨 Drawing Tools
- **Brush** - Smooth, pressure-sensitive strokes with interpolation
- **Pencil** - Textured, natural-looking strokes with jitter simulation
- **Eraser** - Object-based erasing (removes entire strokes)
- **Selection Tool** - Lasso selection with move, scale, and rotate (coming soon)

### 📐 Canvas System
- **Defined Canvas Area** - 1920×1080px workspace with visual boundaries
- **Mouse Wheel Zoom** - Zoom in/out centered on cursor (10%-1000%)
- **Pan Controls** - Middle mouse or Shift+drag to navigate
- **Grid System** - Optional 50px alignment grid
- **Zoom Controls** - UI panel with zoom in/out and fit-to-screen
- **DPI Scaling** for high-resolution displays
- **Smooth Stroke Interpolation** using Catmull-Rom splines
- **Pressure Simulation** for non-pen devices
- **Real-time Preview** with low-latency rendering

### 🎬 Animation System
- **Frame-based Animation** (flipbook style)
- **Onion Skinning** with customizable opacity
  - Previous frame: 25% opacity (blue tint)
  - Next frame: 15% opacity (green tint)
- **Timeline** with frame thumbnails
- **Real-time Playback** at 12 FPS (configurable)
- **Loop Animation** support

### 🗂️ Layer System
- **Multiple Layers** per frame
- **Layer Visibility** toggle
- **Layer Locking** to prevent accidental edits
- **Drag-and-Drop Reordering**
- **Duplicate Layers** with all strokes
- **Layer Opacity Control** (coming soon)

### 🎮 Gesture Controls
- **Two-Finger Pan** - Navigate the canvas
- **Pinch Zoom** - Zoom in/out
- **Double Tap** - Undo (coming soon)
- **Three-Finger Swipe** - Redo (coming soon)

### 💾 Project Management
- **Auto-Save** every 30 seconds to localStorage
- **Export as JSON** - Save complete project files
- **Import JSON** - Load saved projects
- **Export Current Frame**:
  - PNG - High-quality raster image
  - SVG - Scalable vector graphics
- **Export All Frames**:
  - PNG Sequence - Numbered image files
  - SVG Sequence - Vector animation frames
- **Export Animation**:
  - GIF - Animated GIF (universal compatibility)
  - WebM - High-quality video (recommended)
  - MP4 - Video format (experimental)
- **Comprehensive Export Modal** - One-click access to all export formats

### ⌨️ Keyboard Shortcuts
**Tools:**
- `B` - Brush tool
- `P` - Pencil tool
- `E` - Eraser tool
- `V` - Selection tool
- `N` - Node Editor (edit vertices)

**History:**
- `Ctrl+Z` - Undo
- `Ctrl+Shift+Z` - Redo

**File:**
- `Ctrl+S` - Save project

**Animation:**
- `A` - Add new frame
- `D` - Duplicate current frame
- `Space` - Play/Pause animation

**Viewport:**
- `Mouse Wheel` - Zoom in/out (centered on cursor)
- `Middle Mouse + Drag` - Pan canvas
- `Shift + Left Click + Drag` - Pan canvas (alternative)

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ultracreate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173` (or the port shown in terminal)

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

### Deploy to Subdirectory

The app is configured to work in **any subdirectory** or at the root:

```bash
# Build the app
npm run build

# Upload dist/ folder to:
# - Root: https://example.com/
# - Subdirectory: https://example.com/ultracreate/
# - Any path: https://example.com/apps/drawing/
```

**Test locally:**
```bash
npm run preview:dist    # Preview at localhost:4173
npm run serve:dist      # Serve at localhost:3000
```

📚 See **SUBDIRECTORY_DEPLOYMENT.md** for detailed deployment guides.


## 🏗️ Architecture

### Tech Stack
- **React 19** - UI framework
- **Canvas API** - High-performance rendering
- **Pointer Events API** - Unified input handling (pen, touch, mouse)
- **Lucide React** - Beautiful icon system
- **Vanilla CSS** - Glassmorphism design with custom properties

### Project Structure
```
src/
├── components/
│   ├── Canvas.jsx          # Main drawing canvas with dual-layer rendering
│   ├── Toolbar.jsx         # Floating toolbar with tools and controls
│   ├── LayersPanel.jsx     # Layer management panel
│   └── Timeline.jsx        # Frame timeline with thumbnails
├── hooks/
│   └── useCanvas.js        # Custom hooks for canvas, gestures, history
├── utils/
│   ├── canvas.js           # Canvas utilities (interpolation, rendering)
│   └── project.js          # Project data management
├── styles/
│   └── index.css           # Complete design system
├── App.jsx                 # Main application component
└── main.jsx                # Entry point
```

### Data Model

```javascript
{
  project: {
    id: "uuid",
    name: "Untitled Project",
    fps: 12,
    frames: [
      {
        id: "uuid",
        layers: [
          {
            id: "uuid",
            name: "Layer 1",
            visible: true,
            locked: false,
            opacity: 1,
            paths: [
              {
                id: "uuid",
                tool: "brush",
                points: [
                  { x: 100, y: 100, pressure: 0.5 }
                ],
                stroke: {
                  color: "#ffffff",
                  width: 4,
                  opacity: 1
                }
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## 🎨 Design Language

### Minimal Dark UI
Inspired by Procreate's professional interface:
- **Dark Background** - Reduces eye strain, focuses on artwork
- **Glassmorphism Panels** - Modern, semi-transparent UI elements
- **Floating Toolbars** - Non-intrusive, always accessible
- **Subtle Animations** - Spring transitions for natural feel
- **Touch-Optimized** - Large hit targets, gesture support

### Color Palette
- Canvas: `#1a1a1a`
- Panels: `rgba(30, 30, 35, 0.85)` with blur
- Accent: `#5078ff` (vibrant blue)
- Success: `#4ade80` (green)
- Danger: `#f87171` (red)

## 🔧 Advanced Features

### Stroke Interpolation
Uses **Catmull-Rom splines** for smooth, natural-looking curves:
- Reduces jitter from raw input
- Maintains drawing intent
- Configurable tension parameter

### Pressure Simulation
For devices without pen pressure:
- **Velocity-based** pressure calculation
- Faster strokes = lighter pressure
- Natural, organic feel

### Stroke Simplification
Uses **Douglas-Peucker algorithm**:
- Reduces point count while maintaining shape
- Improves performance
- Smaller file sizes

### Performance Optimizations
- **Dual-layer Canvas** - Separate overlay for current stroke
- **Debounced Renders** - Prevents excessive redraws
- **Point Simplification** - Reduces memory usage
- **RequestAnimationFrame** - Smooth 60fps rendering

## 📱 Mobile Support

Fully optimized for touch devices:
- **Responsive Layout** - Adapts to screen size
- **Touch Events** - Native touch handling
- **Gesture Recognition** - Multi-touch support
- **Viewport Lock** - Prevents unwanted scrolling
- **PWA Ready** - Can be installed as an app

## 🔒 Privacy & Offline

- **No Backend** - Everything runs in the browser
- **Local Storage** - All data saved locally
- **Offline Capable** - Works without internet
- **No Tracking** - Zero analytics or telemetry

## 🛣️ Roadmap

- [ ] Selection tool with transform controls
- [ ] Blend modes for layers
- [ ] GIF export for animations
- [ ] Custom brush textures
- [ ] Gradient and fill tools
- [ ] Text tool
- [ ] Shape tools (rectangle, circle, line)
- [ ] Color palette management
- [ ] Reference image import
- [ ] Symmetry mode
- [ ] Perspective guides
- [ ] Cloud sync (optional)

### 🚀 Node Fragger Exclusives (Vs Traditional Tools)
Features that set Node Fragger apart from After Effects:
- [ ] **Interactive Web Exports**: Export animations as lightweight JavaScript runtimes where physics remains active for the end-user.
- [ ] **Logic Nodes & Event Triggers**: visual programming to make animations responsive (e.g., "On Click -> Explode", "On Hover -> Glow").
- [ ] **Direct React/Vue Component Export**: Generate ready-to-use `<NodeFraggerAnimation />` components.
- [ ] **Real-time Multiplayer Physics**: Collaborative whiteboard where multiple users can throw objects at each other in real-time.
- [ ] **Code-Driven Parameters**: Expose animation variables (gravity, bounce) to external CSS/JS control.
- [ ] **Infinite Canvas**: Unbounded workspace for non-linear storytelling.
- [ ] **Git-Friendly Project Files**: All projects are saved as human-readable JSON, making version control and diffing possible (unlike AE's binary files).
- [ ] **Headless Personalization Engine**: Run Node Fragger on a server to render thousands of personalized video variations (e.g., "Happy Birthday [User]") via API.
- [ ] **Game Engine Bridge**: Export physics scenes directly to Unity/Godot as prefabs with colliders and joints intact, not just sprites.
- [ ] **AI-Assisted Physics**: "Sketch-to-Physics" recognition where drawing a coil automatically becomes a spring constraint.
- [ ] **DOM Element Physics**: Embed live HTML elements (iframes, buttons, inputs) directly into the physics scene; imagine a YouTube video bouncing off a gravity wall.
- [ ] **NPM Plugin Architecture**: Extend the editor's capabilities using standard Node.js packages (e.g., import `d3` for data visualization animations).
- [ ] **Audio-Reactive Constraints**: Bind physics properties (stiffness, gravity, restitution) to audio frequencies (beats make springs tighter).
- [ ] **Hot-Reload Design Tokens**: Connect to your product's design system; changing a color value in code instantly updates all assets in the editor.
- [ ] **Generative Scripting Console**: Built-in JS console (like p5.js) to generate thousands of vector shapes or physics bodies loop-programmatically.
- [ ] **SVG Auto-Rigging**: Import a static SVG character and automatically generate bone constraints and joints based on layer hierarchy.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Inspired by **Procreate** - The gold standard for digital art on iPad
- Built with modern web technologies for maximum performance
- Designed for artists, by developers who care about UX

---

**Made with ❤️ for digital artists everywhere**

🎨 **Start creating now:** `npm run dev`

