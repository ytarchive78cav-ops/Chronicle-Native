import Foundation

@MainActor
final class HomeViewModel: ObservableObject {
    @Published var entries: [Entry] = []
    @Published var selectedEntry: EntryDetail?
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient = .shared) {
        self.apiClient = apiClient
    }

    func loadEntries() async {
        isLoading = true
        errorMessage = nil
        do {
            entries = try await apiClient.fetchEntries()
                .sorted { lhs, rhs in
                    lhs.year == rhs.year ? lhs.month > rhs.month : lhs.year > rhs.year
                }
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    func loadEntryDetail(for entry: Entry) async {
        do {
            selectedEntry = try await apiClient.fetchEntry(year: entry.year, month: entry.month)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func createEntry(year: Int, month: Int, primaryValue: String, location: String, schoolWork: String) async -> Bool {
        do {
            let request = CreateEntryRequest(
                userId: 1,
                year: year,
                month: month,
                topPhotoUrl: nil,
                primaryValue: primaryValue.isEmpty ? nil : primaryValue,
                livingLocation: location.isEmpty ? nil : location,
                schoolWork: schoolWork.isEmpty ? nil : schoolWork
            )
            _ = try await apiClient.createEntry(request)
            await loadEntries()
            return true
        } catch {
            errorMessage = error.localizedDescription
            return false
        }
    }
}
