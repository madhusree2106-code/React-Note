# NOTEVERSE – Smart Notes Workspace

A modern, futuristic React-based notes management workspace inspired by Notion, Craft, and Apple productivity interfaces. Built with React Hooks, Tailwind CSS, Lucide icons, Motion animations, and persistent browser LocalStorage.

## Features

- **Dashboard Overview**: Real-time note statistics (Total, Favorites, Pinned, Recently Edited), quick note creation, recent notes grid, and folder breakdown.
- **Rich-Text Note Editor**: Full formatting toolbar (Bold, Italic, Underline, Headings H1–H3, Bullet & Numbered Lists), custom Undo/Redo history stack, Preview mode, auto-save, tags, folders, and custom note color accents.
- **Folder Organization**: Default folders (Personal, College, Projects, Work, Ideas) with full create, rename, delete, and move-note workflows.
- **Instant Search & Filtering**: Filter by keyword (title & content), folder, tag, or favorites, and sort by recently edited, oldest, or alphabetical.
- **Archive & Trash Lifecycle**: Archive notes and restore them anytime; move deleted notes to Trash with safe restore or confirmed permanent deletion.
- **Customization & Data Portability**: Toggle Dark/Light mode, switch workspace accent themes, export/import full workspace backups as JSON, and reset data with confirmation.
- **Responsive Layout**: Collapsible desktop sidebar, tablet-adaptive grids, and mobile navigation drawer with zero horizontal overflow.

## Project Structure

```text
src/
  components/
    Dashboard.jsx
    FolderList.jsx
    Header.jsx
    NoteCard.jsx
    NoteEditor.jsx
    SearchBar.jsx
    Settings.jsx
    Sidebar.jsx
  styles/
    global.css
    components.css
  utils/
    storage.js
  App.jsx
  main.jsx
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production (compatible with GitHub Pages via relative `base: './'`):
   ```bash
   npm run build
   ```

## Deploying to GitHub Pages

This repository includes `.github/workflows/static.yml` configured for Vite + React:

1. Push your code to the `main` (or `master`) branch on GitHub.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. GitHub Actions will automatically run `npm install`, `npm run build`, and publish the built `./dist` folder.

