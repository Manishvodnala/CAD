/**
 * Rendering Service - 2D/3D Visualization
 */

const express = require('express');
const cors = require('cors');
const { createCanvas } = require('canvas');
const sharp = require('sharp');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'rendering-service',
    timestamp: new Date().toISOString()
  });
});

/**
 * Generate 2D preview of geometry
 */
app.post('/api/render/preview', async (req, res) => {
  try {
    const { points, width = 800, height = 600, backgroundColor = '#ffffff', strokeColor = '#000000' } = req.body;

    if (!points || !Array.isArray(points)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Points array required'
        }
      });
    }

    // Create canvas
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Set background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Calculate bounds for scaling
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    const padding = 50;

    // Scale points to fit canvas
    const scaleX = (width - 2 * padding) / rangeX;
    const scaleY = (height - 2 * padding) / rangeY;
    const scale = Math.min(scaleX, scaleY);

    const scaledPoints = points.map(p => ({
      x: padding + (p.x - minX) * scale,
      y: height - (padding + (p.y - minY) * scale) // Flip Y axis
    }));

    // Draw shape
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scaledPoints[0].x, scaledPoints[0].y);

    for (let i = 1; i < scaledPoints.length; i++) {
      ctx.lineTo(scaledPoints[i].x, scaledPoints[i].y);
    }

    ctx.closePath();
    ctx.stroke();

    // Draw points
    ctx.fillStyle = '#ff0000';
    scaledPoints.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Convert to base64
    const buffer = canvas.toBuffer('image/png');
    const base64Image = buffer.toString('base64');

    res.json({
      success: true,
      data: {
        image: `data:image/png;base64,${base64Image}`,
        width,
        height
      }
    });
  } catch (error) {
    console.error('Preview generation error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate preview',
        details: error.message
      }
    });
  }
});

/**
 * Generate snapshot with specific view settings
 */
app.post('/api/render/snapshot', async (req, res) => {
  try {
    const {
      geometry,
      width = 800,
      height = 600,
      viewAngle = { x: 0, y: 0, z: 0 },
      backgroundColor = '#ffffff',
      format = 'png'
    } = req.body;

    if (!geometry) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Geometry data required'
        }
      });
    }

    // Create canvas
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Set background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Add grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x <= width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y <= height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw axes
    const centerX = width / 2;
    const centerY = height / 2;

    // X axis (red)
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + 100, centerY);
    ctx.stroke();
    ctx.fillStyle = '#ff0000';
    ctx.font = '14px Arial';
    ctx.fillText('X', centerX + 110, centerY + 5);

    // Y axis (green)
    ctx.strokeStyle = '#00ff00';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX, centerY - 100);
    ctx.stroke();
    ctx.fillStyle = '#00ff00';
    ctx.fillText('Y', centerX + 5, centerY - 110);

    // Z axis (blue) - represented as diagonal
    ctx.strokeStyle = '#0000ff';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX - 70, centerY + 70);
    ctx.stroke();
    ctx.fillStyle = '#0000ff';
    ctx.fillText('Z', centerX - 90, centerY + 85);

    // Convert to buffer
    let buffer;
    if (format === 'png') {
      buffer = canvas.toBuffer('image/png');
    } else if (format === 'jpeg') {
      buffer = canvas.toBuffer('image/jpeg');
    } else {
      buffer = canvas.toBuffer('image/png');
    }

    const base64Image = buffer.toString('base64');

    res.json({
      success: true,
      data: {
        image: `data:image/${format};base64,${base64Image}`,
        width,
        height,
        format
      }
    });
  } catch (error) {
    console.error('Snapshot generation error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate snapshot',
        details: error.message
      }
    });
  }
});

/**
 * Generate thumbnail
 */
app.post('/api/render/thumbnail', async (req, res) => {
  try {
    const { image, width = 200, height = 150 } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Image data required'
        }
      });
    }

    // Extract base64 data
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Resize using sharp
    const thumbnail = await sharp(buffer)
      .resize(width, height, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      })
      .png()
      .toBuffer();

    const thumbnailBase64 = thumbnail.toString('base64');

    res.json({
      success: true,
      data: {
        thumbnail: `data:image/png;base64,${thumbnailBase64}`,
        width,
        height
      }
    });
  } catch (error) {
    console.error('Thumbnail generation error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate thumbnail',
        details: error.message
      }
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Rendering Service running on port ${PORT}`);
});
