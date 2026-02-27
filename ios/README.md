# Chronicle iOS (SwiftUI)

This folder contains a native iOS SwiftUI client for Chronicle.

## What was added

- `ChronicleIOS.xcodeproj` Xcode project
- SwiftUI app target with:
  - Entry list screen
  - Entry detail screen (snapshot, trips, reflection answers)
  - Create entry sheet
- Lightweight API client targeting the existing backend routes (`/api/entries`, `/api/entries/:year/:month`).

## Run in Xcode

1. Open `ios/ChronicleIOS.xcodeproj` in Xcode 15+.
2. Choose an iPhone simulator.
3. Run the app.

By default, API requests use `http://localhost:5000`.

For simulator networking to a different host, set an environment variable in the scheme:

- `CHRONICLE_API_BASE_URL` = e.g. `http://127.0.0.1:5000` or your LAN URL.

## Notes

- This is a clean starting point for a full migration from the React client.
- The existing Node/Express backend remains unchanged.
