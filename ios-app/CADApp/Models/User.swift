import Foundation

struct User: Codable, Identifiable {
    let id: String
    let username: String
    let email: String
    let role: String
    var profile: UserProfile?
    let createdAt: Date?
    let updatedAt: Date?

    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case username
        case email
        case role
        case profile
        case createdAt
        case updatedAt
    }
}

struct UserProfile: Codable {
    var firstName: String?
    var lastName: String?
    var avatar: String?
    var bio: String?
}

struct AuthResponse: Codable {
    let success: Bool
    let message: String?
    let data: AuthData
}

struct AuthData: Codable {
    let user: User
    let token: String
}
