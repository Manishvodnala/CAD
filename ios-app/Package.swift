// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CADApp",
    platforms: [
        .iOS(.v16)
    ],
    products: [
        .library(
            name: "CADApp",
            targets: ["CADApp"]
        ),
    ],
    dependencies: [],
    targets: [
        .target(
            name: "CADApp",
            dependencies: []
        ),
        .testTarget(
            name: "CADAppTests",
            dependencies: ["CADApp"]
        ),
    ]
)
