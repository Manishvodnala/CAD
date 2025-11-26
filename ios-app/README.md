# CAD Software - iOS App

Native iOS application for CAD Software built with SwiftUI and SceneKit.

## Features

- **User Authentication**: Secure login and registration
- **Project Management**: Create, view, and manage CAD projects
- **3D Editor**: Interactive 3D CAD editor with SceneKit
- **File Support**: Import and export DXF, STL, OBJ formats
- **Real-time Sync**: Connects to backend microservices
- **Native Performance**: Built with Swift for optimal iOS performance

## Requirements

- iOS 16.0+
- Xcode 15.0+
- Swift 5.9+
- Active backend services (see main README)

## Getting Started

### 1. Open in Xcode

```bash
cd ios-app
open CADApp.xcodeproj
```

### 2. Configure Backend URL

Update the API base URL in `APIClient.swift`:

```swift
// For simulator (localhost)
private let baseURL = "http://localhost:3000"

// For device (use your computer's IP)
private let baseURL = "http://192.168.1.X:3000"

// For production
private let baseURL = "https://your-api-domain.com"
```

### 3. Build and Run

1. Select a target device/simulator
2. Press `Cmd+R` to build and run
3. Register a new account or login

## Architecture

### SwiftUI Views

- **LoginView**: User authentication
- **RegisterView**: New user registration
- **DashboardView**: Overview of projects and stats
- **ProjectListView**: List of all projects
- **CADEditorView**: 3D CAD editor with tools
- **ProfileView**: User profile and settings

### View Models

- **AuthenticationManager**: Manages user authentication state
- **DashboardViewModel**: Dashboard data and logic
- **ProjectListViewModel**: Project list management
- **CADEditorViewModel**: 3D editor state and operations

### Models

- **User**: User data model
- **Project**: Project data model
- **CADFile**: File metadata model

### Services

- **APIClient**: Backend API communication
  - RESTful API calls
  - JWT authentication
  - Error handling

## Project Structure

```
CADApp/
├── CADApp.swift              # App entry point
├── ContentView.swift         # Root view
├── Views/                    # UI views
│   ├── Auth/
│   │   ├── LoginView.swift
│   │   └── RegisterView.swift
│   ├── Dashboard/
│   │   └── DashboardView.swift
│   ├── Projects/
│   │   ├── ProjectListView.swift
│   │   └── CreateProjectView.swift
│   ├── Editor/
│   │   ├── CADEditorView.swift
│   │   └── SceneKitView.swift
│   └── Profile/
│       └── ProfileView.swift
├── ViewModels/               # Business logic
│   ├── AuthenticationManager.swift
│   ├── DashboardViewModel.swift
│   ├── ProjectListViewModel.swift
│   └── CADEditorViewModel.swift
├── Models/                   # Data models
│   ├── User.swift
│   └── Project.swift
├── Services/                 # API and services
│   └── APIClient.swift
└── Assets.xcassets/         # Images and colors

```

## SceneKit Integration

The app uses SceneKit for 3D rendering:

- **Scene Setup**: Camera, lighting, grid
- **Geometry**: Create and manipulate 3D shapes
- **Interaction**: Orbit controls, pan, zoom
- **Export**: Generate previews and exports

## API Integration

The app communicates with the backend microservices:

```swift
// Authentication
POST /api/users/login
POST /api/users/register
GET  /api/users/profile

// Projects
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
DELETE /api/projects/:id

// Files
POST /api/projects/:id/files
```

## Building for Production

### 1. Update Configuration

- Set production API URL
- Configure code signing
- Set bundle identifier
- Update version and build numbers

### 2. Archive

1. Select "Any iOS Device" as target
2. Product → Archive
3. Wait for build to complete

### 3. Distribute

1. Open Organizer (Window → Organizer)
2. Select archive
3. Click "Distribute App"
4. Choose distribution method:
   - App Store Connect
   - TestFlight
   - Ad Hoc
   - Enterprise

## App Store Submission

### Required Assets

- App icon (1024x1024)
- Screenshots (all required sizes)
- App preview video (optional)
- App description
- Keywords
- Privacy policy URL
- Support URL

### App Store Information

**Category**: Productivity / Graphics & Design

**Keywords**: CAD, design, 3D, modeling, engineering, drafting

**Description**: Professional CAD software for iOS with 3D modeling, project management, and file import/export capabilities.

**Privacy**:
- Collects user account information
- Syncs projects to cloud
- No third-party tracking

## Testing

### Unit Tests

```bash
# Run tests in Xcode
Cmd+U

# Or via command line
xcodebuild test -scheme CADApp -destination 'platform=iOS Simulator,name=iPhone 15'
```

### TestFlight

1. Upload build to App Store Connect
2. Add internal/external testers
3. Distribute for testing

## Performance

- **Lazy Loading**: Projects loaded on demand
- **Image Caching**: Thumbnails cached locally
- **Background Sync**: Non-blocking API calls
- **Memory Management**: Proper resource cleanup

## Troubleshooting

### Connection Issues

- Ensure backend services are running
- Check API URL configuration
- Verify network permissions in Info.plist
- For device testing, use computer's IP address

### Build Errors

- Clean build folder: Shift+Cmd+K
- Update dependencies
- Check signing certificates
- Verify minimum iOS version

### Scene Kit Issues

- Ensure device supports Metal
- Check 3D file formats
- Monitor memory usage
- Test on physical device

## Future Enhancements

- [ ] Offline mode with local storage
- [ ] Apple Pencil support for sketching
- [ ] ARKit integration for AR visualization
- [ ] iPad split-view multitasking
- [ ] CloudKit sync
- [ ] Widget support
- [ ] Shortcuts integration
- [ ] Live Activities

## Contributing

See main CONTRIBUTING.md for guidelines.

## License

See LICENSE file for details.

## Support

For issues specific to iOS app:
- Check iOS-specific documentation
- Test on latest iOS version
- Provide device model and iOS version in bug reports
