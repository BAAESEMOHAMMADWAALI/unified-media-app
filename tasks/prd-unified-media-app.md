# PRD: Unified Media App (Mihon + Vega-App)

## 1. Introduction / Overview

A cross-platform **Android and PC (Windows/macOS/Linux)** media application that unifies **Mihon** (manga discovery, library, reader, themes, source-grouped search) and **Vega-App / Vega-Desktop** (movie/anime streaming, video player, casting, JS/TS extensions, downloads) into a single TypeScript monorepo (**React Native + Electron/Tauri + Shared TypeScript Core**).

Users switch between **Movies**, **Anime**, and **Manga** from a persistent **top-left mode switcher**, which dynamically adapts the entire Home, Browse/Extensions, Library, and context-specific UI—while sharing unified Themes, Download Storage, Search, and Settings.

---

## 2. Goals

- Unify **Movies**, **Anime**, and **Manga** in one cohesive Android + PC application without cluttering any single mode.
- Deliver **Mihon-style source-grouped search** with strict media-type isolation by default, plus an explicit **"All 3 (Movies + Anime + Manga)"** toggle.
- Support **15+ Mihon Material 3 color themes** with Light/Dark/System and Pure Black (AMOLED) modes.
- Provide **custom local download folder selection** on both PC and Android with offline playback and reading.
- Build **Phase 1** with **Mock/Local + Sample Extensions** to validate all UI/UX, search, reader, player, themes, and storage flows, then **Phase 2** converting to a **Unified Sandboxed JS/TS Plugin Runtime** for live extensions on Android & PC.

---

## 3. User Stories

### US-001: Monorepo & Shared Core Setup
**Description:** As a developer, I need a TypeScript monorepo (`packages/core`, `apps/desktop`, `apps/mobile`) so that state, themes, search, extension contracts, and models are shared across PC and Android.

**Acceptance Criteria:**
- [ ] Monorepo initialized with `packages/core`, `apps/desktop` (Electron/Vite/React), and `apps/mobile` (React Native / Expo)
- [ ] Shared TypeScript types for `MediaType` (`'movie' | 'anime' | 'manga'`), `MediaItem`, `SourceExtension`, `SearchResultGroup`, `ThemeId`, and `AppSettings`
- [ ] Typecheck passes across all packages

### US-002: Top-Left Mode Switcher & Adaptive Navigation Shell
**Description:** As a user, I want a top-left mode switcher (`Movies` | `Anime` | `Manga`) so that the entire navigation, home screen, browse view, and library adapt to the selected media type.

**Acceptance Criteria:**
- [ ] Persistent top-left mode switcher displays active mode icon + label (`Movies`, `Anime`, `Manga`)
- [ ] Switching to **Movies** shows Vega-style navigation: Home, Search, Library (Watchlist), Extensions, Downloads, Settings
- [ ] Switching to **Anime** shows Anime Home, Search, Library, Updates, Extensions, Downloads, Settings
- [ ] Switching to **Manga** shows Mihon-style navigation: Library, Updates, History, Browse/Extensions, Search, Downloads, Settings
- [ ] Responsive layout: Sidebar/Rail on PC, Bottom Tab Bar + Top-Left Switcher on Android
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-003: Mihon Multi-Theme System (15 Themes + AMOLED)
**Description:** As a user, I want to choose from Mihon's 15 color themes and Light/Dark/AMOLED modes so I can customize the app's appearance.

**Acceptance Criteria:**
- [ ] Implement all 15 Mihon Material 3 color schemes: `Tachiyomi`, `MidnightDusk`, `TokyoNight`, `Nord`, `Catppuccin`, `Lavender`, `GreenApple`, `Strawberry`, `Tako`, `TealTurquoise`, `TidalWave`, `YinYang`, `Yotsuba`, `Monochrome`, `Monet` (dynamic accent)
- [ ] Support `Light`, `Dark`, `System`, and `Pure Black (AMOLED)` toggles
- [ ] Theme selection persists across restarts and updates all surfaces immediately
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-004: Custom Local Download Folder Picker & Storage Manager
**Description:** As a user, I want to select a custom local storage folder for downloads so that my movies, anime, and manga are saved where I want.

**Acceptance Criteria:**
- [ ] Settings > Downloads & Storage includes a "Download Location" picker
- [ ] On PC: opens native folder picker dialog and persists chosen path
- [ ] On Android: supports SAF / storage URI selection and persists permission
- [ ] Automatically organizes or lets user toggle subfolders (`Movies/`, `Anime/`, `Manga/`)
- [ ] Displays available disk space and total downloaded size
- [ ] Typecheck passes

### US-005: Extension Manager UI & Phase 1 Sample Extensions
**Description:** As a user, I want an Extensions screen (combining Mihon repos + Vega provider list) to install, enable/disable, pin, and reorder extensions per media type.

**Acceptance Criteria:**
- [ ] Extensions tab filtered by active mode (`Movies`, `Anime`, `Manga`) or `All`
- [ ] Supports adding extension repo URLs, toggling enable/disable, pinning, and reordering priority
- [ ] Includes built-in Phase 1 Sample/Mock Extensions for Movies (2), Anime (2), and Manga (2) with realistic metadata, covers, chapters/episodes, and sample media
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-006: Mihon-Style Source-Grouped Search with Mode Isolation & "All 3" Toggle
**Description:** As a user, I want search results grouped by source like Mihon, isolated to my current mode by default, with an option to search across all 3 modes at once.

