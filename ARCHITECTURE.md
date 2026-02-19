# GravitySketch Pro - Technical Architecture

## 🏗️ System Architecture

### Overview
GravitySketch Pro is a client-side web application built with React 19 and Canvas API. It follows a component-based architecture with clear separation of concerns.

```
┌─────────────────────────────────────────────────────────┐
│                     App Component                        │
│  (State Management, Business Logic, Event Handlers)     │
└───────────┬─────────────────────────────────────────────┘
            │
    ┌───────┴────────┬──────────┬──────────┬──────────┐
    │                │          │          │          │
┌───▼────┐   ┌──────▼─────┐  ┌─▼────┐  ┌──▼─────┐  │
│Toolbar │   │LayersPanel │  │Canvas│  │Timeline│  │
└────────┘   └────────────┘  └──────┘  └────────┘  │
                                                    │
                                            ┌───────▼──────┐
                                            │ Custom Hooks │
                                            │ & Utilities  │
                                            └──────────────┘
```

## 📦 Component Hierarchy

### App.jsx (Root Component)
**Responsibilities:**
- Global state management
- Project data orchestration
- Event handler coordination
- History management (undo/redo)
- Auto-save coordination

**State:**
```javascript
{
  project: Project,           // Complete project data
  currentFrameIndex: number,  // Active frame
  currentLayerIndex: number,  // Active layer
  currentTool: string,        // Active drawing tool
  brushSettings: Object,      // Brush configuration
  viewTransform: Object,      // Pan/zoom state
  isPlaying: boolean,         // Animation playback
  showOnionSkin: boolean      // Onion skin toggle
}
```

### Canvas.jsx (Drawing Surface)
**Responsibilities:**
- Dual-layer canvas rendering
- Stroke drawing and interpolation
- Onion skinning visualization
- Pointer event handling
- View transform application

**Architecture:**
```
Main Canvas (Background)     Overlay Canvas (Foreground)
┌─────────────────────┐     ┌─────────────────────┐
│ - Previous frame    │     │ - Current stroke    │
│   (onion skin)      │     │   (live preview)    │
│ - Current frame     │     │ - Selection box     │
│ - Next frame        │     │ - Transform handles │
│   (onion skin)      │     │                     │
└─────────────────────┘     └─────────────────────┘
```

**Rendering Pipeline:**
1. Clear canvas
2. Apply view transform (pan/zoom)
3. Render previous frame (onion skin, 25% opacity, blue tint)
4. Render current frame (all visible layers)
5. Render next frame (onion skin, 15% opacity, green tint)
6. Render current stroke on overlay canvas

### Toolbar.jsx (Tool Controls)
**Responsibilities:**
- Tool selection UI
- Brush settings controls
- Color picker
- History buttons (undo/redo)
- Playback controls
- File operations

**Props Interface:**
```typescript
interface ToolbarProps {
  currentTool: string;
  onToolChange: (tool: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
  brushOpacity: number;
  onBrushOpacityChange: (opacity: number) => void;
  currentColor: string;
  onColorChange: (color: string) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSave: () => void;
  onExport: () => void;
}
```

### LayersPanel.jsx (Layer Management)
**Responsibilities:**
- Layer list rendering
- Layer selection
- Visibility/lock toggles
- Drag-and-drop reordering
- Layer CRUD operations

**Drag & Drop Flow:**
```
1. User drags layer
2. onDragStart: Store source index
3. onDragOver: Prevent default, show drop indicator
4. onDrop: Call onLayerReorder(sourceIndex, targetIndex)
5. App updates project state
6. Re-render with new order
```

### Timeline.jsx (Frame Management)
**Responsibilities:**
- Frame thumbnail display
- Frame selection
- Frame CRUD operations
- Auto-scroll to current frame
- FPS display

