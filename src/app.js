/**
 * Main Application Entry Point
 */

let cadEngine;
let uiController;

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('CAD Software initializing...');

    // Get canvas element
    const canvas = document.getElementById('mainCanvas');

    if (!canvas) {
        console.error('Canvas element not found!');
        return;
    }

    // Initialize CAD Engine
    cadEngine = new CADEngine(canvas);

    // Initialize UI Controller
    uiController = new UIController(cadEngine);

    // Initial render
    cadEngine.render();

    console.log('CAD Software ready!');

    // Show welcome message
    uiController.updateStatus('CAD Software ready - Select a tool to begin');

    // Add example shapes for demonstration (optional - can be removed)
    addWelcomeShapes();
});

// Add some example shapes to demonstrate the software
function addWelcomeShapes() {
    // Add a welcome rectangle
    const rect = new RectangleObject(100, 100, 200, 150, {
        strokeColor: '#0066cc',
        fillColor: '#e3f2fd',
        fill: true,
        lineWidth: 3
    });
    cadEngine.addObject(rect);

    // Add a circle
    const circle = new CircleObject(400, 200, 80, {
        strokeColor: '#ff6b6b',
        fillColor: '#ffe3e3',
        fill: true,
        lineWidth: 3
    });
    cadEngine.addObject(circle);

    // Add a line
    const line = new LineObject(100, 300, 300, 400, {
        strokeColor: '#4caf50',
        lineWidth: 4
    });
    cadEngine.addObject(line);

    // Add a polygon (triangle)
    const triangle = new PolygonObject([
        { x: 500, y: 100 },
        { x: 600, y: 250 },
        { x: 400, y: 250 }
    ], {
        strokeColor: '#ff9800',
        fillColor: '#fff3e0',
        fill: true,
        lineWidth: 3
    });
    cadEngine.addObject(triangle);

    // Add text
    const text = new TextObject(150, 450, 'Welcome to CAD Software!', {
        strokeColor: '#333333',
        fontSize: 24
    });
    cadEngine.addObject(text);

    // Update UI
    uiController.updateUI();
    uiController.updateStatus('Welcome! Try the tools or press Delete to clear example shapes');
}

// Handle window unload
window.addEventListener('beforeunload', (e) => {
    if (cadEngine && cadEngine.objects.length > 0) {
        e.preventDefault();
        e.returnValue = '';
        return '';
    }
});

// Export for debugging
window.cadEngine = cadEngine;
window.uiController = uiController;
