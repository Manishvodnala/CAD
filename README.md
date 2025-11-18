# CAD Software

A professional, feature-rich web-based CAD (Computer-Aided Design) application built with pure JavaScript. Create, edit, and export technical drawings with precision tools and an intuitive interface.

![CAD Software](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)

## Features

### Drawing Tools
- **Line Tool** - Draw straight lines with precise endpoints
- **Rectangle Tool** - Create rectangles and squares
- **Circle Tool** - Draw circles with adjustable radius
- **Polygon Tool** - Create custom polygons with multiple points
- **Text Tool** - Add text annotations to your drawings
- **Selection Tool** - Select, move, and manipulate objects

### Professional Features
- **Grid System** - Visual grid with snap-to-grid functionality
- **Layer Management** - Organize drawings with multiple layers
- **Zoom & Pan** - Navigate large drawings with ease
- **Undo/Redo** - Full history management (50 states)
- **Object Selection** - Click to select, drag to move
- **Keyboard Shortcuts** - Fast workflow with hotkeys
- **Coordinate Display** - Real-time cursor position tracking

### Import/Export
- **Save/Load** - Save drawings as JSON files
- **SVG Export** - Export drawings as scalable vector graphics
- **PNG Export** - Export as raster images

### Customization
- **Stroke Color** - Customizable line colors
- **Fill Color** - Optional fill for shapes
- **Line Width** - Adjustable stroke width (1-20px)
- **Grid Size** - Configurable grid spacing (5-100px)

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- Python 3 (for local server) or any HTTP server

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/CAD.git
cd CAD
```

2. Start a local web server:
```bash
npm start
```
Or using Python:
```bash
python3 -m http.server 8000
```

3. Open your browser and navigate to:
```
http://localhost:8000
```

## Usage

### Basic Workflow

1. **Select a Tool**: Click on a tool button in the left toolbar or use keyboard shortcuts
2. **Draw**: Click and drag on the canvas to create shapes
3. **Customize**: Adjust colors, line width, and fill options in the properties panel
4. **Move Objects**: Use the Select tool to click and drag objects
5. **Save**: Click the Save button to export your drawing

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `V` | Select tool |
| `L` | Line tool |
| `R` | Rectangle tool |
| `C` | Circle tool |
| `P` | Polygon tool |
| `T` | Text tool |
| `Delete/Backspace` | Delete selected objects |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+A` | Select all |
| `+/=` | Zoom in |
| `-` | Zoom out |
| `0` | Reset view |
| `Shift+Drag` | Pan viewport |

### Mouse Controls

- **Left Click**: Select object / Place point
- **Left Drag**: Draw shape / Move selected object
- **Middle Click / Shift+Left Drag**: Pan viewport
- **Scroll Wheel**: Zoom in/out
- **Right Click**: Finish polygon (in polygon mode)

### Tool-Specific Instructions

#### Line Tool
1. Select the Line tool (L)
2. Click to set the start point
3. Move mouse to desired end point
4. Click to finish the line

#### Rectangle Tool
1. Select the Rectangle tool (R)
2. Click and drag to create a rectangle
3. Release to finish

#### Circle Tool
1. Select the Circle tool (C)
2. Click at the center point
3. Drag to set the radius
4. Release to finish

#### Polygon Tool
1. Select the Polygon tool (P)
2. Click to place each vertex
3. Right-click or press Escape to complete the polygon

#### Text Tool
1. Select the Text tool (T)
2. Click where you want to place text
3. Enter text in the prompt dialog
4. Click OK to place the text

## Project Structure

```
CAD/
├── index.html              # Main HTML file
├── package.json            # Project configuration
├── LICENSE                 # License file
├── README.md              # This file
├── src/
│   ├── app.js             # Application entry point
│   ├── cad-engine.js      # Core CAD engine and rendering
│   ├── tools.js           # Drawing object classes
│   └── ui.js              # UI controller and event handling
├── styles/
│   └── main.css           # Application styles
└── assets/                # Assets directory (if needed)
```

## Architecture

### CAD Engine (`cad-engine.js`)
The core engine handles:
- Canvas rendering and viewport management
- Object storage and layer organization
- Coordinate transformations (screen ↔ world)
- Grid rendering and snap-to-grid
- History management (undo/redo)
- Export functionality (JSON, SVG)

### Tools (`tools.js`)
Defines drawable object classes:
- `LineObject` - Straight lines
- `RectangleObject` - Rectangles and squares
- `CircleObject` - Circles and ellipses
- `PolygonObject` - Multi-point polygons
- `TextObject` - Text annotations

Each object can:
- Render itself on canvas
- Detect point containment (selection)
- Serialize to JSON
- Export to SVG

### UI Controller (`ui.js`)
Manages user interactions:
- Mouse and keyboard event handling
- Tool state management
- Property panel updates
- Layer and object list updates
- File import/export dialogs

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Bezier curves and splines
- [ ] Dimension lines and measurements
- [ ] Object snapping (endpoint, midpoint, center)
- [ ] Copy/paste functionality
- [ ] Group/ungroup objects
- [ ] Rotate and scale transformations
- [ ] Custom color palettes
- [ ] DXF file import/export
- [ ] Print functionality
- [ ] Touch screen support
- [ ] 3D view mode

## License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with vanilla JavaScript (no frameworks required)
- Inspired by professional CAD software like AutoCAD and LibreCAD
- Uses HTML5 Canvas API for rendering

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Made with ❤️ for designers and engineers**
