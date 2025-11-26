import Foundation
import Combine

@MainActor
class ProjectListViewModel: ObservableObject {
    @Published var projects: [Project] = []
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient = APIClient.shared

    func loadProjects() {
        isLoading = true

        Task {
            do {
                let fetchedProjects = try await apiClient.getProjects()
                self.projects = fetchedProjects.sorted { $0.lastModified > $1.lastModified }
                self.isLoading = false
            } catch {
                self.errorMessage = error.localizedDescription
                self.isLoading = false
            }
        }
    }

    func deleteProject(_ project: Project) {
        Task {
            do {
                try await apiClient.deleteProject(id: project.id)
                self.projects.removeAll { $0.id == project.id }
            } catch {
                self.errorMessage = error.localizedDescription
            }
        }
    }
}
