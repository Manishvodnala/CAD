/**
 * Project Model
 */

const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['dxf', 'stl', 'obj', 'step', 'iges', 'json'],
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  version: {
    type: Number,
    default: 1
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  owner: {
    type: String,
    required: true
  },
  collaborators: [{
    userId: String,
    role: {
      type: String,
      enum: ['viewer', 'editor', 'admin'],
      default: 'viewer'
    }
  }],
  files: [fileSchema],
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  tags: [String],
  metadata: {
    dimensions: {
      width: Number,
      height: Number,
      depth: Number
    },
    units: {
      type: String,
      enum: ['mm', 'cm', 'm', 'in', 'ft'],
      default: 'mm'
    },
    complexity: {
      vertices: Number,
      faces: Number,
      edges: Number
    }
  },
  thumbnail: String,
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update lastModified on save
projectSchema.pre('save', function(next) {
  this.lastModified = new Date();
  next();
});

module.exports = mongoose.model('Project', projectSchema);
