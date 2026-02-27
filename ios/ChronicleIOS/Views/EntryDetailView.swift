import SwiftUI

struct EntryDetailView: View {
    let entry: Entry
    @ObservedObject var viewModel: HomeViewModel

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                GroupBox("Monthly Snapshot") {
                    VStack(alignment: .leading, spacing: 8) {
                        DetailRow(label: "Primary Value", value: viewModel.selectedEntry?.primaryValue)
                        DetailRow(label: "Living Location", value: viewModel.selectedEntry?.livingLocation)
                        DetailRow(label: "School / Work", value: viewModel.selectedEntry?.schoolWork)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }

                GroupBox("Trips") {
                    if let trips = viewModel.selectedEntry?.trips, !trips.isEmpty {
                        ForEach(trips) { trip in
                            VStack(alignment: .leading) {
                                Text(trip.place).bold()
                                Text(trip.description ?? "No description")
                                    .foregroundStyle(.secondary)
                            }
                            .padding(.vertical, 4)
                        }
                    } else {
                        Text("No trips logged.")
                            .foregroundStyle(.secondary)
                    }
                }

                GroupBox("Reflection Answers") {
                    if let answers = viewModel.selectedEntry?.answers, !answers.isEmpty {
                        ForEach(answers) { answer in
                            VStack(alignment: .leading, spacing: 4) {
                                Text(answer.question.text).font(.headline)
                                Text(answer.text)
                            }
                            .padding(.vertical, 4)
                        }
                    } else {
                        Text("No answers yet.")
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .padding()
        }
        .navigationTitle(entry.displayTitle)
        .task {
            await viewModel.loadEntryDetail(for: entry)
        }
    }
}

private struct DetailRow: View {
    let label: String
    let value: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text((value?.isEmpty == false ? value : "Not set") ?? "Not set")
        }
    }
}