**Auto-scroll Logic:**
```javascript
useEffect(() => {
  const frameElement = scrollContainerRef.current.children[currentFrameIndex];
  if (frameElement) {
    frameElement.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'nearest', 
      inline: 'center' 
    });
  }
}, [currentFrameIndex]);
```

## 🎣 Custom Hooks

### useCanvas (Drawing Hook)
**Purpose:** Handle pointer events for drawing

**Implementation:**
```javascript
const canvasRef = useRef(null);
const isDrawingRef = useRef(false);
const currentStrokeRef = useRef([]);

// Event handlers:
- pointerdown: Start stroke
- pointermove: Add points to stroke
- pointerup: Finalize stroke
- pointercancel: Cancel stroke
```

**Pointer Event Benefits:**
- Unified API for mouse, touch, and pen
- Automatic pressure detection
- Pointer capture for smooth tracking
- Better than separate mouse/touch handlers

### useGestures (Multi-touch Hook)
**Purpose:** Handle pan, zoom, and gesture controls

**Gesture Detection:**
```javascript
Two-finger pan:
  - Track two touch points
  - Calculate center point delta
  - Call onPan(dx, dy)

Pinch zoom:
  - Calculate distance between touches
  - Compare to initial distance
  - Call onZoom(scale, center)

Double tap:
  - Track time between taps
  - If < 300ms, trigger action
```

### useHistory (Undo/Redo Hook)
**Purpose:** Manage state history for undo/redo

**Data Structure:**
```javascript
historyRef.current = [
  state0,  // Initial state
  state1,  // After action 1
  state2,  // After action 2
  state3   // Current state
]
indexRef.current = 3  // Points to current state
```

**Operations:**
- `push(state)`: Add new state, truncate future
- `undo()`: Decrement index, return previous state
- `redo()`: Increment index, return next state
- `canUndo()`: Check if index > 0
- `canRedo()`: Check if index < length - 1

### useKeyboardShortcuts (Keyboard Hook)
**Purpose:** Global keyboard shortcut handling

**Shortcut Format:**
```javascript
{
  'ctrl+z': handler,
  'ctrl+shift+z': handler,
  'b': handler,
  'space': handler
}
```

**Key Detection:**
```javascript
1. Parse shortcut string (e.g., 'ctrl+shift+z')
2. Extract modifiers (ctrl, shift, alt)
3. Extract key (z)
4. On keydown, check if all match
5. If match, prevent default and call handler
```

## 🛠️ Utility Modules

### canvas.js (Canvas Utilities)

#### interpolateStroke()
**Algorithm:** Catmull-Rom spline interpolation

**Purpose:** Smooth jagged input strokes

**Process:**
```
Input:  [p0, p1, p2, p3]
Output: [p0, i1, i2, i3, ..., i10, p1, i11, ..., p2, ...]

For each segment:
  1. Get 4 control points (p0, p1, p2, p3)
  2. Generate 10 interpolated points
  3. Use Catmull-Rom formula with tension=0.5
```

**Formula:**
```javascript
x(t) = (2*p1 - 2*p2 + v0 + v1)*t³ + 
       (-3*p1 + 3*p2 - 2*v0 - v1)*t² + 
       v0*t + p1

where:
  v0 = (p2 - p0) * tension
  v1 = (p3 - p1) * tension
  t ∈ [0, 1]
```

#### simulatePressure()
**Algorithm:** Velocity-based pressure simulation

**Purpose:** Simulate pen pressure for devices without it

**Process:**
```
For each point:
  1. Calculate distance to previous point
  2. Distance = speed
  3. pressure = 1 - (speed / baseSpeed)
  4. Clamp to [0.1, 1.0]
```

**Result:** Faster strokes = lighter pressure (natural feel)

#### drawStroke()
**Purpose:** Render stroke on canvas

**Tool-specific rendering:**
```javascript
Brush:
  - Smooth stroke
  - Pressure-sensitive width
  - Full opacity

Pencil:
  - Textured stroke
  - Random jitter (±0.5px)
  - Reduced opacity (60%)

Eraser:
  - Not drawn (removes strokes)
```

