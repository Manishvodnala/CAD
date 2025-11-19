/**
 * Shared types and constants for CAD microservices
 */

// User roles
const UserRoles = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest'
};

// Project status
const ProjectStatus = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  DELETED: 'deleted'
};

// File types
const FileTypes = {
  DXF: 'dxf',
  STL: 'stl',
  OBJ: 'obj',
  STEP: 'step',
  IGES: 'iges',
  JSON: 'json'
};

// Geometry operations
const GeometryOperations = {
  UNION: 'union',
  INTERSECTION: 'intersection',
  DIFFERENCE: 'difference',
  TRANSFORM: 'transform',
  SCALE: 'scale',
  ROTATE: 'rotate',
  TRANSLATE: 'translate'
};

// HTTP status codes
const HttpStatus = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

module.exports = {
  UserRoles,
  ProjectStatus,
  FileTypes,
  GeometryOperations,
  HttpStatus
};
