/**
 * CAD Tools - Drawing objects and shapes
 */

// Base class for all drawable objects
class DrawableObject {
    constructor(style = {}) {
        this.style = {
            strokeColor: style.strokeColor || '#000000',
            fillColor: style.fillColor || '#ffffff',
            lineWidth: style.lineWidth || 2,
            fill: style.fill || false
        };
        this.id = null;
        this.layer = 0;
    }

    applyStyle(ctx) {
        ctx.strokeStyle = this.style.strokeColor;
        ctx.fillStyle = this.style.fillColor;
        ctx.lineWidth = this.style.lineWidth;
    }
}

// Line object
class LineObject extends DrawableObject {
    constructor(x1, y1, x2, y2, style) {
        super(style);
        this.type = 'line';
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;
    }

    render(ctx, selected = false) {
        this.applyStyle(ctx);
        ctx.beginPath();
        ctx.moveTo(this.x1, this.y1);
        ctx.lineTo(this.x2, this.y2);
        ctx.stroke();

        if (selected) {
            this.drawHandles(ctx);
        }
    }

    drawHandles(ctx) {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x1 - 4, this.y1 - 4, 8, 8);
        ctx.fillRect(this.x2 - 4, this.y2 - 4, 8, 8);
    }

    containsPoint(x, y, tolerance) {
        // Distance from point to line segment
        const dx = this.x2 - this.x1;
        const dy = this.y2 - this.y1;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length === 0) {
            return Math.sqrt((x - this.x1) ** 2 + (y - this.y1) ** 2) <= tolerance;
        }

        const t = Math.max(0, Math.min(1, ((x - this.x1) * dx + (y - this.y1) * dy) / (length * length)));
        const projX = this.x1 + t * dx;
        const projY = this.y1 + t * dy;
        const distance = Math.sqrt((x - projX) ** 2 + (y - projY) ** 2);

        return distance <= tolerance;
    }

    toJSON() {
        return {
            type: this.type,
            x1: this.x1,
            y1: this.y1,
            x2: this.x2,
            y2: this.y2,
            style: this.style,
            layer: this.layer
        };
    }

    toSVG() {
        return `<line x1="${this.x1}" y1="${this.y1}" x2="${this.x2}" y2="${this.y2}" stroke="${this.style.strokeColor}" stroke-width="${this.style.lineWidth}" />`;
    }
}

// Rectangle object
class RectangleObject extends DrawableObject {
    constructor(x, y, width, height, style) {
        super(style);
        this.type = 'rectangle';
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    render(ctx, selected = false) {
        this.applyStyle(ctx);
        ctx.beginPath();
        ctx.rect(this.x, this.y, this.width, this.height);
        if (this.style.fill) {
            ctx.fill();
        }
        ctx.stroke();

        if (selected) {
            this.drawHandles(ctx);
        }
    }

    drawHandles(ctx) {
        ctx.fillStyle = '#00ff00';
        const handles = [
            [this.x, this.y],
            [this.x + this.width, this.y],
            [this.x + this.width, this.y + this.height],
            [this.x, this.y + this.height]
        ];
        handles.forEach(([hx, hy]) => {
            ctx.fillRect(hx - 4, hy - 4, 8, 8);
        });
    }

    containsPoint(x, y, tolerance) {
        const minX = Math.min(this.x, this.x + this.width);
        const maxX = Math.max(this.x, this.x + this.width);
        const minY = Math.min(this.y, this.y + this.height);
        const maxY = Math.max(this.y, this.y + this.height);

        // Check if point is near the border
        const onBorder = (
            (x >= minX - tolerance && x <= maxX + tolerance &&
             (Math.abs(y - minY) <= tolerance || Math.abs(y - maxY) <= tolerance)) ||
            (y >= minY - tolerance && y <= maxY + tolerance &&
             (Math.abs(x - minX) <= tolerance || Math.abs(x - maxX) <= tolerance))
        );

        // If filled, also check if point is inside
        if (this.style.fill) {
            return onBorder || (x >= minX && x <= maxX && y >= minY && y <= maxY);
        }

        return onBorder;
    }

    toJSON() {
        return {
            type: this.type,
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
            style: this.style,
            layer: this.layer
        };
    }

    toSVG() {
        let svg = `<rect x="${this.x}" y="${this.y}" width="${this.width}" height="${this.height}" stroke="${this.style.strokeColor}" stroke-width="${this.style.lineWidth}"`;
        if (this.style.fill) {
            svg += ` fill="${this.style.fillColor}"`;
        } else {
            svg += ` fill="none"`;
        }
        svg += ` />`;
        return svg;
    }
}

// Circle object
class CircleObject extends DrawableObject {
    constructor(x, y, radius, style) {
        super(style);
        this.type = 'circle';
        this.x = x;
        this.y = y;
        this.radius = radius;
    }

    render(ctx, selected = false) {
        this.applyStyle(ctx);
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.abs(this.radius), 0, Math.PI * 2);
        if (this.style.fill) {
            ctx.fill();
        }
        ctx.stroke();

        if (selected) {
            this.drawHandles(ctx);
        }
    }

