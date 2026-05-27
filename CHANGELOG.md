# Changelog

All notable changes to **Quick File Notes** are documented here.

## [1.0.0] — 2026-05-27

### Added
- Right-click context menu "Note" on any file/folder in Explorer
- Webview note editor with large textarea, Save, Delete, Clear buttons
- Persistent storage via `ExtensionContext.globalState` (survives restarts)
- `FileDecorationProvider` — 📌 bookmark badge on noted files/folders
- Hover tooltip with note preview (first 80 characters)
- `Ctrl+S` keyboard shortcut to save note from inside the panel
- Duplicate panel prevention — focuses existing panel if already open
- "Clear All Notes" command in Command Palette
- `quickFileNotes.showDecorations` setting to toggle badges
- `quickFileNotes.showHoverPreview` setting to toggle hover preview
- Dark/light theme support via VS Code CSS variables
- Character counter in note editor
