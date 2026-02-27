import SwiftUI

struct HomeView: View {
    @ObservedObject var viewModel: HomeViewModel
    @State private var showingCreateSheet = false

    var body: some View {
        List(viewModel.entries) { entry in
            NavigationLink {
                EntryDetailView(entry: entry, viewModel: viewModel)
            } label: {
                VStack(alignment: .leading) {
                    Text(entry.displayTitle)
                        .font(.headline)
                    if let value = entry.primaryValue, !value.isEmpty {
                        Text(value)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                    }
                }
            }
        }
        .overlay {
            if viewModel.isLoading {
                ProgressView("Loading entries...")
            } else if viewModel.entries.isEmpty {
                ContentUnavailableView(
                    "No entries yet",
                    systemImage: "book.closed",
                    description: Text("Tap + to add your first monthly Chronicle entry.")
                )
            }
        }
        .navigationTitle("Chronicle")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    showingCreateSheet = true
                } label: {
                    Image(systemName: "plus")
                }
            }
        }
        .task {
            await viewModel.loadEntries()
        }
        .sheet(isPresented: $showingCreateSheet) {
            CreateEntryView(viewModel: viewModel)
        }
        .alert("Error", isPresented: .constant(viewModel.errorMessage != nil)) {
            Button("OK") {
                viewModel.errorMessage = nil
            }
        } message: {
            Text(viewModel.errorMessage ?? "Unknown error")
        }
    }
}