**Acceptance Criteria:**
- [ ] Search screen displays scope pills: `Current Mode` (default) and `All (Movies + Anime + Manga)`
- [ ] When `Current Mode` is `Movies`, Anime and Manga results are strictly excluded; same isolation for `Anime` and `Manga`
- [ ] When `All` is selected, results from enabled Movie, Anime, and Manga extensions appear together with clear media-type badges (`MOVIE`, `ANIME`, `MANGA`)
- [ ] Results render in Mihon-style source-grouped sections: Source header + language + media badge + "View all" button + horizontal card carousel + "In Library" badge
- [ ] Includes "Only show sources with results" toggle
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-007: Vega-Style Movies & Anime Home, Info Page, and Video Player
**Description:** As a user, I want a full Movie/Anime experience with hero banners, carousels, detail/episode pages, and a video player with subtitles and quality selection.

**Acceptance Criteria:**
- [ ] Home screen shows featured hero banner + horizontal carousels from enabled Movie/Anime extensions
- [ ] Info page shows backdrop, poster, synopsis, genres, seasons/episodes list, stream quality selector, and Download / Add to Library buttons
- [ ] Video Player supports play/pause, seek, playback speed, subtitle/audio track selector, fullscreen, and keyboard/touch gestures
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-008: Mihon-Style Manga Library, Info Page, and Reader
**Description:** As a user, I want a full Manga experience with library categories, chapter list, and a configurable reader (Paged & Webtoon).

**Acceptance Criteria:**
- [ ] Library view supports custom categories, unread/downloaded badges, and sort/filter sheet
- [ ] Manga Info page shows cover, author, status, genres, synopsis, chapter list with read/unread & download indicators, and "Continue Reading" FAB
- [ ] Manga Reader supports `Paged (LTR)`, `Paged (RTL)`, and `Webtoon (Long-strip)` modes, zoom, page counter, and chapter transitions
- [ ] Typecheck passes
- [ ] Verify in browser/app UI

### US-009: Unified Settings & Backup/Restore
**Description:** As a user, I want all Mihon and Vega settings combined cleanly in one Settings screen with backup/restore.

**Acceptance Criteria:**
- [ ] Settings organized into: Appearance, Library & Categories, Reader (Manga), Player & Subtitles (Video), Downloads & Storage, Extensions & Repos, Tracking (AniList/MAL), Data & Backup, Security (App Lock / Incognito), About
- [ ] Export/Import JSON backup of library, categories, preferences, and extension repos
- [ ] Searchable settings bar (like Mihon `SettingsSearchScreen` & Vega `settingsSearch.ts`)
- [ ] Typecheck passes

### US-010: Phase 2 — Unified Sandboxed JS/TS Plugin Runtime
**Description:** As a user, I want to replace/extend the Phase 1 sample extensions with a real sandboxed JS/TS plugin runtime so live Movie, Anime, and Manga extensions work identically on Android and PC.

**Acceptance Criteria:**
- [ ] Sandboxed JS/TS plugin runner implementing `BaseProvider` with `MovieProvider`, `AnimeProvider`, and `MangaProvider` interfaces
- [ ] Dynamic manifest repo fetcher & installer (Vega-compatible + Manga adapter)
- [ ] Network proxy/HTTP client with per-extension headers, cookies, and timeout handling
- [ ] Existing UI, Search, Reader, Player, and Downloads work seamlessly with live plugins
- [ ] Typecheck passes & integration tests pass

---

## 4. Functional Requirements

- **FR-1:** The top-left mode switcher must always be accessible and switch between `Movies`, `Anime`, and `Manga`.
- **FR-2:** Search must enforce strict `MediaType` filtering when scoped to a single mode, and aggregate all 3 only when the `All` scope is active.
- **FR-3:** Search results must be grouped by `sourceId` in horizontal carousels matching Mihon's `GlobalSearchScreen`.
- **FR-4:** All 15 Mihon color themes + Light/Dark/AMOLED must be available in Appearance settings.
- **FR-5:** Download location must be user-configurable to any writable local directory on PC or Android.
- **FR-6:** Phase 1 uses deterministic mock/sample extensions; Phase 2 upgrades the extension loader to a sandboxed JS/TS runtime without changing the UI contract.

---

## 5. Non-Goals (Out of Scope for v1)

- Running native Android `.apk` Mihon extensions directly on Windows/Linux/macOS without a JS/TS adapter.
- Built-in torrent seeding/DHT daemon on web-only targets (PC/Android native only).
- Cloud account sync server (local JSON backup/restore is in scope).

---

## 6. Technical Considerations

- **Stack:** TypeScript monorepo (`npm`/`pnpm` workspaces) with `packages/core` (state via Zustand, schemas, themes, search engine, extension interfaces), `apps/desktop` (Electron + React + Tailwind/M3 tokens), `apps/mobile` (React Native + NativeWind).
- **Storage:** Local JSON/SQLite/MMKV abstraction in `packages/core` with platform adapters for Node/Electron `fs` and React Native `expo-file-system` / `react-native-fs` / SAF.
- **Verification:** GSD Core phase verification + CodeRabbit review at completion.

---

## 7. Success Metrics

- Mode switching between Movies, Anime, and Manga completes in `< 100ms` with zero cross-contamination of results.
- All 15 themes render cleanly in Light, Dark, and AMOLED modes.
- Custom download folder selection persists and writes media files to the selected directory on PC and Android.
