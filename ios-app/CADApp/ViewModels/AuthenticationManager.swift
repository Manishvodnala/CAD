import Foundation
import Combine

class AuthenticationManager: ObservableObject {
    @Published var isAuthenticated = false
    @Published var currentUser: User?
    @Published var token: String?

    private let apiClient = APIClient.shared

    init() {
        // Check if token exists in UserDefaults
        if let savedToken = UserDefaults.standard.string(forKey: "authToken") {
            self.token = savedToken
            self.isAuthenticated = true
            loadUserProfile()
        }
    }

    func login(email: String, password: String) async throws {
        let response = try await apiClient.login(email: email, password: password)

        DispatchQueue.main.async {
            self.token = response.token
            self.currentUser = response.user
            self.isAuthenticated = true
            UserDefaults.standard.set(response.token, forKey: "authToken")
        }
    }

    func register(username: String, email: String, password: String) async throws {
        let response = try await apiClient.register(username: username, email: email, password: password)

        DispatchQueue.main.async {
            self.token = response.token
            self.currentUser = response.user
            self.isAuthenticated = true
            UserDefaults.standard.set(response.token, forKey: "authToken")
        }
    }

    func logout() {
        DispatchQueue.main.async {
            self.token = nil
            self.currentUser = nil
            self.isAuthenticated = false
            UserDefaults.standard.removeObject(forKey: "authToken")
        }
    }

    private func loadUserProfile() {
        Task {
            do {
                let user = try await apiClient.getUserProfile()
                DispatchQueue.main.async {
                    self.currentUser = user
                }
            } catch {
                print("Failed to load user profile: \(error)")
                logout()
            }
        }
    }
}
