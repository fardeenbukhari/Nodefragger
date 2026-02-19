# Physics System Enhancement

## Overview
The physics system has been upgraded with **8 mutually exclusive physics types** that can be selected via radio buttons. Only one physics type can be active at a time per object.

## Physics Types

### 1. ⭕ **None**
- **Description**: No physics simulation
- **Behavior**: Object is not affected by physics engine
- **Use Case**: Static drawings, UI elements, decorative elements

### 2. 🔒 **Static**
- **Description**: Fixed, immovable object
- **Behavior**: Acts as a solid barrier but never moves
- **Use Case**: Walls, floors, platforms, obstacles
- **Properties**: Zero velocity, infinite mass

### 3. ⚡ **Dynamic**
- **Description**: Full physics simulation
- **Behavior**: Affected by gravity, collisions, and all forces
- **Use Case**: Falling objects, projectiles, interactive elements
- **Properties**: Normal mass, responds to all forces

### 4. 🎯 **Kinematic**
- **Description**: Moves but not affected by forces
- **Behavior**: Can be moved programmatically but ignores physics forces
- **Use Case**: Moving platforms, elevators, scripted animations
- **Properties**: Can move, but forces don't affect it

### 5. 💧 **Fluid**
- **Description**: Breaks into droplets
- **Behavior**: Simulates liquid behavior with particle system
- **Use Case**: Water, paint, liquid effects
- **Properties**: Particle-based simulation, flows and splashes

### 6. 🎈 **Soft Body**
- **Description**: Deforms on collision
- **Behavior**: Maintains shape but deforms under pressure
- **Use Case**: Balloons, rubber objects, squishy materials
- **Properties**: Spring-based deformation, returns to original shape

### 7. 🏀 **Bouncy**
- **Description**: High restitution
- **Behavior**: Bounces energetically on collision
- **Use Case**: Balls, rubber objects, trampoline effects
- **Properties**: Restitution > 0.8, minimal energy loss

### 8. 🍯 **Sticky**
- **Description**: High friction
- **Behavior**: Resists sliding, adheres to surfaces
- **Use Case**: Glue, tape, sticky surfaces
- **Properties**: High friction coefficient, low sliding

## UI Features

### Radio Button Selection
- **Mutually Exclusive**: Only one type can be selected at a time
- **Visual Feedback**: Selected type is highlighted with blue background
- **Hover Effects**: Unselected types highlight on hover
- **Clear Labels**: Each type has an emoji icon, name, and description

### Physics Delay
- **Range**: 0-300 frames
- **Purpose**: Delay before physics affects the object
- **Use Case**: Staggered animations, sequential physics activation

## Implementation Details

### Data Structure
```javascript
{
  physicsType: 'dynamic', // one of: none, static, dynamic, kinematic, fluid, softBody, bouncy, sticky
  physicsDelay: 0,        // frames to delay physics activation
  isFluid: false,         // backward compatibility flag
  isSoftBody: false       // backward compatibility flag
}
```

### Backward Compatibility
- Old `isFluid` and `isSoftBody` flags are automatically converted to `physicsType`
- When setting a new physics type, old flags are updated accordingly
- Existing projects will work without modification

### Selection Logic
```javascript
const currentType = firstPath?.physicsType || 
    (firstPath?.isFluid ? 'fluid' : 
     firstPath?.isSoftBody ? 'softBody' : 'none');
```

## Usage Instructions

### Setting Physics Type:
1. Select one or more objects with the Select Tool
2. Open the "Physics" section in Object Properties panel
3. Click on the desired physics type radio button
4. The object will immediately adopt that physics behavior

### Adjusting Physics Delay:
1. Select object(s)
2. Use the "Start Delay" slider
3. Set number of frames to wait before physics activates
4. Useful for creating cascading or sequential effects

## Visual Design

### Selected State:
- Background: `rgba(80, 120, 255, 0.15)` (light blue)
- Border: `rgba(80, 120, 255, 0.4)` (blue)
- Radio button: Checked with blue accent

### Unselected State:
- Background: `rgba(255,255,255,0.03)` (subtle)
- Border: `var(--border-color)` (neutral)
- Hover: `rgba(255,255,255,0.06)` (slightly brighter)

### Layout:
- Vertical stack of radio options
- 8px gap between options
- 10px padding inside each option
- Icon + Label + Description layout

## Physics Engine Integration

The physics worker will need to handle these types:

```javascript
switch (path.physicsType) {
  case 'static':
    // Create static body (isStatic: true)
    break;
  case 'dynamic':
    // Create dynamic body (default)
    break;
  case 'kinematic':
    // Create kinematic body (isStatic: true, but can be moved)
    break;
  case 'fluid':
    // Create particle system
    break;
  case 'softBody':
    // Create soft body with springs
    break;
  case 'bouncy':
    // Set high restitution (0.9+)
    break;
  case 'sticky':
    // Set high friction (0.8+)
    break;
  case 'none':
  default:
    // Skip physics creation
    break;
}
```

## Benefits

✅ **Clear Selection**: Radio buttons make it obvious only one type can be active
✅ **Visual Clarity**: Icons and descriptions help users understand each type
✅ **Extensible**: Easy to add more physics types in the future
✅ **Backward Compatible**: Works with existing projects
✅ **Professional UI**: Modern, polished interface design
✅ **Comprehensive**: Covers all common physics use cases

## Future Enhancements

Potential additions:
- **Magnetic**: Attracts or repels other objects
- **Explosive**: Applies radial force on collision
- **Fragile**: Breaks into pieces on impact
- **Elastic**: Stretches and contracts
- **Rope**: Chain physics simulation
- **Cloth**: Fabric simulation
