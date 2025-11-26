import SwiftUI
import SceneKit

struct CADEditorView: View {
    let project: Project
    @StateObject private var viewModel: CADEditorViewModel
    @State private var showTools = true
    @State private var selectedTool: Tool = .select

    init(project: Project) {
        self.project = project
        _viewModel = StateObject(wrappedValue: CADEditorViewModel(project: project))
    }

    var body: some View {
        ZStack {
            // 3D Scene View
            SceneKitView(scene: viewModel.scene)
                .edgesIgnoringSafeArea(.all)

            VStack {
                // Top Toolbar
                HStack {
                    Text(project.name)
                        .font(.headline)
                        .padding()
                        .background(Color.white.opacity(0.9))
                        .cornerRadius(8)

                    Spacer()

                    Menu {
                        Button(action: { viewModel.exportProject(.dxf) }) {
                            Label("Export DXF", systemImage: "square.and.arrow.up")
                        }

                        Button(action: { viewModel.exportProject(.stl) }) {
                            Label("Export STL", systemImage: "square.and.arrow.up")
                        }

                        Button(action: { viewModel.exportProject(.obj) }) {
                            Label("Export OBJ", systemImage: "square.and.arrow.up")
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle.fill")
                            .font(.title2)
                            .padding()
                            .background(Color.white.opacity(0.9))
                            .clipShape(Circle())
                    }
                }
                .padding()

                Spacer()

                // Tool Palette
                if showTools {
                    VStack(spacing: 0) {
                        Text("Tools")
                            .font(.caption)
                            .foregroundColor(.secondary)
                            .padding(.top, 8)

                        ScrollView {
                            VStack(spacing: 12) {
                                ToolButton(
                                    tool: .select,
                                    icon: "arrow.up.left.and.arrow.down.right",
                                    isSelected: selectedTool == .select
                                ) {
                                    selectedTool = .select
                                }

                                ToolButton(
                                    tool: .line,
                                    icon: "line.diagonal",
                                    isSelected: selectedTool == .line
                                ) {
                                    selectedTool = .line
                                }

                                ToolButton(
                                    tool: .rectangle,
                                    icon: "rectangle",
                                    isSelected: selectedTool == .rectangle
                                ) {
                                    selectedTool = .rectangle
                                }

                                ToolButton(
                                    tool: .circle,
                                    icon: "circle",
                                    isSelected: selectedTool == .circle
                                ) {
                                    selectedTool = .circle
                                }

                                ToolButton(
                                    tool: .cube,
                                    icon: "cube",
                                    isSelected: selectedTool == .cube
                                ) {
                                    selectedTool = .cube
                                }

                                Divider()

                                ToolButton(
                                    tool: .move,
                                    icon: "move.3d",
                                    isSelected: selectedTool == .move
                                ) {
                                    selectedTool = .move
                                }

                                ToolButton(
                                    tool: .rotate,
                                    icon: "rotate.3d",
                                    isSelected: selectedTool == .rotate
                                ) {
                                    selectedTool = .rotate
                                }

                                ToolButton(
                                    tool: .scale,
                                    icon: "arrow.up.left.and.arrow.down.right",
                                    isSelected: selectedTool == .scale
                                ) {
                                    selectedTool = .scale
                                }
                            }
                            .padding(.vertical, 8)
                        }
                    }
                    .frame(width: 80)
                    .background(Color.white.opacity(0.95))
                    .cornerRadius(12)
                    .shadow(radius: 5)
                }

                // Properties Panel
                VStack(alignment: .leading, spacing: 8) {
                    Text("Properties")
                        .font(.headline)

                    Divider()

                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text("Files:")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Text("\(project.files.count)")
                                .font(.caption)
                        }

                        HStack {
                            Text("Status:")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Text(project.status)
                                .font(.caption)
                        }

                        HStack {
                            Text("Units:")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Text(project.metadata?.units ?? "mm")
                                .font(.caption)
                        }
                    }
                }
                .padding()
                .frame(maxWidth: 250)
                .background(Color.white.opacity(0.95))
                .cornerRadius(12)
                .shadow(radius: 5)
                .padding(.bottom)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ToolButton: View {
    let tool: Tool
    let icon: String
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.title3)
                .frame(width: 50, height: 50)
                .background(isSelected ? Color.blue.opacity(0.2) : Color.clear)
                .foregroundColor(isSelected ? .blue : .primary)
                .cornerRadius(8)
        }
    }
}

enum Tool {
    case select, line, rectangle, circle, cube, move, rotate, scale
}

struct CADEditorView_Previews: PreviewProvider {
    static var previews: some View {
        CADEditorView(project: Project.sample)
    }
}
