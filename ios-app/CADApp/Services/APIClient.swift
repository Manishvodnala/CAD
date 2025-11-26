import Foundation

class APIClient {
    static let shared = APIClient()

    private let baseURL: String
    private let session: URLSession

    private init() {
        // Change this to your backend URL
        self.baseURL = UserDefaults.standard.string(forKey: "apiBaseURL") ?? "http://localhost:3000"

        let configuration = URLSessionConfiguration.default
        configuration.timeoutIntervalForRequest = 30
        self.session = URLSession(configuration: configuration)
    }

    private var authToken: String? {
        UserDefaults.standard.string(forKey: "authToken")
    }

    // MARK: - Authentication

    func login(email: String, password: String) async throws -> AuthData {
        let endpoint = "/api/users/login"
        let body: [String: Any] = [
            "email": email,
            "password": password
        ]

        let response: AuthResponse = try await request(endpoint: endpoint, method: "POST", body: body, requiresAuth: false)

        guard response.success else {
            throw APIError.serverError(response.message ?? "Login failed")
        }

        return response.data
    }

    func register(username: String, email: String, password: String) async throws -> AuthData {
        let endpoint = "/api/users/register"
        let body: [String: Any] = [
            "username": username,
            "email": email,
            "password": password
        ]

        let response: AuthResponse = try await request(endpoint: endpoint, method: "POST", body: body, requiresAuth: false)

        guard response.success else {
            throw APIError.serverError(response.message ?? "Registration failed")
        }

        return response.data
    }

    func getUserProfile() async throws -> User {
        let endpoint = "/api/users/profile"
        let response: APIResponse<User> = try await request(endpoint: endpoint, method: "GET")

        guard response.success else {
            throw APIError.serverError("Failed to fetch profile")
        }

        guard let user = response.data else {
            throw APIError.serverError("No user data received")
        }

        return user
    }

    // MARK: - Projects

    func getProjects() async throws -> [Project] {
        let endpoint = "/api/projects"
        let response: ProjectListResponse = try await request(endpoint: endpoint, method: "GET")

        guard response.success else {
            throw APIError.serverError("Failed to fetch projects")
        }

        return response.data
    }

    func getProject(id: String) async throws -> Project {
        let endpoint = "/api/projects/\(id)"
        let response: ProjectResponse = try await request(endpoint: endpoint, method: "GET")

        guard response.success else {
            throw APIError.serverError("Failed to fetch project")
        }

        return response.data
    }

    func createProject(name: String, description: String, units: String) async throws -> Project {
        let endpoint = "/api/projects"
        let body: [String: Any] = [
            "name": name,
            "description": description,
            "metadata": [
                "units": units
            ]
        ]

        let response: ProjectResponse = try await request(endpoint: endpoint, method: "POST", body: body)

        guard response.success else {
            throw APIError.serverError(response.message ?? "Failed to create project")
        }

        return response.data
    }

    func deleteProject(id: String) async throws {
        let endpoint = "/api/projects/\(id)"
        let _: APIResponse<EmptyResponse> = try await request(endpoint: endpoint, method: "DELETE")
    }

    // MARK: - Helper Methods

    private func request<T: Decodable>(
        endpoint: String,
        method: String,
        body: [String: Any]? = nil,
        requiresAuth: Bool = true
    ) async throws -> T {
        guard let url = URL(string: baseURL + endpoint) else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        if requiresAuth, let token = authToken {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        if let body = body {
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
        }

        let (data, response) = try await session.data(for: request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }

        guard (200...299).contains(httpResponse.statusCode) else {
            if let errorResponse = try? JSONDecoder().decode(ErrorResponse.self, from: data) {
                throw APIError.serverError(errorResponse.error.message)
            }
            throw APIError.httpError(httpResponse.statusCode)
        }

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        return try decoder.decode(T.self, from: data)
    }
}

// MARK: - Response Models

struct APIResponse<T: Codable>: Codable {
    let success: Bool
    let message: String?
    let data: T?
}

struct ErrorResponse: Codable {
    let success: Bool
    let error: ErrorDetail

    struct ErrorDetail: Codable {
        let message: String
        let statusCode: Int?
        let details: String?
    }
}

struct EmptyResponse: Codable {}

// MARK: - API Errors

enum APIError: LocalizedError {
    case invalidURL
    case invalidResponse
    case httpError(Int)
    case serverError(String)
    case decodingError

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .httpError(let code):
            return "HTTP error: \(code)"
        case .serverError(let message):
            return message
        case .decodingError:
            return "Failed to decode response"
        }
    }
}