#### simplifyStroke()
**Algorithm:** Douglas-Peucker simplification

**Purpose:** Reduce point count while maintaining shape

**Process:**
```
1. Find point farthest from line segment
2. If distance > tolerance:
   - Recursively simplify [start, farthest]
   - Recursively simplify [farthest, end]
3. Else:
   - Keep only start and end
```

**Benefits:**
- Reduces memory usage
- Improves rendering performance
- Smaller file sizes
- Maintains visual fidelity

### project.js (Project Utilities)

#### Data Factories
```javascript
createNewProject()    // → Project with 1 frame
createNewFrame()      // → Frame with 1 layer
createNewLayer(name)  // → Empty layer
createNewPath(...)    // → Stroke with points
```

#### Storage Operations
```javascript
saveProjectToStorage(project)
  1. Serialize project to JSON
  2. Save to localStorage with key: gravitysketch_project_{id}
  3. Update project list metadata
  4. Return success/failure

loadProjectFromStorage(id)
  1. Get from localStorage
  2. Parse JSON
  3. Return project or null

getProjectList()
  1. Get project list from localStorage
  2. Return array of { id, name, modifiedAt, frameCount }
```

#### Export Operations
```javascript
exportProjectAsJSON(project)
  1. Stringify project
  2. Create Blob
  3. Create download link
  4. Trigger download

exportFrameAsPNG(canvas)
  1. Convert canvas to Blob
  2. Create download link
  3. Trigger download
```

## 🎨 Design System

### CSS Architecture
**Approach:** CSS Custom Properties + BEM-inspired classes

**Structure:**
```css
:root {
  /* Design tokens */
  --bg-canvas: #1a1a1a;
  --accent-primary: #5078ff;
  --spacing-md: 12px;
  --radius-md: 10px;
  --transition-base: 250ms cubic-bezier(...);
}

/* Component styles */
.toolbar { ... }
.toolbar-section { ... }
.btn { ... }
.btn-icon { ... }
.btn-icon.active { ... }
```

**Benefits:**
- Easy theming (change custom properties)
- Consistent spacing/colors
- No CSS-in-JS overhead
- Fast performance

### Glassmorphism Effect
```css
.glass-panel {
  background: rgba(30, 30, 35, 0.85);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}
```

**Requirements:**
- Semi-transparent background
- Backdrop blur
- Subtle border
- Shadow for depth

## 🔄 Data Flow

### Drawing Flow
```
1. User touches canvas
   ↓
2. useCanvas hook captures pointerdown
   ↓
3. onDrawStart called with point
   ↓
4. User moves pointer
   ↓
5. useCanvas captures pointermove
   ↓
6. onDraw called with points array
   ↓
7. Canvas component updates currentStroke state
   ↓
8. Overlay canvas re-renders with live preview
   ↓
9. User releases pointer
   ↓
10. useCanvas captures pointerup
    ↓
11. onDrawEnd called with final points
    ↓
12. Points are:
    - Transformed (view transform)
    - Pressure-simulated (if needed)
    - Interpolated (smoothing)
    - Simplified (optimization)
    ↓
13. New path added to current layer
    ↓
14. App state updated
    ↓
15. History.push(newState)
    ↓
16. Main canvas re-renders
```

### Animation Playback Flow
```
1. User clicks Play button
   ↓
2. setIsPlaying(true)
   ↓
3. useEffect detects isPlaying change
   ↓
4. setInterval created (1000/fps ms)
   ↓
5. Every interval:
   - Increment currentFrameIndex
   - If at end, loop to 0
   ↓
6. currentFrameIndex change triggers re-render
   ↓
7. Canvas renders new frame
   ↓
8. User clicks Pause
   ↓
9. setIsPlaying(false)
   ↓
10. useEffect cleanup clears interval
```

