import Foundation

enum APIError: LocalizedError {
    case invalidResponse
    case httpError(Int)
    case decodingError

    var errorDescription: String? {
        switch self {
        case .invalidResponse:
            return "Invalid server response."
        case .httpError(let code):
            return "Server returned status code \(code)."
        case .decodingError:
            return "Could not decode server response."
        }
    }
}

final class APIClient {
    static let shared = APIClient()

    private let baseURL: URL
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()

    private init() {
        let configured = ProcessInfo.processInfo.environment["CHRONICLE_API_BASE_URL"]
            ?? "http://localhost:5000"
        self.baseURL = URL(string: configured) ?? URL(string: "http://localhost:5000")!
    }

    func fetchEntries(year: Int? = nil) async throws -> [Entry] {
        var components = URLComponents(url: baseURL.appendingPathComponent("api/entries"), resolvingAgainstBaseURL: false)
        if let year {
            components?.queryItems = [URLQueryItem(name: "year", value: String(year))]
        }
        guard let url = components?.url else { throw APIError.invalidResponse }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        return try await perform(request)
    }

    func fetchEntry(year: Int, month: Int) async throws -> EntryDetail {
        let url = baseURL.appendingPathComponent("api/entries/\(year)/\(month)")
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        return try await perform(request)
    }

    func createEntry(_ payload: CreateEntryRequest) async throws -> Entry {
        let url = baseURL.appendingPathComponent("api/entries")
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try encoder.encode(payload)
        return try await perform(request)
    }

    private func perform<T: Decodable>(_ request: URLRequest) async throws -> T {
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }
        guard 200..<300 ~= httpResponse.statusCode else {
            throw APIError.httpError(httpResponse.statusCode)
        }

        do {
            return try decoder.decode(T.self, from: data)
        } catch {
            throw APIError.decodingError
        }
    }
}
