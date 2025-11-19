/**
 * Shared utility functions for CAD microservices
 */

const jwt = require('jsonwebtoken');

/**
 * Generate JWT token
 */
function generateToken(payload, secret, expiresIn = '24h') {
  return jwt.sign(payload, secret, { expiresIn });
}

/**
 * Verify JWT token
 */
function verifyToken(token, secret) {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
}

/**
 * Format error response
 */
function formatErrorResponse(message, statusCode = 500, details = null) {
  return {
    success: false,
    error: {
      message,
      statusCode,
      details
    },
    timestamp: new Date().toISOString()
  };
}

/**
 * Format success response
 */
function formatSuccessResponse(data, message = 'Success') {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  };
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Generate unique ID
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Parse multipart form data
 */
function parseMultipartData(contentType, body) {
  // Simple implementation - in production use a library like busboy
  return body;
}

module.exports = {
  generateToken,
  verifyToken,
  formatErrorResponse,
  formatSuccessResponse,
  isValidEmail,
  generateId,
  parseMultipartData
};
