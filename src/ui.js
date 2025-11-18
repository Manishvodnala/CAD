/**
 * UI Controller - Handles all user interface interactions
 */

class UIController {
    constructor(engine) {
        this.engine = engine;
        this.currentTool = 'select';
        this.isDrawing = false;
        this.startPoint = null;
        this.currentObject = null;
        this.tempPoints = [];
        this.isPanning = false;
        this.lastPanPoint = null;
        this.selectedObject = null;
        this.isDragging = false;
        this.dragStart = null;

        this.setupEventListeners();
        this.setupToolbar();
        this.setupMenuBar();
        this.setupProperties();
        this.setupLayers();
        this.updateUI();
    }

    setupEventListeners() {
        const canvas = this.engine.canvas;

        // Mouse events
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        canvas.addEventListener('wheel', (e) => this.handleWheel(e));

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Context menu
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    setupToolbar() {
        const toolButtons = document.querySelectorAll('.tool-btn');
        toolButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                toolButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTool = btn.dataset.tool;
                this.tempPoints = [];
                this.updateStatus(`${btn.dataset.tool} tool selected`);
            });
        });
    }

    setupMenuBar() {
        document.getElementById('newBtn').addEventListener('click', () => this.newDrawing());
        document.getElementById('openBtn').addEventListener('click', () => this.openFile());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveFile());
        document.getElementById('exportSVGBtn').addEventListener('click', () => this.exportSVG());
        document.getElementById('exportPNGBtn').addEventListener('click', () => this.exportPNG());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('redoBtn').addEventListener('click', () => this.redo());
    }

    setupProperties() {
        const strokeColor = document.getElementById('strokeColor');
        const fillColor = document.getElementById('fillColor');
        const fillEnabled = document.getElementById('fillEnabled');
        const lineWidth = document.getElementById('lineWidth');
        const lineWidthValue = document.getElementById('lineWidthValue');
        const showGrid = document.getElementById('showGrid');
        const snapToGrid = document.getElementById('snapToGrid');
        const gridSize = document.getElementById('gridSize');

        lineWidth.addEventListener('input', () => {
            lineWidthValue.textContent = lineWidth.value;
        });

        showGrid.addEventListener('change', () => {
            this.engine.showGrid = showGrid.checked;
            this.engine.render();
        });

        snapToGrid.addEventListener('change', () => {
            this.engine.snapToGrid = snapToGrid.checked;
        });

        gridSize.addEventListener('change', () => {
            this.engine.gridSize = parseInt(gridSize.value) || 20;
            this.engine.render();
        });

        // Zoom controls
        document.getElementById('zoomInBtn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoomOutBtn').addEventListener('click', () => this.zoomOut());
        document.getElementById('resetViewBtn').addEventListener('click', () => this.resetView());
    }

    setupLayers() {
        document.getElementById('addLayerBtn').addEventListener('click', () => this.addLayer());
        document.getElementById('deleteLayerBtn').addEventListener('click', () => this.deleteLayer());
    }

    getCanvasPoint(e) {
        const rect = this.engine.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        return this.engine.screenToWorld(x, y);
    }

    getCurrentStyle() {
        return {
            strokeColor: document.getElementById('strokeColor').value,
            fillColor: document.getElementById('fillColor').value,
            fill: document.getElementById('fillEnabled').checked,
            lineWidth: parseInt(document.getElementById('lineWidth').value)
        };
    }

    handleMouseDown(e) {
        const point = this.getCanvasPoint(e);
        const snappedPoint = this.engine.snapPoint(point);

        // Middle mouse or space+left mouse for panning
        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
            this.isPanning = true;
            this.lastPanPoint = { x: e.clientX, y: e.clientY };
            this.engine.canvas.style.cursor = 'grab';
            return;
        }

        if (this.currentTool === 'select') {
            const obj = this.engine.findObjectAt(point.x, point.y);
            if (obj) {
                this.selectedObject = obj;
                this.isDragging = true;
                this.dragStart = snappedPoint;
                this.engine.selectObject(obj, e.ctrlKey);
            } else {
                this.engine.deselectAll();
            }
        } else if (this.currentTool === 'line') {
            if (!this.isDrawing) {
                this.isDrawing = true;
                this.startPoint = snappedPoint;
                this.currentObject = new LineObject(snappedPoint.x, snappedPoint.y, snappedPoint.x, snappedPoint.y, this.getCurrentStyle());
            }
        } else if (this.currentTool === 'rectangle') {
            this.isDrawing = true;
            this.startPoint = snappedPoint;
            this.currentObject = new RectangleObject(snappedPoint.x, snappedPoint.y, 0, 0, this.getCurrentStyle());
        } else if (this.currentTool === 'circle') {
            this.isDrawing = true;
            this.startPoint = snappedPoint;
            this.currentObject = new CircleObject(snappedPoint.x, snappedPoint.y, 0, this.getCurrentStyle());
        } else if (this.currentTool === 'polygon') {
            if (e.button === 2) {
                // Right click to finish polygon
                if (this.tempPoints.length > 2) {
                    const poly = new PolygonObject(this.tempPoints, this.getCurrentStyle());
                    this.engine.addObject(poly);
                }
                this.tempPoints = [];
                this.engine.render();
            } else {
                this.tempPoints.push(snappedPoint);
                this.updateStatus(`Polygon: ${this.tempPoints.length} points (right-click to finish)`);
            }
        } else if (this.currentTool === 'text') {
            const text = prompt('Enter text:', 'Sample Text');
            if (text) {
                const textObj = new TextObject(snappedPoint.x, snappedPoint.y, text, this.getCurrentStyle());
                this.engine.addObject(textObj);
            }
        }
    }

    handleMouseMove(e) {
        const point = this.getCanvasPoint(e);
        const snappedPoint = this.engine.snapPoint(point);

        // Update coordinates display
        document.getElementById('coordX').textContent = Math.round(point.x);
        document.getElementById('coordY').textContent = Math.round(point.y);

        if (this.isPanning) {
            const dx = e.clientX - this.lastPanPoint.x;
            const dy = e.clientY - this.lastPanPoint.y;
            this.engine.pan(dx, dy);
            this.lastPanPoint = { x: e.clientX, y: e.clientY };
            return;
        }

        if (this.isDragging && this.selectedObject) {
            const dx = snappedPoint.x - this.dragStart.x;
            const dy = snappedPoint.y - this.dragStart.y;

            this.engine.selectedObjects.forEach(obj => {
                if (obj.type === 'line') {
                    obj.x1 += dx;
                    obj.y1 += dy;
                    obj.x2 += dx;
                    obj.y2 += dy;
                } else if (obj.type === 'rectangle' || obj.type === 'circle' || obj.type === 'text') {
                    obj.x += dx;
                    obj.y += dy;
                } else if (obj.type === 'polygon') {
                    obj.points.forEach(p => {
                        p.x += dx;
                        p.y += dy;
                    });
                }
            });

            this.dragStart = snappedPoint;
            this.engine.render();
            return;
        }

        if (this.isDrawing && this.currentObject) {
            if (this.currentTool === 'line') {
                this.currentObject.x2 = snappedPoint.x;
                this.currentObject.y2 = snappedPoint.y;
            } else if (this.currentTool === 'rectangle') {
                this.currentObject.width = snappedPoint.x - this.startPoint.x;
                this.currentObject.height = snappedPoint.y - this.startPoint.y;
            } else if (this.currentTool === 'circle') {
                const dx = snappedPoint.x - this.startPoint.x;
                const dy = snappedPoint.y - this.startPoint.y;
                this.currentObject.radius = Math.sqrt(dx * dx + dy * dy);
            }

            // Render with temporary object
            this.engine.render();
            if (this.currentObject) {
                this.currentObject.render(this.engine.ctx, false);
            }
        }

        // Draw temporary polygon
        if (this.currentTool === 'polygon' && this.tempPoints.length > 0) {
            this.engine.render();
            const ctx = this.engine.ctx;
            ctx.save();
            ctx.translate(this.engine.viewport.x, this.engine.viewport.y);
            ctx.scale(this.engine.viewport.zoom, this.engine.viewport.zoom);

            ctx.strokeStyle = this.getCurrentStyle().strokeColor;
            ctx.lineWidth = this.getCurrentStyle().lineWidth;
            ctx.beginPath();
            ctx.moveTo(this.tempPoints[0].x, this.tempPoints[0].y);
            for (let i = 1; i < this.tempPoints.length; i++) {
                ctx.lineTo(this.tempPoints[i].x, this.tempPoints[i].y);
            }
            ctx.lineTo(snappedPoint.x, snappedPoint.y);
            ctx.stroke();

            ctx.fillStyle = '#00ff00';
            this.tempPoints.forEach(p => {
                ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
            });

            ctx.restore();
        }
    }

    handleMouseUp(e) {
        if (this.isPanning) {
            this.isPanning = false;
            this.engine.canvas.style.cursor = 'crosshair';
            return;
        }

        if (this.isDragging) {
            this.isDragging = false;
            this.engine.saveState();
            return;
        }

        if (this.isDrawing && this.currentObject) {
            // Only add object if it has meaningful dimensions
            let shouldAdd = false;

            if (this.currentTool === 'line') {
                const dx = this.currentObject.x2 - this.currentObject.x1;
                const dy = this.currentObject.y2 - this.currentObject.y1;
                shouldAdd = Math.sqrt(dx * dx + dy * dy) > 5;
            } else if (this.currentTool === 'rectangle') {
                shouldAdd = Math.abs(this.currentObject.width) > 5 && Math.abs(this.currentObject.height) > 5;
            } else if (this.currentTool === 'circle') {
                shouldAdd = Math.abs(this.currentObject.radius) > 5;
            }

            if (shouldAdd) {
                this.engine.addObject(this.currentObject);
                this.updateStatus(`${this.currentTool} created`);
            }

            this.isDrawing = false;
            this.currentObject = null;
            this.engine.render();
        }
    }

    handleWheel(e) {
        e.preventDefault();
        if (e.deltaY < 0) {
            this.engine.zoomIn();
        } else {
            this.engine.zoomOut();
        }
        this.updateZoomLevel();
    }

    handleKeyDown(e) {
        // Tool shortcuts
        const shortcuts = {
            'v': 'select',
            'l': 'line',
            'r': 'rectangle',
            'c': 'circle',
            'p': 'polygon',
            't': 'text'
        };

        if (shortcuts[e.key.toLowerCase()]) {
            const tool = shortcuts[e.key.toLowerCase()];
            document.querySelector(`[data-tool="${tool}"]`).click();
        }

        // Delete key
        if (e.key === 'Delete' || e.key === 'Backspace') {
            this.engine.deleteSelected();
            this.updateUI();
        }

        // Undo/Redo
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            this.undo();
        }
        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            this.redo();
        }

        // Zoom
        if (e.key === '+' || e.key === '=') {
            e.preventDefault();
            this.zoomIn();
        }
        if (e.key === '-') {
            e.preventDefault();
            this.zoomOut();
        }
        if (e.key === '0') {
            e.preventDefault();
            this.resetView();
        }

        // Select all
        if (e.ctrlKey && e.key === 'a') {
            e.preventDefault();
            this.engine.selectedObjects = [...this.engine.objects];
            this.engine.render();
        }
    }

    // Menu actions
    newDrawing() {
        if (confirm('Clear current drawing?')) {
            this.engine.clear();
            this.updateUI();
            this.updateStatus('New drawing created');
        }
    }

    openFile() {
        const input = document.getElementById('fileInput');
        input.click();
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        this.engine.fromJSON(data);
                        this.updateUI();
                        this.updateStatus('File loaded successfully');
                    } catch (error) {
                        alert('Error loading file: ' + error.message);
                    }
                };
                reader.readAsText(file);
            }
        };
    }

    saveFile() {
        const data = JSON.stringify(this.engine.toJSON(), null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'drawing.json';
        a.click();
        URL.revokeObjectURL(url);
        this.updateStatus('File saved');
    }

    exportSVG() {
        const svg = this.engine.toSVG();
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'drawing.svg';
        a.click();
        URL.revokeObjectURL(url);
        this.updateStatus('Exported as SVG');
    }

    exportPNG() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 1000;
        tempCanvas.height = 1000;
        const tempCtx = tempCanvas.getContext('2d');

        // Fill white background
        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, 1000, 1000);

        // Draw all objects
        this.engine.objects.forEach(obj => {
            if (obj.render) {
                obj.render(tempCtx, false);
            }
        });

        tempCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'drawing.png';
            a.click();
            URL.revokeObjectURL(url);
            this.updateStatus('Exported as PNG');
        });
    }

    undo() {
        this.engine.undo();
        this.updateUI();
        this.updateStatus('Undo');
    }

    redo() {
        this.engine.redo();
        this.updateUI();
        this.updateStatus('Redo');
    }

    zoomIn() {
        this.engine.zoomIn();
        this.updateZoomLevel();
    }

    zoomOut() {
        this.engine.zoomOut();
        this.updateZoomLevel();
    }

    resetView() {
        this.engine.resetView();
        this.updateZoomLevel();
    }

    addLayer() {
        const name = prompt('Layer name:', `Layer ${this.engine.layers.length + 1}`);
        if (name) {
            this.engine.addLayer(name);
            this.updateLayersList();
            this.updateStatus(`Layer "${name}" added`);
        }
    }

    deleteLayer() {
        if (this.engine.layers.length > 1) {
            if (confirm(`Delete ${this.engine.layers[this.engine.currentLayer].name}?`)) {
                this.engine.removeLayer(this.engine.currentLayer);
                this.updateLayersList();
                this.updateStatus('Layer deleted');
            }
        } else {
            alert('Cannot delete the last layer');
        }
    }

    updateUI() {
        this.updateObjectCount();
        this.updateLayersList();
        this.updateObjectsList();
    }

    updateStatus(message) {
        document.getElementById('statusText').textContent = message;
    }

    updateObjectCount() {
        document.getElementById('objectCount').textContent = `Objects: ${this.engine.objects.length}`;
    }

    updateZoomLevel() {
        document.getElementById('zoomLevel').textContent = `${Math.round(this.engine.viewport.zoom * 100)}%`;
    }

    updateLayersList() {
        const list = document.getElementById('layersList');
        list.innerHTML = '';

        this.engine.layers.forEach((layer, index) => {
            const div = document.createElement('div');
            div.className = 'layer-item';
            if (index === this.engine.currentLayer) {
                div.classList.add('active');
            }

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = layer.visible;
            checkbox.addEventListener('change', () => {
                this.engine.toggleLayerVisibility(index);
            });

            const span = document.createElement('span');
            span.textContent = layer.name;

            div.appendChild(checkbox);
            div.appendChild(span);

            div.addEventListener('click', (e) => {
                if (e.target !== checkbox) {
                    this.engine.setCurrentLayer(index);
                    this.updateLayersList();
                }
            });

            list.appendChild(div);
        });
    }

    updateObjectsList() {
        const list = document.getElementById('objectsList');
        list.innerHTML = '';

        this.engine.objects.forEach((obj, index) => {
            const div = document.createElement('div');
            div.className = 'object-item';
            if (this.engine.selectedObjects.includes(obj)) {
                div.classList.add('active');
            }

            div.textContent = `${obj.type} #${index + 1}`;

            div.addEventListener('click', () => {
                this.engine.selectObject(obj);
                this.updateObjectsList();
            });

            list.appendChild(div);
        });
    }
}
