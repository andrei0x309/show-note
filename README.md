# Show Note

![Logo ](/resources/icon-small.png)

Show Note is an Ionic Vue app packaged for Android with Capacitor.

Open a note with **Show** to keep the **screen awake**; leaving that page restores normal screen sleep.

Notes are stored **on-device**.

## Development

```sh
bun install
bun run dev
bun run build
```

## Android

The Android project uses the existing application ID, `andrei0x309.ro.shownote`, targets Android API 36, and compiles against API 37 for the current AndroidX dependencies. Build the web app and synchronize its assets and plugins with:

```sh
bun run android:sync
bun run android:build:debug
bun run android:open
```

`bun run android:build:debug` builds and synchronizes the web app, then creates the debug APK at `android/app/build/outputs/apk/debug/app-debug.apk`. Android SDK Platform 37 is required for compilation; the packaged app targets API 36. Configure the existing Play signing key in Android Studio before publishing the generated release bundle.

## Note backups

Search notes from the home screen by title, body, or both. Notes show their creation date in the list and are ordered newest first by default; change the order in Settings. Settings also lets you choose whether to show the creation date when displaying a note (off by default), adjust the displayed note text size, choose centered (default) or normal note display alignment, hide note titles, and import or export JSON backups. Imports merge notes; when an imported note ID already exists, the imported copy is assigned a new ID. Settings includes information about the app and a link to other projects.

## App icon and theme

Replace `resources/icon.png` with the square app icon source, then run `bun run assets:android` to regenerate the Android launcher and splash assets. The app follows the device's light/dark setting by default; use the sun/moon button in the header to choose the other theme. That choice is saved on the device.

## Privacy Policy

[PRIVACY_POLICY.md](PRIVACY_POLICY.md)

## Demo

https://github.com/user-attachments/assets/6c8ae370-0e1b-4573-8bd1-4bd6f99d055d
