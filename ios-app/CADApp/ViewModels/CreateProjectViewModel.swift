import Foundation
import Combine

@MainActor
class CreateProjectViewModel: ObservableObject {
    @Published var isLoading = false
    @Published var showError = false
    @Published var errorMessage = ""

    private let apiClient = APIClient.shared

    func createProject(name: String, description: String, units: String) async -> Bool {
        isLoading = true

        do {
            _ = try await apiClient.createProject(name: name, description: description, units: units)
            isLoading = false
            return true
        } catch {
            errorMessage = error.localizedDescription
            showError = true
            isLoading = false
            return false
        }
    }
}
