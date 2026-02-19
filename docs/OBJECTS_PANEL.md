# Objects Panel Feature

## Overview
Added an Objects Panel that displays all objects in the current frame, organized by layers. This solves the problem of selecting objects that have been sent to the background and are hidden behind other objects. The panel is always visible as a permanent part of the UI.

## Problem Solved
When objects are sent to the background using the "Send to Back" or "Send Backward" commands, they become difficult or impossible to select by clicking on the viewport, especially when they're completely covered by other objects. The Objects Panel provides an alternative way to select any object in the frame, regardless of its z-index position.

## Implementation Details

### New Component: ObjectsPanel.jsx
Created a new panel component that:
- Lists all objects in the current frame, organized by layers
- Shows layer names with expand/collapse functionality
- Displays object names based on their type (Brush, Pen, Circle, Rectangle, Text, etc.)
- Provides visual indicators (colored squares) representing each object
- Supports single and multi-selection (Shift+Click)
- Includes visibility toggle and delete buttons for each object
- Shows object count badges for layers and total objects
- Always visible in the right sidebar

### Features

**Layer Organization:**
- Collapsible layer sections with chevron icons
- Current layer highlighted with blue border
- Object count badge for each layer
- Click layer header to expand/collapse

**Object List:**
- Each object shows:
  - Color indicator (small colored square)
  - Object name (e.g., "Brush 1", "Circle 2", "Text: Hello...")
  - Visibility toggle button (eye icon)
  - Delete button (trash icon)
- Selected objects highlighted with blue background
- Hover effects for better UX

**Selection:**
- **Single Click**: Select one object
- **Shift+Click**: Multi-select objects
- Selection syncs with the main canvas selection
- Works seamlessly with Select Tool and Node Editor

**Object Visibility:**
- Toggle visibility of individual objects
- Hidden objects shown with reduced opacity
- Can select hidden objects to make them visible again

### Integration Points

**App.jsx:**
- Integrated ObjectsPanel into right sidebar (always visible)
- Positioned left of ObjectSettings panel
- Passes necessary props: currentFrame, selection state, update handlers

**ObjectSettings.jsx:**
- No changes needed (toggle functionality removed)
- Panel is now a permanent fixture

### UI/UX Design

**Panel Layout:**
- Width: 280px
- Positioned in right sidebar, left of ObjectSettings
- Header with "Objects" title and total count badge
- Scrollable list area
- Footer with helpful tips

**Visual Hierarchy:**
- Layers: 12px font, medium weight
- Objects: 11px font, regular weight
- Color-coded badges and indicators
- Smooth transitions and hover effects

**Color Scheme:**
- Selected: `rgba(80, 120, 255, 0.2)` background
- Current layer: `rgba(80, 120, 255, 0.1)` background
- Hover: Subtle background change
- Icons: 70% opacity for consistency

### Object Naming Convention

Objects are automatically named based on their tool type:
- **Brush strokes**: "Brush 1", "Brush 2", etc.
- **Pen paths**: "Pen 1", "Pen 2", etc.
- **Circles**: "Circle 1", "Circle 2", etc.
- **Rectangles**: "Rectangle 1", "Rectangle 2", etc.
- **Text objects**: "Text: [first 20 characters]..."
- **Other tools**: "Object 1", "Object 2", etc.

The number represents the object's index within its layer.

## User Workflow

### Using the Panel
The Objects Panel is always visible in the right sidebar, positioned to the left of the ObjectSettings panel.

### Selecting Objects
1. Expand the layer containing the object (click layer header)
2. Click on the object name to select it
3. Shift+Click to select multiple objects
4. Selected objects highlight in both panel and canvas

### Managing Objects
- **Hide/Show**: Click eye icon to toggle visibility
- **Delete**: Click trash icon to remove object
- **Switch Layers**: Click layer header to view objects in different layers
- **Expand/Collapse**: Click chevron icon to show/hide layer contents

## Technical Details

### Props Interface
```javascript
{
  currentFrame: Object,          // Current frame data
  currentLayerIndex: Number,     // Active layer index
  selectedPathId: String,        // Single selected path ID
  selectedPathIds: Set,          // Multi-selected path IDs
  onSelectPath: Function,        // Single selection handler
  onSelectPaths: Function,       // Multi-selection handler
  onUpdatePath: Function,        // Path update handler
  onRemovePath: Function,        // Path deletion handler
  onLayerSelect: Function        // Layer selection handler
}
```

### State Management
- Selection state managed in App.jsx
- Syncs with existing selection mechanisms
- Updates trigger re-renders in both panel and canvas

### Performance Considerations
- Efficient rendering with React keys
- Minimal re-renders using proper state management
- Smooth animations with CSS transitions

## Benefits

1. **Accessibility**: Select any object regardless of z-index
2. **Organization**: Clear view of all objects by layer
3. **Efficiency**: Quick selection without viewport hunting
4. **Management**: Easy visibility control and deletion
5. **Multi-selection**: Shift+Click for batch operations

## Future Enhancements (Optional)

- Drag-and-drop to reorder objects
- Rename objects with custom names
- Object thumbnails/previews
- Search/filter functionality
- Group management
- Lock/unlock individual objects
- Duplicate objects from panel
