import SwiftUI
import SceneKit

struct SceneKitView: UIViewRepresentable {
    let scene: SCNScene

    func makeUIView(context: Context) -> SCNView {
        let sceneView = SCNView()
        sceneView.scene = scene
        sceneView.allowsCameraControl = true
        sceneView.autoenablesDefaultLighting = true
        sceneView.backgroundColor = UIColor(white: 0.95, alpha: 1.0)
        sceneView.showsStatistics = false

        // Add camera
        let cameraNode = SCNNode()
        cameraNode.camera = SCNCamera()
        cameraNode.position = SCNVector3(x: 10, y: 10, z: 10)
        cameraNode.look(at: SCNVector3(0, 0, 0))
        scene.rootNode.addChildNode(cameraNode)

        // Add grid
        addGrid(to: scene)

        return sceneView
    }

    func updateUIView(_ uiView: SCNView, context: Context) {
        uiView.scene = scene
    }

    private func addGrid(to scene: SCNScene) {
        let gridSize: Float = 20
        let gridStep: Float = 1

        // Create grid material
        let material = SCNMaterial()
        material.diffuse.contents = UIColor.lightGray.withAlphaComponent(0.3)

        // Add grid lines
        for i in stride(from: -gridSize, through: gridSize, by: gridStep) {
            // X-axis lines
            let xLine = SCNGeometry.lineFrom(
                vector: SCNVector3(-gridSize, 0, i),
                toVector: SCNVector3(gridSize, 0, i)
            )
            let xLineNode = SCNNode(geometry: xLine)
            xLineNode.geometry?.firstMaterial = material
            scene.rootNode.addChildNode(xLineNode)

            // Z-axis lines
            let zLine = SCNGeometry.lineFrom(
                vector: SCNVector3(i, 0, -gridSize),
                toVector: SCNVector3(i, 0, gridSize)
            )
            let zLineNode = SCNNode(geometry: zLine)
            zLineNode.geometry?.firstMaterial = material
            scene.rootNode.addChildNode(zLineNode)
        }

        // Add axes
        addAxis(to: scene, from: SCNVector3(0, 0, 0), to: SCNVector3(5, 0, 0), color: .red) // X-axis
        addAxis(to: scene, from: SCNVector3(0, 0, 0), to: SCNVector3(0, 5, 0), color: .green) // Y-axis
        addAxis(to: scene, from: SCNVector3(0, 0, 0), to: SCNVector3(0, 0, 5), color: .blue) // Z-axis
    }

    private func addAxis(to scene: SCNScene, from: SCNVector3, to: SCNVector3, color: UIColor) {
        let line = SCNGeometry.lineFrom(vector: from, toVector: to)
        let material = SCNMaterial()
        material.diffuse.contents = color
        line.firstMaterial = material

        let lineNode = SCNNode(geometry: line)
        scene.rootNode.addChildNode(lineNode)
    }
}

extension SCNGeometry {
    static func lineFrom(vector start: SCNVector3, toVector end: SCNVector3) -> SCNGeometry {
        let indices: [Int32] = [0, 1]
        let source = SCNGeometrySource(vertices: [start, end])
        let element = SCNGeometryElement(indices: indices, primitiveType: .line)

        return SCNGeometry(sources: [source], elements: [element])
    }
}
