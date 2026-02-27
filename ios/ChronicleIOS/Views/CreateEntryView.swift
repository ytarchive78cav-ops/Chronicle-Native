import SwiftUI

struct CreateEntryView: View {
    @Environment(\.dismiss) private var dismiss
    @ObservedObject var viewModel: HomeViewModel

    @State private var year = Calendar.current.component(.year, from: Date())
    @State private var month = Calendar.current.component(.month, from: Date())
    @State private var primaryValue = ""
    @State private var location = ""
    @State private var schoolWork = ""
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                Stepper("Year: \(year)", value: $year, in: 1900...2200)
                Picker("Month", selection: $month) {
                    ForEach(1..<13) { month in
                        Text(DateFormatter.monthSymbols[month - 1]).tag(month)
                    }
                }
                TextField("Primary value", text: $primaryValue)
                TextField("Living location", text: $location)
                TextField("School / Work summary", text: $schoolWork)
            }
            .navigationTitle("New Entry")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        Task {
                            isSaving = true
                            let created = await viewModel.createEntry(
                                year: year,
                                month: month,
                                primaryValue: primaryValue,
                                location: location,
                                schoolWork: schoolWork
                            )
                            isSaving = false
                            if created {
                                dismiss()
                            }
                        }
                    }
                    .disabled(isSaving)
                }
            }
        }
    }
}
