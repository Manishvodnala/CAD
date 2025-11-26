import Foundation
import Combine

@MainActor
class DashboardViewModel: ObservableObject {
    @Published var recentProjects: [Project] = []
    @Published var totalProjects: Int = 0
    @Published var activeProjects: Int = 0
    @Published var isLoading = false

    private let apiClient = APIClient.shared

    func loadData() {
        isLoading = true

        Task {
            do {
                let projects = try await apiClient.getProjects()

                self.recentProjects = Array(projects.prefix(5))
                self.totalProjects = projects.count
                self.activeProjects = projects.filter { $0.status == "active" }.count
                self.isLoading = false
            } catch {
                print("Failed to load dashboard data: \(error)")
                self.isLoading = false
            }
        }
    }
}
