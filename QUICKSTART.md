# Quick Start Guide

## Running the CAD Software

### Method 1: Using Python (Recommended)
```bash
cd CAD
python3 -m http.server 8000
```
Then open: http://localhost:8000

### Method 2: Using npm
```bash
cd CAD
npm start
```
Then open: http://localhost:8000

### Method 3: Direct Browser Opening
Simply open `index.html` directly in your browser (some features may be limited)

## First Steps

1. **Open the application** - You'll see example shapes on the canvas
2. **Try the Select tool (V)** - Click and drag shapes to move them
3. **Press Delete** to clear the example shapes
4. **Draw a line (L)** - Click to start, move mouse, click to finish
5. **Draw a rectangle (R)** - Click and drag to create
6. **Draw a circle (C)** - Click center, drag to set radius
7. **Save your work** - Click the "Save" button to download as JSON

## Essential Shortcuts

- **V** - Select tool
- **L** - Line tool
- **R** - Rectangle tool
- **C** - Circle tool
- **Delete** - Remove selected shapes
- **Ctrl+Z** - Undo
- **+/-** - Zoom in/out
- **Shift+Drag** - Pan the canvas

## Tips

1. **Enable Snap to Grid** for precise alignment
2. **Use Layers** to organize complex drawings
3. **Adjust Grid Size** for different scales
4. **Export to SVG** for vector graphics
5. **Export to PNG** for sharing images

## Troubleshooting

**Canvas is blank?**
- Check browser console (F12) for errors
- Make sure all files are in correct locations

**Can't move objects?**
- Make sure Select tool (V) is active
- Click directly on the shape outline

**Grid not showing?**
- Check "Show Grid" option in left panel
- Adjust grid size if needed

## Need Help?

See the full [README.md](README.md) for detailed documentation.
