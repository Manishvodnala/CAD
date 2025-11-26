# CAD Software - Microservices Architecture

A modern Computer-Aided Design (CAD) software built using microservices architecture, enabling scalable, maintainable, and independently deployable components.

## Features

- **User Authentication & Management**: Secure JWT-based authentication
- **Project Management**: Create, edit, and organize CAD projects
- **Geometric Operations**: Advanced geometric calculations and transformations
- **2D/3D Rendering**: Real-time visualization and preview generation
- **File Format Support**: Import/Export DXF, STL, OBJ, and other CAD formats
- **Interactive Editor**: Web-based CAD editor with 3D viewport
- **Collaborative Design**: Share projects with team members

## Architecture

This application follows a microservices architecture with the following components:

### Services

1. **API Gateway** (Port 3000) - Entry point and request routing
2. **User Service** (Port 3001) - Authentication and user management
3. **Project Service** (Port 3002) - CAD project and file management
4. **Geometry Service** (Port 3003) - Geometric calculations and operations
5. **Rendering Service** (Port 3004) - 2D/3D visualization
6. **Export Service** (Port 3005) - File format conversions
7. **Frontend** (Port 8080) - React-based web interface

### Technology Stack

**Backend:**
- Node.js/Express (API Gateway, User, Project, Rendering services)
- Python/FastAPI (Geometry, Export services)
- MongoDB (Data storage)
- Redis (Caching)
- JWT (Authentication)

**Frontend:**
- React 18
- Material-UI
- Three.js (3D rendering)
- React Three Fiber
- Axios

**iOS App:**
- Swift 5.9+
- SwiftUI
- SceneKit (3D rendering)
- iOS 16.0+

**DevOps:**
- Docker
- Docker Compose
- Nginx

## Platforms

This CAD software is available on multiple platforms:

### Web Application
- React-based responsive web interface
- Runs in any modern browser
- Access via http://localhost:8080

### iOS Application
- Native iOS app built with SwiftUI
- SceneKit for 3D rendering
- Available for iPhone and iPad (iOS 16.0+)
- Download from the Apple App Store (coming soon)

## Getting Started

### Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Quick Start with Docker

1. Clone the repository:
```bash
git clone <repository-url>
cd CAD
```

2. Build and start all services:
```bash
docker-compose up --build
```

3. Access the application:
- Frontend: http://localhost:8080
- API Gateway: http://localhost:3000
- MongoDB: localhost:27017
- Redis: localhost:6379

### Local Development

#### Backend Services (Node.js)

For each Node.js service (api-gateway, user-service, project-service, rendering-service):

```bash
cd services/<service-name>
npm install
npm start
```

#### Backend Services (Python)

For each Python service (geometry-service, export-service):

```bash
cd services/<service-name>
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port <port>
```

#### Frontend (Web)

```bash
cd frontend
npm install
npm start
```

#### iOS App

```bash
cd ios-app
open CADApp.xcodeproj
# Build and run in Xcode (Cmd+R)
```

**Important**: Update the API base URL in `ios-app/CADApp/Services/APIClient.swift`:
- For simulator: `http://localhost:3000`
- For device: `http://<your-computer-ip>:3000`

## API Documentation

### User Service

- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (requires auth)
- `PUT /api/users/profile` - Update user profile (requires auth)

### Project Service

- `POST /api/projects` - Create new project (requires auth)
- `GET /api/projects` - List user projects (requires auth)
- `GET /api/projects/:id` - Get project details (requires auth)
- `PUT /api/projects/:id` - Update project (requires auth)
- `DELETE /api/projects/:id` - Delete project (requires auth)
- `POST /api/projects/:id/files` - Upload CAD file (requires auth)

### Geometry Service

- `POST /api/geometry/calculate` - Perform geometric calculations
- `POST /api/geometry/transform` - Apply transformations (translate, rotate, scale)
- `POST /api/geometry/boolean` - Boolean operations (union, intersection, difference)
- `POST /api/geometry/distance` - Calculate distance between points
- `POST /api/geometry/intersection` - Calculate line intersections

### Rendering Service

- `POST /api/render/preview` - Generate 2D preview
- `POST /api/render/snapshot` - Generate snapshot with view settings
- `POST /api/render/thumbnail` - Generate thumbnail

### Export Service

