import Foundation

struct Entry: Codable, Identifiable {
    let id: Int
    let userId: Int
    let year: Int
    let month: Int
    let topPhotoUrl: String?
    let primaryValue: String?
    let livingLocation: String?
    let schoolWork: String?

    enum CodingKeys: String, CodingKey {
        case id, year, month
        case userId = "user_id"
        case topPhotoUrl = "top_photo_url"
        case primaryValue = "primary_value"
        case livingLocation = "living_location"
        case schoolWork = "school_work"
    }

    var displayTitle: String {
        "\(DateFormatter.monthSymbols[month - 1]) \(year)"
    }
}

struct Trip: Codable, Identifiable {
    let id: Int
    let entryId: Int
    let place: String
    let datesDesc: String?
    let description: String?
    let photoUrls: [String]?

    enum CodingKeys: String, CodingKey {
        case id, place, description
        case entryId = "entry_id"
        case datesDesc = "dates_desc"
        case photoUrls = "photo_urls"
    }
}

struct Question: Codable, Identifiable {
    let id: Int
    let text: String
    let isCore: Bool

    enum CodingKeys: String, CodingKey {
        case id, text
        case isCore = "is_core"
    }
}

struct Answer: Codable, Identifiable {
    let id: Int
    let entryId: Int
    let questionId: Int
    let text: String

    enum CodingKeys: String, CodingKey {
        case id, text
        case entryId = "entry_id"
        case questionId = "question_id"
    }
}

struct AnswerWithQuestion: Codable, Identifiable {
    let id: Int
    let entryId: Int
    let questionId: Int
    let text: String
    let question: Question

    enum CodingKeys: String, CodingKey {
        case id, text, question
        case entryId = "entry_id"
        case questionId = "question_id"
    }
}

struct EntryDetail: Codable {
    let id: Int
    let userId: Int
    let year: Int
    let month: Int
    let topPhotoUrl: String?
    let primaryValue: String?
    let livingLocation: String?
    let schoolWork: String?
    let trips: [Trip]
    let answers: [AnswerWithQuestion]

    enum CodingKeys: String, CodingKey {
        case id, year, month, trips, answers
        case userId = "user_id"
        case topPhotoUrl = "top_photo_url"
        case primaryValue = "primary_value"
        case livingLocation = "living_location"
        case schoolWork = "school_work"
    }
}

struct CreateEntryRequest: Codable {
    let userId: Int
    let year: Int
    let month: Int
    let topPhotoUrl: String?
    let primaryValue: String?
    let livingLocation: String?
    let schoolWork: String?

    enum CodingKeys: String, CodingKey {
        case year, month
        case userId = "user_id"
        case topPhotoUrl = "top_photo_url"
        case primaryValue = "primary_value"
        case livingLocation = "living_location"
        case schoolWork = "school_work"
    }
}
