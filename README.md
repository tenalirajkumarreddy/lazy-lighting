# Projection Mapper

A web-based projection mapping application that allows users to map animated visuals onto surfaces through projectors. Built with React and HTML5 Canvas.

## Features

### Core Functionality
- **Multiple Drawing Modes**: Select, Rectangle, Polygon, and Warp modes
- **Visual Effects**: Solid, Gradient, Plasma, Wave, Pulse, and Kaleidoscope effects
- **Real-time Animation**: Smooth 60fps animations with adjustable speed
- **Projection Mapping**: Map visuals onto custom-shaped surfaces

### Surface Management
- Create unlimited surfaces with 3-12 points
- Edit surface properties (color, effect, opacity, scale, rotation)
- Lock/unlock surfaces to prevent accidental edits
- Show/hide surfaces individually
- Duplicate surfaces with one click
- Reorder surfaces (z-order)

### Visual Controls
- **Effect Controls**: Speed, opacity, scale, rotation sliders
- **Blend Modes**: Normal, Multiply, Screen, Overlay, Lighten, Darken
- **Color System**: Color picker with 18 preset colors and random generator
- **Grid System**: Toggleable grid with adjustable size and snap-to-grid
- **Background Effects**: 11 animated background effects with speed control

### Project Management
- Save projects as `.projmap` files
- Load existing projects
- Export current frame as PNG image
- Undo/Redo with 50-state history

### Test Patterns
- Checkerboard pattern
- Color bars (SMPTE)
- Crosshair alignment
- Grid with coordinates

## Keyboard Shortcuts

### Mode Switching
- `S` - Select mode
- `R` - Rectangle drawing mode
- `P` - Polygon drawing mode
- `W` - Warp/Edit mode

### Actions
- `Delete` - Delete selected surface
- `Ctrl+D` - Duplicate selected surface
- `Ctrl+Z` - Undo
- `Ctrl+Shift+Z` or `Ctrl+Y` - Redo
- `G` - Toggle grid
- `F` - Toggle fullscreen
- `Escape` - Cancel current drawing
- `Enter` - Complete polygon (when drawing)

### Drawing
- Hold `Shift` - Snap to grid (when enabled)
- Double-click - Complete polygon drawing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Usage

### Creating Surfaces

1. **Rectangle Mode**: 
   - Click for first corner
   - Click again for opposite corner
   
2. **Polygon Mode**:
   - Click to add points (3-12 points)
   - Double-click or press Enter to complete

### Editing Surfaces

1. Select surface in Select mode
2. Switch to Warp mode
3. Drag corner points to adjust mapping
4. Hold Shift to snap to grid

### Moving & Resizing Surfaces

**Move Surface:**
1. Select mode (S key)
2. Click and drag surface to new position
3. Works with any surface shape

**Resize Surface:**
1. Select mode (S key)
2. Select a surface
3. Drag the blue resize handles at corners and edges
4. 8 handles: 4 corners + 4 edges (top, bottom, left, right)
5. Surface scales proportionally with all points

### Applying Effects

1. Select a surface
2. Choose effect from dropdown in sidebar
3. Adjust effect parameters with sliders
4. Change colors using color picker or presets

### Saving Projects

1. Click "Save" button in top bar
2. Project saved as `.projmap` JSON file
3. Load projects using "Load" button

## Technical Details

### Tech Stack
- React 18
- Tailwind CSS
- Lucide React (icons)
- HTML5 Canvas API
- Vite (build tool)

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Performance
- 60fps animation loop
- Hardware-accelerated canvas rendering
- Optimized for 10+ surfaces
- Supports up to 4K resolution (3840x2160)

## Effects Guide

### Surface Effects

### Solid Fill
Simple color fill with adjustable opacity.

### Gradient
Linear gradient with rotation. Animates when speed > 0.

### Plasma
Animated colorful waves using sine/cosine functions. Adjust scale for frequency. Now properly clipped to surface boundaries.

### Wave
Ripple effect emanating from center. Scale controls wavelength. Now properly clipped to surface boundaries.

### Pulse
Rhythmic brightness changes at 120 BPM. Speed controls pulse rate.

### Kaleidoscope
6-segment mirror effect with continuous rotation.

### Photo Frame
Classic photo frame with gradient border and white center area. Scale controls frame width.

### Ornate Frame
Decorative frame with corner ornaments and detailed border. Scale controls frame thickness.

### Neon Frame
Glowing animated frame with pulsing neon effect. Perfect for modern/tech themes.

### Background Effects

Choose from 11 dynamic background effects:

- **Moving Colors** - Flowing gradient colors
- **Moving Stripes** - Horizontal rainbow stripes
- **Vertical Stripes** - Vertical moving stripes
- **Diagonal Stripes** - 45-degree moving stripes
- **Particles** - Floating colored particles
- **Grid Lines** - Animated grid with color cycling
- **Pulsing Grid** - Pulsing squares radiating from center
- **Radial Waves** - Concentric circles expanding outward
- **Matrix Rain** - Digital rain effect (Matrix style)
- **Starfield** - Stars flying toward you
- **Plasma** - Full-screen plasma effect

All background effects have adjustable speed (0.1x - 5x).

## Project Structure

```
src/
├── components/
│   ├── TopBar.jsx          # Top navigation bar
│   ├── Sidebar.jsx         # Left sidebar with controls
│   ├── Canvas.jsx          # Main canvas component
│   └── Notifications.jsx   # Toast notifications
├── utils/
│   ├── effects.js          # Visual effect implementations
│   └── rendering.js        # Grid and test pattern rendering
├── App.jsx                 # Main application component
├── main.jsx               # React entry point
└── index.css              # Global styles
```

## Tips

- Use test patterns for precise projector alignment
- Lock surfaces to prevent accidental edits
- Use fullscreen mode for actual projection
- Adjust grid size to match your projection surface
- Export frames for documentation or testing
- Save projects frequently (no auto-save)

## License

MIT License - Feel free to use in your own projects!

## Credits

Built following the Lazy Lighting projection mapping concept.
