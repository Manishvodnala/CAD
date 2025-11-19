/**
 * Project routes
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.dxf', '.stl', '.obj', '.step', '.iges', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed types: ' + allowedTypes.join(', ')));
    }
  }
});

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation error',
        details: errors.array()
      }
    });
  }
  next();
};

// Create new project
router.post('/', authenticateToken, [
  body('name').trim().notEmpty().withMessage('Project name required'),
  body('description').optional().trim()
], validate, async (req, res) => {
  try {
    const { name, description, tags, metadata } = req.body;

    const project = new Project({
      name,
      description,
      owner: req.user.id,
      tags: tags || [],
      metadata: metadata || {}
    });

    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    console.error('Project creation error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to create project',
        details: error.message
      }
    });
  }
});

// Get all projects for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, tags } = req.query;

    const query = {
      $or: [
        { owner: req.user.id },
        { 'collaborators.userId': req.user.id }
      ]
    };

    if (status) {
      query.status = status;
    }

    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    const projects = await Project.find(query).sort({ lastModified: -1 });

    res.json({
      success: true,
      data: projects
    });
  } catch (error) {
    console.error('Project fetch error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch projects',
        details: error.message
      }
    });
  }
});

// Get project by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Project not found'
        }
      });
    }

    // Check access
    const hasAccess = project.owner === req.user.id ||
                     project.collaborators.some(c => c.userId === req.user.id);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied'
        }
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Project fetch error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch project',
        details: error.message
      }
    });
  }
});

// Update project
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Project not found'
        }
      });
    }

    // Only owner can update
    if (project.owner !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Only project owner can update'
        }
      });
    }

    const { name, description, status, tags, metadata } = req.body;

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status;
    if (tags) project.tags = tags;
    if (metadata) project.metadata = { ...project.metadata, ...metadata };

    await project.save();

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    console.error('Project update error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to update project',
        details: error.message
      }
    });
  }
});

// Delete project
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Project not found'
        }
      });
    }

    // Only owner can delete
    if (project.owner !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Only project owner can delete'
        }
      });
    }

    project.status = 'deleted';
    await project.save();

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Project deletion error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to delete project',
        details: error.message
      }
    });
  }
});

// Upload file to project
router.post('/:id/files', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'No file uploaded'
        }
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Project not found'
        }
      });
    }

    // Check access
    const hasAccess = project.owner === req.user.id ||
                     project.collaborators.some(c => c.userId === req.user.id && c.role !== 'viewer');

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied'
        }
      });
    }

    const fileType = path.extname(req.file.originalname).slice(1).toLowerCase();

    project.files.push({
      name: req.file.originalname,
      type: fileType,
      size: req.file.size,
      path: req.file.path
    });

    await project.save();

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: project
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to upload file',
        details: error.message
      }
    });
  }
});

module.exports = router;