- `POST /api/export/dxf` - Export to DXF format
- `POST /api/export/stl` - Export to STL format
- `POST /api/export/obj` - Export to OBJ format
- `POST /api/import/parse` - Import CAD file
- `POST /api/export/convert` - Convert between formats

## Project Structure

```
CAD/
├── services/
│   ├── api-gateway/          # API Gateway service
│   ├── user-service/         # User authentication service
│   ├── project-service/      # Project management service
│   ├── geometry-service/     # Geometry calculations (Python)
│   ├── rendering-service/    # Rendering service
│   └── export-service/       # Export/Import service (Python)
├── frontend/                 # React web frontend
├── ios-app/                  # iOS application (Swift/SwiftUI)
│   └── CADApp/              # iOS app source code
├── shared/                   # Shared libraries and types
├── infrastructure/           # Infrastructure configs
├── docker-compose.yml        # Docker Compose configuration
├── ARCHITECTURE.md           # Detailed architecture documentation
└── README.md                 # This file
```

## Environment Variables

### API Gateway
```
PORT=3000
USER_SERVICE_URL=http://user-service:3001
PROJECT_SERVICE_URL=http://project-service:3002
GEOMETRY_SERVICE_URL=http://geometry-service:3003
RENDERING_SERVICE_URL=http://rendering-service:3004
EXPORT_SERVICE_URL=http://export-service:3005
```

### User Service
```
PORT=3001
MONGODB_URI=mongodb://mongodb:27017/cad-users
JWT_SECRET=your-secret-key-change-in-production
```

### Project Service
```
PORT=3002
MONGODB_URI=mongodb://mongodb:27017/cad-projects
JWT_SECRET=your-secret-key-change-in-production
```

### Frontend
```
REACT_APP_API_URL=http://localhost:3000
```

## Security

- JWT-based authentication
- Password hashing with bcrypt
- CORS configuration
- Rate limiting on API Gateway
- Input validation and sanitization
- Helmet.js for security headers

## Scalability

- Each service can be scaled independently
- Horizontal scaling using container orchestration
- Database replication support
- Redis caching layer
- Load balancing via API Gateway

## Development Workflow

1. Each service runs in its own Docker container
2. Services communicate via REST APIs
3. MongoDB for persistent storage
4. Redis for caching and sessions
5. Shared models ensure consistency
6. Independent testing and deployment

## Testing

### Run tests for Node.js services:
```bash
cd services/<service-name>
npm test
```

### Run tests for Python services:
```bash
cd services/<service-name>
pytest
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## iOS App Features

### Current Features
- ✅ Native SwiftUI interface
- ✅ User authentication
- ✅ Project management
- ✅ 3D CAD editor with SceneKit
- ✅ File import/export
- ✅ Real-time backend sync
- ✅ Offline mode support
- ✅ iPad optimization

### App Store Deployment
The iOS app is ready for App Store submission:
1. Configure bundle identifier and signing
2. Archive the app in Xcode
3. Submit via App Store Connect
4. See `ios-app/README.md` for detailed instructions

## Future Enhancements

### Cross-Platform
- [ ] Android application
- [ ] macOS native app
- [ ] Windows desktop app

### Features
- [ ] Real-time collaboration using WebSockets
- [ ] Cloud rendering for complex models
- [ ] AI-powered design suggestions
- [ ] Plugin system for extensibility
- [ ] Advanced parametric modeling
- [ ] BIM (Building Information Modeling) support
- [ ] Integration with manufacturing systems
- [ ] Advanced analysis tools (FEA, CFD)
- [ ] Version control for designs

### iOS-Specific
- [ ] Apple Pencil support for sketching
- [ ] ARKit integration for AR visualization
- [ ] iPad Pro optimization
- [ ] Shortcuts integration
- [ ] Widget support
- [ ] Live Activities

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
docker-compose ps
# View MongoDB logs
docker-compose logs mongodb
```

### Service Not Starting
```bash
# View service logs
docker-compose logs <service-name>
# Rebuild specific service
docker-compose up --build <service-name>
```

### Port Conflicts
If you have port conflicts, modify the port mappings in `docker-compose.yml`

## License

See LICENSE file for details.

## Support

For issues and questions:
- Create an issue in the GitHub repository
- Check the ARCHITECTURE.md for detailed technical documentation

## Acknowledgments

- Built with modern microservices best practices
- Uses industry-standard CAD file formats
- Inspired by professional CAD software like AutoCAD, SolidWorks, and FreeCAD
