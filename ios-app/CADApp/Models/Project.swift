import Foundation

struct Project: Codable, Identifiable {
    let id: String
    var name: String
    var description: String?
    let owner: String
    var collaborators: [Collaborator]
    var files: [CADFile]
    var status: String
    var tags: [String]
    var metadata: ProjectMetadata?
    var thumbnail: String?
    let lastModified: Date
    let createdAt: Date?
    let updatedAt: Date?

    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case name
        case description
        case owner
        case collaborators
        case files
        case status
        case tags
        case metadata
        case thumbnail
        case lastModified
        case createdAt
        case updatedAt
    }

    static var sample: Project {
        Project(
            id: "sample",
            name: "Sample Project",
            description: "A sample CAD project",
            owner: "user123",
            collaborators: [],
            files: [],
            status: "active",
            tags: ["sample"],
            metadata: ProjectMetadata(units: "mm"),
            thumbnail: nil,
            lastModified: Date(),
            createdAt: Date(),
            updatedAt: Date()
        )
    }
}

struct Collaborator: Codable {
    let userId: String
    let role: String
}

struct CADFile: Codable, Identifiable {
    let id: String
    let name: String
    let type: String
    let size: Int
    let path: String
    let version: Int
    let uploadedAt: Date

    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case name
        case type
        case size
        case path
        case version
        case uploadedAt
    }
}

struct ProjectMetadata: Codable {
    var units: String?
    var dimensions: Dimensions?
    var complexity: Complexity?

    struct Dimensions: Codable {
        var width: Double?
        var height: Double?
        var depth: Double?
    }

    struct Complexity: Codable {
        var vertices: Int?
        var faces: Int?
        var edges: Int?
    }
}

struct ProjectResponse: Codable {
    let success: Bool
    let message: String?
    let data: Project
}

struct ProjectListResponse: Codable {
    let success: Bool
    let data: [Project]
}
