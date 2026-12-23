# Show Note

<p align="center">
  <img src="resources/icon-small.png" alt="Show Note icon" width="84" />
</p>

**Show Note** is a lightweight, offline-first utility app for Android that stores notes locally on your device and keeps your screen awake while displaying them—ideal for showing tickets, addresses, Wi-Fi passwords, pickup codes, or reminders without the screen timing out.

Built with **Ionic 9**, **Vue 3**, and **Capacitor 9**.

---

## Features

- **Keep Screen Awake**: Opening a note with **Show** prevents the device screen from sleeping; navigating away automatically restores normal screen sleep.
- **100% Offline & Private**: All notes and preferences are stored locally on your device (`IndexedDB` / `localStorage`) with zero network permissions or tracking.
- **Instant Search**: Filter notes from the home screen by **Title**, **Body**, or **Both**.
- **Customizable Note Display**:
  - Adjust display font size (`16 px` – `64 px`)
  - Toggle note title and creation date visibility on the display screen
  - Switch between **Centered** and **Normal** (top-aligned) text layouts
- **Flexible Sorting & Themes**: Sort notes newest-first or oldest-first, and follow your system theme or toggle **Light / Dark** mode manually.
- **JSON Backup & Restore**: Export your notes as a JSON file via the Android share sheet and import backups (updating existing notes with matching IDs and adding new ones).

---

## Tech Stack

- **Frontend**: Vue 3, Vue Router, TypeScript, Ionic Vue 9
- **Native Runtime**: Capacitor 9 (`@capacitor/app`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor-community/keep-awake`)
- **Storage**: `@ionic/storage` (`IndexedDB` with `localStorage` fallback)
- **Tooling & Automation**: Vite, Bun, Maestro (UI testing & screenshot capture), `appshots`

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (`>= 1.4`)
- Android Studio & Android SDK (**Compile SDK 37**, **Target SDK 36**, **Min SDK 26**)
- JDK 21+

### Installation & Web Development

```sh
bun install
bun run dev
```

Build and type-check the web bundle:

```sh
bun run build
```

---

## Android Build & Release

Build the web assets and sync them into the Android project:

```sh
bun run android:sync
```

Create a debug APK (`android/app/build/outputs/apk/debug/app-debug.apk`):

```sh
bun run android:build:debug
```

Open the project in Android Studio to generate a signed release APK or Android App Bundle (`.aab`):

```sh
bun run android:open
```

Publish a tagged GitHub release with the signed release APK (`android/app/build/outputs/apk/release/app-release.apk`) and latest `CHANGELOG.md` notes via GitHub CLI:

```sh
bun run release
```

---

## Assets & Store Screenshots

Regenerate Android adaptive launcher icons and splash screens from `resources/icon.png`:

```sh
bun run assets:android
```

Capture raw emulator screenshots via Maestro and frame them for Google Play (`phoneScreenshots`, `sevenInchScreenshots`, `tenInchScreenshots`):

```sh
bun run screenshots
```

Re-frame existing raw screenshots without launching an emulator:

```sh
bun run screenshots:only-frames
```

---

## Privacy

Show Note does not collect, transmit, or share any personal data. See [PRIVACY_POLICY.md](PRIVACY_POLICY.md) for full details.

---

## Demo

https://github.com/user-attachments/assets/6c8ae370-0e1b-4573-8bd1-4bd6f99d055d
