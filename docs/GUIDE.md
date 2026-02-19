# Node Fragger - Quick Start Guide

## 🎨 Getting Started

### First Launch
When you first open Node Fragger, you'll see:
- A dark canvas in the center
- A floating toolbar at the top
- A layers panel on the left
- A timeline at the bottom

### Basic Drawing

1. **Select a Tool**
   - Click the **Brush** icon (or press `B`)
   - The active tool will be highlighted in blue

2. **Choose a Color**
   - Click the color picker in the toolbar
   - Select your desired color

3. **Adjust Brush Settings**
   - Use the **Size** slider to change brush width (1-50px)
   - Use the **Opacity** slider to adjust transparency (0-100%)

4. **Start Drawing**
   - Click and drag on the canvas to draw
   - On touch devices, use your finger or stylus
   - Pen pressure is automatically detected if available

## 🖌️ Drawing Tools

### Brush Tool (B)
- Smooth, pressure-sensitive strokes
- Perfect for clean line art and painting
- Automatically interpolates for smooth curves

### Pencil Tool (P)
- Textured, natural-looking strokes
- Simulates traditional pencil with slight jitter
- Lower opacity for sketching

### Eraser Tool (E)
- **Object-based erasing** - removes entire strokes
- Hover over a stroke and click to delete it
- Adjust size to control eraser area

### Selection Tool (V)
- Coming soon: Select, move, scale, and rotate strokes

## 📚 Working with Layers

### Creating Layers
1. Click the **+** button in the Layers panel
2. New layer appears above the current layer
3. Each layer can contain multiple strokes

### Layer Controls
- **Eye Icon** - Toggle visibility (hide/show)
- **Lock Icon** - Lock layer to prevent editing
- **Copy Icon** - Duplicate layer with all strokes
- **Trash Icon** - Delete layer (requires at least 1 layer)

### Reordering Layers
- Click and drag a layer to reorder
- Layers at the top render on top

### Layer Tips
- Use separate layers for different elements
- Lock background layers to avoid accidental edits
- Hide layers to focus on specific parts

## 🎬 Creating Animations

### Frame Basics
1. Each frame is a complete drawing with its own layers
2. Default: 12 FPS (frames per second)
3. Timeline shows all frames at the bottom

### Adding Frames
1. Click the **+** button in the Timeline (or press `A`)
2. New blank frame is created
3. Draw on the new frame

### Duplicating Frames
1. Select a frame in the timeline
2. Click the **Copy** button (or press `D`)
3. Creates an exact duplicate

### Onion Skinning
- **Previous frame** shows in blue (25% opacity)
- **Next frame** shows in green (15% opacity)
- Helps you see motion between frames
- Always enabled for smooth animation workflow

### Playing Animation
1. Click the **Play** button in the toolbar (or press `Space`)
2. Animation loops automatically
3. Click **Pause** to stop

## ⌨️ Keyboard Shortcuts

### Tools
- `B` - Brush tool
- `P` - Pencil tool
- `E` - Eraser tool
- `V` - Selection tool

### History
- `Ctrl+Z` - Undo last action
- `Ctrl+Shift+Z` - Redo

### File Operations
- `Ctrl+S` - Save project to local storage

### Animation
- `A` - Add new frame
- `D` - Duplicate current frame
- `Space` - Play/Pause animation

## 🎮 Touch & Gesture Controls

### Two-Finger Pan
- Place two fingers on the canvas
- Drag to move the view
- Perfect for navigating large drawings

### Pinch Zoom
- Pinch two fingers together to zoom out
- Spread two fingers apart to zoom in
- Smooth, continuous zooming

### Drawing with Touch
- Use one finger to draw
- Pressure is simulated based on stroke speed
- Faster strokes = lighter pressure

## 💾 Saving & Exporting

### Auto-Save
- Project automatically saves every 30 seconds
- Saved to browser's local storage
- No internet connection required

### Manual Save
- Click the **Save** button (or press `Ctrl+S`)
- Saves immediately to local storage

### Export Options

#### Export as JSON
1. Click the **Export** button
2. Downloads `.nodefragger.json` file
3. Contains complete project data
4. Can be imported later

#### Export Frame as PNG
- Coming soon: Export individual frames as images

#### Export Animation
- Coming soon: Export as GIF or image sequence

## 🔧 Tips & Tricks

### Drawing Tips
1. **Use layers** - Separate sketch, line art, and color
2. **Lock layers** - Prevent accidental edits
3. **Adjust opacity** - Create subtle effects
4. **Vary brush size** - Add depth and interest

### Animation Tips
1. **Start simple** - Begin with 3-4 frames
2. **Use onion skin** - See previous/next frames
3. **Duplicate frames** - Speed up workflow
4. **Test playback** - Preview often

### Performance Tips
1. **Simplify strokes** - Fewer points = better performance
2. **Limit layers** - Use only what you need
3. **Delete unused frames** - Keep project lean

## 🐛 Troubleshooting

### Drawing feels laggy
- Reduce brush size
- Close other browser tabs
- Refresh the page

### Can't see my drawing
- Check if layer is visible (eye icon)
- Make sure you're on the correct frame
- Verify brush opacity isn't set to 0

### Lost my work
- Check browser's local storage
- Projects auto-save every 30 seconds
- Export regularly as backup

### Touch not working
- Ensure browser supports pointer events
- Try refreshing the page
- Check device compatibility

## 📱 Mobile Usage

### Best Practices
- Use landscape orientation for more space
- Enable full-screen mode in browser
- Use a stylus for precision
- Disable browser gestures that conflict

### Recommended Devices
- iPad with Apple Pencil
- Android tablets with stylus
- Surface devices with Surface Pen
- Any touch-enabled device

## 🎓 Learning Resources

### Practice Projects
1. **Simple Animation** - Bouncing ball (4 frames)
2. **Character Blink** - Eye open/close (3 frames)
3. **Walk Cycle** - Basic walk (8 frames)
4. **Rotating Object** - Cube rotation (12 frames)

### Workflow Example
1. Create new project
2. Sketch rough animation on Layer 1
3. Add Layer 2 for clean line art
4. Lock Layer 1 (sketch)
5. Trace over sketch on Layer 2
6. Hide Layer 1
7. Add Layer 3 for color
8. Export final animation

## 🆘 Need Help?

- Check the README.md for technical details
- Review keyboard shortcuts
- Experiment with different tools
- Practice makes perfect!

---

**Happy Creating! 🎨**

Start drawing and bring your ideas to life with Node Fragger.
