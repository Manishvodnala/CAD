/**
 * CAD Engine - Core drawing and geometry management
 */

class CADEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.objects = [];
        this.layers = [{ name: 'Layer 1', visible: true, objects: [] }];
        this.currentLayer = 0;
        this.selectedObjects = [];
        this.history = [];
        this.historyIndex = -1;
        this.viewport = {
            x: 0,
            y: 0,
            zoom: 1
        };
        this.gridSize = 20;
        this.showGrid = true;
        this.snapToGrid = true;

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.render();
    }

    // Transform screen coordinates to world coordinates
    screenToWorld(x, y) {
        return {
            x: (x - this.viewport.x) / this.viewport.zoom,
            y: (y - this.viewport.y) / this.viewport.zoom
        };
    }

    // Transform world coordinates to screen coordinates
    worldToScreen(x, y) {
        return {
            x: x * this.viewport.zoom + this.viewport.x,
            y: y * this.viewport.zoom + this.viewport.y
        };
    }

    // Snap point to grid
    snapPoint(point) {
        if (!this.snapToGrid) return point;
        return {
            x: Math.round(point.x / this.gridSize) * this.gridSize,
            y: Math.round(point.y / this.gridSize) * this.gridSize
        };
    }

    // Add object to current layer
    addObject(object) {
        object.id = Date.now() + Math.random();
        object.layer = this.currentLayer;
        this.objects.push(object);
        this.layers[this.currentLayer].objects.push(object);
        this.saveState();
        this.render();
        return object;
    }

    // Remove object
    removeObject(object) {
        const index = this.objects.indexOf(object);
        if (index > -1) {
            this.objects.splice(index, 1);
            const layerIndex = this.layers[object.layer].objects.indexOf(object);
            if (layerIndex > -1) {
                this.layers[object.layer].objects.splice(layerIndex, 1);
            }
            this.saveState();
            this.render();
        }
    }

    // Clear all objects
    clear() {
        this.objects = [];
        this.layers.forEach(layer => layer.objects = []);
        this.selectedObjects = [];
        this.saveState();
        this.render();
    }

    // Render everything
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Save context state
        this.ctx.save();

        // Apply viewport transform
        this.ctx.translate(this.viewport.x, this.viewport.y);
        this.ctx.scale(this.viewport.zoom, this.viewport.zoom);

        // Draw grid
        if (this.showGrid) {
            this.drawGrid();
        }

        // Draw all objects by layer
        this.layers.forEach((layer, layerIndex) => {
            if (layer.visible) {
                layer.objects.forEach(obj => {
                    if (obj.render) {
                        obj.render(this.ctx, this.selectedObjects.includes(obj));
                    }
                });
            }
        });

        // Restore context state
        this.ctx.restore();
    }

    // Draw grid
    drawGrid() {
        const startX = Math.floor(-this.viewport.x / this.viewport.zoom / this.gridSize) * this.gridSize;
        const startY = Math.floor(-this.viewport.y / this.viewport.zoom / this.gridSize) * this.gridSize;
        const endX = startX + (this.canvas.width / this.viewport.zoom) + this.gridSize;
        const endY = startY + (this.canvas.height / this.viewport.zoom) + this.gridSize;

        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 0.5 / this.viewport.zoom;
        this.ctx.beginPath();

        // Vertical lines
        for (let x = startX; x <= endX; x += this.gridSize) {
            this.ctx.moveTo(x, startY);
            this.ctx.lineTo(x, endY);
        }

        // Horizontal lines
        for (let y = startY; y <= endY; y += this.gridSize) {
            this.ctx.moveTo(startX, y);
            this.ctx.lineTo(endX, y);
        }

        this.ctx.stroke();

        // Draw origin
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 2 / this.viewport.zoom;
        this.ctx.beginPath();
        this.ctx.moveTo(0, startY);
        this.ctx.lineTo(0, endY);
        this.ctx.moveTo(startX, 0);
        this.ctx.lineTo(endX, 0);
        this.ctx.stroke();
    }

    // Find object at point
    findObjectAt(worldX, worldY, tolerance = 5) {
        const tol = tolerance / this.viewport.zoom;

        // Search in reverse order (top to bottom)
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const obj = this.objects[i];
            if (obj.containsPoint && obj.containsPoint(worldX, worldY, tol)) {
                return obj;
            }
        }
        return null;
    }

    // Selection management
    selectObject(object, addToSelection = false) {
        if (!addToSelection) {
            this.selectedObjects = [];
        }
        if (object && !this.selectedObjects.includes(object)) {
            this.selectedObjects.push(object);
        }
        this.render();
    }

    deselectAll() {
        this.selectedObjects = [];
        this.render();
    }

    deleteSelected() {
        this.selectedObjects.forEach(obj => this.removeObject(obj));
        this.selectedObjects = [];
    }

    // History management
    saveState() {
        // Remove any states after current index
        this.history = this.history.slice(0, this.historyIndex + 1);

        // Save current state
        const state = {
            objects: JSON.parse(JSON.stringify(this.objects.map(obj => obj.toJSON ? obj.toJSON() : obj))),
            layers: JSON.parse(JSON.stringify(this.layers))
        };
        this.history.push(state);
        this.historyIndex++;

        // Limit history size
        if (this.history.length > 50) {
            this.history.shift();
            this.historyIndex--;
        }
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.restoreState(this.history[this.historyIndex]);
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.restoreState(this.history[this.historyIndex]);
        }
    }

    restoreState(state) {
        this.objects = [];
        this.layers = JSON.parse(JSON.stringify(state.layers));

        state.objects.forEach(objData => {
            const obj = this.createObjectFromData(objData);
            if (obj) {
                this.objects.push(obj);
            }
        });

        this.selectedObjects = [];
        this.render();
    }

    createObjectFromData(data) {
        switch (data.type) {
            case 'line':
                return new LineObject(data.x1, data.y1, data.x2, data.y2, data.style);
            case 'rectangle':
                return new RectangleObject(data.x, data.y, data.width, data.height, data.style);
            case 'circle':
                return new CircleObject(data.x, data.y, data.radius, data.style);
            case 'polygon':
                return new PolygonObject(data.points, data.style);
            case 'text':
                return new TextObject(data.x, data.y, data.text, data.style);
            default:
                return null;
        }
    }

    // Zoom controls
    zoomIn() {
        this.viewport.zoom *= 1.2;
        this.render();
    }

    zoomOut() {
        this.viewport.zoom /= 1.2;
        this.render();
    }

    resetView() {
        this.viewport.x = 0;
        this.viewport.y = 0;
        this.viewport.zoom = 1;
        this.render();
    }

    // Pan viewport
    pan(dx, dy) {
        this.viewport.x += dx;
        this.viewport.y += dy;
        this.render();
    }

    // Export to JSON
    toJSON() {
        return {
            objects: this.objects.map(obj => obj.toJSON ? obj.toJSON() : obj),
            layers: this.layers,
            viewport: this.viewport
        };
    }

    // Load from JSON
    fromJSON(data) {
        this.clear();
        this.layers = data.layers || [{ name: 'Layer 1', visible: true, objects: [] }];

        if (data.objects) {
            data.objects.forEach(objData => {
                const obj = this.createObjectFromData(objData);
                if (obj) {
                    obj.layer = objData.layer || 0;
                    this.objects.push(obj);
                    if (this.layers[obj.layer]) {
                        this.layers[obj.layer].objects.push(obj);
                    }
                }
            });
        }

        if (data.viewport) {
            this.viewport = data.viewport;
        }

        this.saveState();
        this.render();
    }

    // Export to SVG
    toSVG() {
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">\n`;

        this.objects.forEach(obj => {
            if (obj.toSVG) {
                svg += obj.toSVG() + '\n';
            }
        });

        svg += '</svg>';
        return svg;
    }

    // Layer management
    addLayer(name) {
        const layer = {
            name: name || `Layer ${this.layers.length + 1}`,
            visible: true,
            objects: []
        };
        this.layers.push(layer);
        return this.layers.length - 1;
    }

    removeLayer(index) {
        if (this.layers.length > 1 && index < this.layers.length) {
            // Move objects to previous layer
            if (index > 0) {
                this.layers[index].objects.forEach(obj => {
                    obj.layer = index - 1;
                    this.layers[index - 1].objects.push(obj);
                });
            }
            this.layers.splice(index, 1);
            if (this.currentLayer >= this.layers.length) {
                this.currentLayer = this.layers.length - 1;
            }
            this.render();
        }
    }

    setCurrentLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            this.currentLayer = index;
        }
    }

    toggleLayerVisibility(index) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].visible = !this.layers[index].visible;
            this.render();
        }
    }
}
