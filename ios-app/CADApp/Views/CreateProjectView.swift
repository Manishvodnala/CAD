import SwiftUI

struct CreateProjectView: View {
    @Environment(\.dismiss) var dismiss
    @StateObject private var viewModel = CreateProjectViewModel()

    @State private var name = ""
    @State private var description = ""
    @State private var selectedUnit = "mm"

    let units = ["mm", "cm", "m", "in", "ft"]

    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Project Information")) {
                    TextField("Project Name", text: $name)

                    TextField("Description (optional)", text: $description, axis: .vertical)
                        .lineLimit(3...6)
                }

                Section(header: Text("Settings")) {
                    Picker("Units", selection: $selectedUnit) {
                        ForEach(units, id: \.self) { unit in
                            Text(unit).tag(unit)
                        }
                    }
                }
            }
            .navigationTitle("New Project")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button("Cancel") {
                        dismiss()
                    }
                }

                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Create") {
                        createProject()
                    }
                    .disabled(name.isEmpty || viewModel.isLoading)
                }
            }
            .alert("Error", isPresented: $viewModel.showError) {
                Button("OK", role: .cancel) { }
            } message: {
                Text(viewModel.errorMessage)
            }
        }
    }

    private func createProject() {
        Task {
            let success = await viewModel.createProject(
                name: name,
                description: description,
                units: selectedUnit
            )

            if success {
                dismiss()
            }
        }
    }
}

struct CreateProjectView_Previews: PreviewProvider {
    static var previews: some View {
        CreateProjectView()
    }
}
