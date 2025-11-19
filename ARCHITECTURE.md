# CAD Software - Microservices Architecture

## Overview
This CAD (Computer-Aided Design) software is built using a microservices architecture, enabling scalability, maintainability, and independent deployment of components.

## Architecture Diagram

```
┌─────────────┐
│   Frontend  │ (React - Port 8080)
│  (React UI) │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────────────┐
│        API Gateway (Port 3000)      │
│     (Routing & Load Balancing)      │
└──────────────┬──────────────────────┘
               │
       ┌───────┴────────┬─────────┬─────────┬─────────┐
       ↓                ↓         ↓         ↓         ↓
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│   User   │   │ Project  │   │ Geometry │   │Rendering │   │  Export  │
│ Service  │   │ Service  │   │ Service  │   │ Service  │   │ Service  │
│(Port 3001)   │(Port 3002)   │(Port 3003)   │(Port 3004)   │(Port 3005)│
└────┬─────┘   └────┬─────┘   └────┬─────┘   └────┬─────┘   └────┬─────┘
     │              │              │              │              │
     ↓              ↓              ↓              ↓              ↓
┌────────────────────────────────────────────────────────────────────┐
│                     Databases & Storage                            │
│  (MongoDB/PostgreSQL for services, Redis for caching)              │
└────────────────────────────────────────────────────────────────────┘
```

## Services Description

### 1. API Gateway (Node.js/Express)
- **Port**: 3000
- **Responsibilities**:
  - Route requests to appropriate microservices
  - Load balancing
  - Authentication middleware
  - Rate limiting
  - Request/Response logging

### 2. User Service (Node.js/Express)
- **Port**: 3001
- **Responsibilities**:
  - User registration and authentication
  - JWT token generation and validation
  - User profile management
  - Role-based access control (RBAC)
- **Database**: MongoDB

### 3. Project Service (Node.js/Express)
- **Port**: 3002
- **Responsibilities**:
  - Create, read, update, delete CAD projects
  - File metadata management
  - Version control for CAD files
  - Project sharing and permissions
- **Database**: MongoDB

### 4. Geometry Service (Python/FastAPI)
- **Port**: 3003
- **Responsibilities**:
  - Geometric calculations (intersections, unions, differences)
  - Mesh operations
  - Boolean operations
  - Geometric transformations
  - Parametric curve/surface calculations
- **Libraries**: NumPy, SciPy, shapely

### 5. Rendering Service (Node.js/Express)
- **Port**: 3004
- **Responsibilities**:
  - Generate 2D/3D previews
  - Handle viewport operations
  - Convert geometry to renderable format
  - Texture and material management
- **Libraries**: Three.js integration support

### 6. Export Service (Python/FastAPI)
- **Port**: 3005
- **Responsibilities**:
  - Export to various CAD formats (DXF, STL, OBJ, STEP)
  - Import from various CAD formats
  - File format conversions
  - 3D model optimization
- **Libraries**: ezdxf, numpy-stl, trimesh

## Communication Patterns

### Synchronous Communication
- REST APIs for client-server communication
- Service-to-service HTTP calls for immediate responses

### Asynchronous Communication (Future Enhancement)
- Message queues (RabbitMQ/Kafka) for long-running operations
- Event-driven architecture for notifications

## Data Storage

### Databases
- **MongoDB**: User data, project metadata, file metadata
- **PostgreSQL**: Relational data (if needed)
- **Redis**: Caching, session management

### File Storage
- Local file system (development)
- S3-compatible storage (production)

## Security

- JWT-based authentication
- API key authentication for service-to-service communication
- HTTPS in production
- Input validation and sanitization
- CORS configuration

## Scalability

- Each service can be scaled independently
- Horizontal scaling using container orchestration (Docker/Kubernetes)
- Database replication and sharding
- Caching layer for frequently accessed data

## Technology Stack

### Backend Services
- **Node.js/Express**: API Gateway, User Service, Project Service, Rendering Service
- **Python/FastAPI**: Geometry Service, Export Service
- **Databases**: MongoDB, Redis

### Frontend
- **React**: UI framework
- **Three.js**: 3D rendering
- **Material-UI**: Component library
- **Redux**: State management

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Local orchestration
- **Nginx**: Reverse proxy (optional)

## Development Workflow

1. Each service runs in its own Docker container
2. Docker Compose orchestrates all services locally
3. Services communicate via REST APIs
4. Shared models/types ensure consistency
5. Independent testing and deployment

## API Endpoints

### API Gateway
- `GET /health` - Health check
- `/*` - Proxy to respective services

### User Service
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Project Service
- `POST /api/projects` - Create new project
- `GET /api/projects` - List user projects
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/files` - Upload CAD file

### Geometry Service
- `POST /api/geometry/calculate` - Perform geometric calculations
- `POST /api/geometry/transform` - Apply transformations
- `POST /api/geometry/boolean` - Boolean operations

### Rendering Service
- `POST /api/render/preview` - Generate preview
- `POST /api/render/snapshot` - Generate snapshot

### Export Service
- `POST /api/export/dxf` - Export to DXF
- `POST /api/export/stl` - Export to STL
- `POST /api/export/obj` - Export to OBJ
- `POST /api/import/parse` - Import CAD file

## Future Enhancements

1. Real-time collaboration using WebSockets
2. Cloud rendering for complex models
3. AI-powered design suggestions
4. Mobile application
5. Plugin system for extensibility