    drawHandles(ctx) {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x - 4, this.y - 4, 8, 8);
        ctx.fillRect(this.x + this.radius - 4, this.y - 4, 8, 8);
    }

    containsPoint(x, y, tolerance) {
        const distance = Math.sqrt((x - this.x) ** 2 + (y - this.y) ** 2);
        const radius = Math.abs(this.radius);

        if (this.style.fill) {
            return distance <= radius + tolerance;
        }

        return Math.abs(distance - radius) <= tolerance;
    }

    toJSON() {
        return {
            type: this.type,
            x: this.x,
            y: this.y,
            radius: this.radius,
            style: this.style,
            layer: this.layer
        };
    }

    toSVG() {
        let svg = `<circle cx="${this.x}" cy="${this.y}" r="${Math.abs(this.radius)}" stroke="${this.style.strokeColor}" stroke-width="${this.style.lineWidth}"`;
        if (this.style.fill) {
            svg += ` fill="${this.style.fillColor}"`;
        } else {
            svg += ` fill="none"`;
        }
        svg += ` />`;
        return svg;
    }
}

// Polygon object
class PolygonObject extends DrawableObject {
    constructor(points, style) {
        super(style);
        this.type = 'polygon';
        this.points = points || [];
    }

    addPoint(x, y) {
        this.points.push({ x, y });
    }

    render(ctx, selected = false) {
        if (this.points.length < 2) return;

        this.applyStyle(ctx);
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);

        for (let i = 1; i < this.points.length; i++) {
            ctx.lineTo(this.points[i].x, this.points[i].y);
        }

        if (this.points.length > 2) {
            ctx.closePath();
            if (this.style.fill) {
                ctx.fill();
            }
        }

        ctx.stroke();

        if (selected) {
            this.drawHandles(ctx);
        }
    }

    drawHandles(ctx) {
        ctx.fillStyle = '#00ff00';
        this.points.forEach(point => {
            ctx.fillRect(point.x - 4, point.y - 4, 8, 8);
        });
    }

    containsPoint(x, y, tolerance) {
        if (this.points.length < 2) return false;

        // Check if point is near any edge
        for (let i = 0; i < this.points.length; i++) {
            const p1 = this.points[i];
            const p2 = this.points[(i + 1) % this.points.length];

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const length = Math.sqrt(dx * dx + dy * dy);

            if (length === 0) continue;

            const t = Math.max(0, Math.min(1, ((x - p1.x) * dx + (y - p1.y) * dy) / (length * length)));
            const projX = p1.x + t * dx;
            const projY = p1.y + t * dy;
            const distance = Math.sqrt((x - projX) ** 2 + (y - projY) ** 2);

            if (distance <= tolerance) return true;
        }

        // If filled, check if point is inside polygon
        if (this.style.fill && this.points.length > 2) {
            let inside = false;
            for (let i = 0, j = this.points.length - 1; i < this.points.length; j = i++) {
                const xi = this.points[i].x, yi = this.points[i].y;
                const xj = this.points[j].x, yj = this.points[j].y;
                const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
                if (intersect) inside = !inside;
            }
            return inside;
        }

        return false;
    }

    toJSON() {
        return {
            type: this.type,
            points: this.points,
            style: this.style,
            layer: this.layer
        };
    }

    toSVG() {
        if (this.points.length < 2) return '';
        const pointsStr = this.points.map(p => `${p.x},${p.y}`).join(' ');
        let svg = `<polygon points="${pointsStr}" stroke="${this.style.strokeColor}" stroke-width="${this.style.lineWidth}"`;
        if (this.style.fill) {
            svg += ` fill="${this.style.fillColor}"`;
        } else {
            svg += ` fill="none"`;
        }
        svg += ` />`;
        return svg;
    }
}

// Text object
class TextObject extends DrawableObject {
    constructor(x, y, text, style) {
        super(style);
        this.type = 'text';
        this.x = x;
        this.y = y;
        this.text = text || 'Text';
        this.fontSize = style.fontSize || 20;
    }

    render(ctx, selected = false) {
        this.applyStyle(ctx);
        ctx.font = `${this.fontSize}px Arial`;
        ctx.fillStyle = this.style.strokeColor;
        ctx.fillText(this.text, this.x, this.y);

        if (selected) {
            this.drawHandles(ctx);
        }
    }

    drawHandles(ctx) {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x - 4, this.y - 4, 8, 8);
    }

    containsPoint(x, y, tolerance) {
        // Approximate text bounds
        const width = this.text.length * this.fontSize * 0.6;
        const height = this.fontSize;

        return x >= this.x - tolerance && x <= this.x + width + tolerance &&
               y >= this.y - height - tolerance && y <= this.y + tolerance;
    }

    toJSON() {
        return {
            type: this.type,
            x: this.x,
            y: this.y,
            text: this.text,
            style: { ...this.style, fontSize: this.fontSize },
            layer: this.layer
        };
    }

    toSVG() {
        return `<text x="${this.x}" y="${this.y}" font-size="${this.fontSize}" fill="${this.style.strokeColor}">${this.text}</text>`;
    }
}