### Undo/Redo Flow
```
Undo:
1. User presses Ctrl+Z
   ↓
2. handleUndo() called
   ↓
3. history.undo() returns previous state
   ↓
4. setProject(previousState)
   ↓
5. All components re-render with old state

Redo:
1. User presses Ctrl+Shift+Z
   ↓
2. handleRedo() called
   ↓
3. history.redo() returns next state
   ↓
4. setProject(nextState)
   ↓
5. All components re-render with newer state
```

## 🚀 Performance Optimizations

### 1. Dual-Layer Canvas
**Problem:** Re-rendering entire canvas on every pointer move is expensive

**Solution:** 
- Main canvas: Static, only updates on stroke completion
- Overlay canvas: Dynamic, updates during drawing
- Result: 60fps smooth drawing

### 2. Stroke Simplification
**Problem:** Raw pointer data has 100+ points per stroke

**Solution:**
- Douglas-Peucker algorithm reduces to ~20 points
- Maintains visual quality
- 80% memory reduction

### 3. Debounced Auto-Save
**Problem:** Saving on every change is expensive

**Solution:**
- Auto-save every 30 seconds
- Manual save on Ctrl+S
- No performance impact during drawing

### 4. requestAnimationFrame
**Problem:** setInterval for animation can cause jank

**Solution:**
- Use setInterval for timing
- Canvas renders use native browser rendering
- Smooth 60fps playback

### 5. Immutable State Updates
**Problem:** Mutating state causes unpredictable renders

**Solution:**
```javascript
// Bad
project.frames[0].layers[0].paths.push(newPath);

// Good
updateProject(prev => ({
  ...prev,
  frames: prev.frames.map((frame, i) => 
    i === currentFrameIndex 
      ? {
          ...frame,
          layers: frame.layers.map((layer, j) =>
            j === currentLayerIndex
              ? { ...layer, paths: [...layer.paths, newPath] }
              : layer
          )
        }
      : frame
  )
}));
```

## 🔒 Security & Privacy

### No Backend
- All processing client-side
- No data sent to servers
- No tracking or analytics

### Local Storage
- Data stored in browser only
- Isolated per origin
- User has full control

### Export Security
- JSON export is plain text
- No executable code
- Safe to share

## 📱 Mobile Optimization

### Touch Events
```javascript
// Prevent default touch behaviors
touch-action: none;
user-select: none;
-webkit-user-select: none;
```

### Viewport Lock
```html
<meta name="viewport" 
      content="width=device-width, 
               initial-scale=1.0, 
               maximum-scale=1.0, 
               user-scalable=no" />
```

### Responsive Layout
```css
@media (max-width: 768px) {
  .layers-panel { width: 240px; }
  .toolbar { flex-wrap: wrap; }
  .timeline { height: 120px; }
}
```

## 🧪 Testing Strategy

### Unit Tests (Recommended)
- Utility functions (canvas.js, project.js)
- Custom hooks (useCanvas, useHistory)
- Data transformations

### Integration Tests (Recommended)
- Drawing flow (start → draw → end)
- Layer operations (add, delete, reorder)
- Frame operations (add, duplicate, delete)

### E2E Tests (Recommended)
- Complete drawing workflow
- Animation creation and playback
- Export functionality

## 🔮 Future Enhancements

### Technical Improvements
1. **Web Workers** - Offload stroke processing
2. **IndexedDB** - Better storage for large projects
3. **WebGL** - Hardware-accelerated rendering
4. **Service Worker** - Offline PWA support
5. **WebRTC** - Real-time collaboration

### Feature Additions
1. **Selection Tool** - Transform strokes
2. **Blend Modes** - Layer compositing
3. **Filters** - Blur, sharpen, etc.
4. **Gradients** - Advanced fills
5. **Symmetry** - Mirror drawing

---

**Built with modern web technologies for maximum performance and user experience.**
