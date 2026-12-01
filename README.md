# Unified Media App (Movies • Anime • Manga)

A cross-platform **Android & PC** media hub combining **Mihon** (Manga library, source-grouped search, 15 Material 3 themes, reader) and **Vega-App** (Movies/Anime streaming, video player, sandboxed JS extensions, custom download folder).

## Features
- **Top-Left Mode Switcher (`Movies` | `Anime` | `Manga`)** — Adapts Home, Search, Library, and Extensions per mode.
- **Mihon-Style Source-Grouped Search** — Strict mode isolation by default, plus an **All 3** toggle to search Movies, Anime, and Manga together.
- **Auto-Extension Generator (URL → Extension)** — Paste any website URL to automatically generate and install a sandboxed JS extension.
- **15 Mihon Material 3 Themes + Pure Black (AMOLED)** + Light/Dark/System.
- **Custom Download Folder Picker** — Native folder dialog on PC (Electron) and Storage Access Framework (SAF) on Android.
- **Persistent State & JSON Backup/Restore** — Local persistence across restarts (`localStorage` on PC, `AsyncStorage` on Android).

---

## Build Android APK Automatically on GitHub

1. Push this repository to your GitHub account:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. Open your repository on GitHub → **Actions** tab → **Build Android APK**.
3. Wait for the workflow to finish, then download the **`unified-media-android-apk`** artifact (`app-release.apk`) and install it on your Android phone.

### Alternative: Build APK with Expo EAS
```bash
cd apps/mobile
npx eas-cli build --platform android --profile preview
```

---

## Run on PC (Desktop)
```bash
npm install --legacy-peer-deps
npm run test --workspace=@unified/core
npm run dev:desktop
```
