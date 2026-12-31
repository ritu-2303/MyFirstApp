# MyFirstApp

A React Native CLI app (Android) with Firebase, tasks, a product cart, address management and crash monitoring.

## Features

- **Authentication:** register, login, password reset and email verification (Firebase Auth)
- **Tasks:** add, edit, complete and delete, stored in Firestore
- **Products and cart:** product list, details and a Firestore-backed cart
- **Address management:** pick a location on an OpenStreetMap map, reverse geocoding, form validation, save, edit, delete and set a default address
- **Location permissions:** handles denied, blocked, GPS off and timeout
- **Push notifications:** Firebase Cloud Messaging
- **Deep linking:** `myfirstapp://` URL scheme
- **Crash handling:** error boundaries with fallback screens, and Firebase Crashlytics for JavaScript and native crashes

## Tech stack

React Native 0.89.1, React 19, React Navigation 7, React Native Firebase 27, react-native-webview with Leaflet, react-native-geolocation-service.

## Project structure

```
src/
  components/   Reusable UI (form, map, error boundary)
  config/       Firebase setup
  context/      Cart state
  hooks/        useFetch
  navigation/   Tabs, product stack, deep links
  screens/      App screens
  services/     Auth, addresses, geocoding, location
  utils/        Validation and error reporting
```

## Setup

Requirements: Node.js, Android Studio with the Android SDK, and an Android phone or emulator. See the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment).

1. Install dependencies:

   ```bash
   npm install
   ```

2. In Firebase, enable Authentication (Email/Password), Firestore, Cloud Messaging and Crashlytics.
3. Download `google-services.json` for package `com.myfirstapp` into `android/app/`.
4. Make sure `android/app/debug.keystore` exists. Neither file is stored in Git.
5. Publish the Firestore security rules so that each user can access only their own data under `users/{uid}`.
6. Run the app:

   ```bash
   npx react-native run-android
   ```

## Release build (Windows)

```powershell
cd android
.\gradlew.bat assembleRelease
.\gradlew.bat app:uploadCrashlyticsSymbolFileRelease
adb install -r .\app\build\outputs\apk\release\app-release.apk
```

The release build is currently signed with the debug keystore. Create a release keystore before distributing the app.

## Crash handling

| Error type | What happens |
|---|---|
| Screen render error | Fallback screen, reported to Crashlytics |
| Caught async error | Message or log in the app; most are reported to Crashlytics |
| Native fatal crash | App closes; report is sent on the next launch |

## Map services

The app uses the public OpenStreetMap servers, which are meant for light use. Read the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) and [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) before releasing. Map and address data © OpenStreetMap contributors.

## Limitations

- Android only; Firebase is not configured for iOS.
