import { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Trash2, AlertTriangle, FileText } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import SearchBar from './components/SearchBar';
import NoteCard from './components/NoteCard';
import NoteEditor from './components/NoteEditor';
import Settings from './components/Settings';
import {
  loadWorkspace,
  saveWorkspace,
  generateId,
  stripHtml,
  exportWorkspaceJson,
  parseImportedWorkspace,
  clearWorkspaceData,
} from './utils/storage';

export default function App() {
  const [workspace, setWorkspace] = useState(() => loadWorkspace());
  const [activeView, setActiveView] = useState('dashboard');
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolderFilter, setSelectedFolderFilter] = useState('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('recent');

  // Editor & confirmation modals
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editorPreviewMode, setEditorPreviewMode] = useState(false);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState(null);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);

  const { notes, folders, settings } = workspace;

  // Persist workspace to LocalStorage on every state update
  useEffect(() => {
    saveWorkspace(workspace);
  }, [workspace]);

  // Sync Dark / Light mode class and Accent theme attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', settings.accent || 'violet');
  }, [settings.theme, settings.accent]);

  const handleNavigate = useCallback((view, folderId = null) => {
    setActiveView(view);
    setActiveFolderId(folderId);
    setSelectedFolderFilter('all');
    setSelectedTagFilter('');
    setOnlyFavorites(false);
    setSearchQuery('');
    setSortBy('recent');
  }, []);

  const handleToggleTheme = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const handleUpdateSettings = useCallback((patch) => {
    setWorkspace((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  // Note CRUD & Actions
  const handleCreateNote = useCallback(() => {
    const targetFolder =
      activeView === 'folder' && activeFolderId
        ? activeFolderId
        : folders[0]?.id || 'personal';
    const now = new Date().toISOString();
    const newNote = {
      id: generateId('note'),
      title: '',
      content: '',
      folderId: targetFolder,
      tags: [],
      color: 'default',
      isFavorite: activeView === 'favorites',
      isPinned: activeView === 'pinned',
      isArchived: false,
      isTrashed: false,
      createdAt: now,
      updatedAt: now,
      trashedAt: null,
    };

    setWorkspace((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    setEditorPreviewMode(false);
    setEditingNoteId(newNote.id);
  }, [activeView, activeFolderId, folders]);

  const handleOpenNote = useCallback((note, forceEdit = null) => {
    const usePreview = forceEdit === null ? Boolean(note.isTrashed) : !forceEdit;
    setEditorPreviewMode(usePreview);
    setEditingNoteId(note.id);
  }, []);

  const handleSaveNote = useCallback((noteId, updates) => {
    const updatedAt = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? {
              ...n,
              ...updates,
              updatedAt,
            }
          : n
      ),
    }));
    return { updatedAt };
  }, []);

  const handleDuplicateNote = useCallback((noteId) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => {
      const source = prev.notes.find((n) => n.id === noteId);
      if (!source) return prev;
      const copy = {
        ...source,
        id: generateId('note'),
        title: `${source.title || 'Untitled Note'} (Copy)`,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        notes: [copy, ...prev.notes],
      };
    });
  }, []);

  const handleToggleFavorite = useCallback((noteId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId ? { ...n, isFavorite: !n.isFavorite } : n
      ),
    }));
  }, []);

  const handleTogglePin = useCallback((noteId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
      ),
    }));
  }, []);

  const handleArchiveNote = useCallback((noteId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, isArchived: true, isPinned: false, updatedAt: new Date().toISOString() }
          : n
      ),
    }));
  }, []);

  const handleRestoreFromArchive = useCallback((noteId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, isArchived: false, updatedAt: new Date().toISOString() }
          : n
      ),
    }));
  }, []);

  const handleMoveToTrash = useCallback((noteId) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, isTrashed: true, isPinned: false, trashedAt: now }
          : n
      ),
    }));
  }, []);

  const handleRestoreFromTrash = useCallback((noteId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, isTrashed: false, isArchived: false, trashedAt: null }
          : n
      ),
    }));
  }, []);

  const handleConfirmPermanentDelete = useCallback(() => {
    if (!permanentDeleteTarget) return;
    const targetId = permanentDeleteTarget.id;
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== targetId),
    }));
    if (editingNoteId === targetId) {
      setEditingNoteId(null);
    }
    setPermanentDeleteTarget(null);
  }, [permanentDeleteTarget, editingNoteId]);

  const handleEmptyTrash = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => !n.isTrashed),
    }));
    setConfirmEmptyTrash(false);
  }, []);

  const handleMoveFolder = useCallback((noteId, targetFolderId) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, folderId: targetFolderId, updatedAt: new Date().toISOString() }
          : n
      ),
    }));
  }, []);

  // Folder CRUD
  const handleCreateFolder = useCallback((name, color) => {
    const newFolder = {
      id: generateId('fld'),
      name,
      color: color || '#8b5cf6',
    };
    setWorkspace((prev) => ({
      ...prev,
      folders: [...prev.folders, newFolder],
    }));
  }, []);

  const handleRenameFolder = useCallback((folderId, nextName) => {
    setWorkspace((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === folderId ? { ...f, name: nextName } : f
      ),
    }));
  }, []);

  const handleDeleteFolder = useCallback(
    (folderId) => {
      setWorkspace((prev) => {
        if (prev.folders.length <= 1) return prev;
        const remaining = prev.folders.filter((f) => f.id !== folderId);
        const fallbackId = remaining[0].id;
        return {
          ...prev,
          folders: remaining,
          notes: prev.notes.map((n) =>
            n.folderId === folderId ? { ...n, folderId: fallbackId } : n
          ),
        };
      });

      if (activeView === 'folder' && activeFolderId === folderId) {
        setActiveView('all');
        setActiveFolderId(null);
      }
    },
    [activeView, activeFolderId]
  );

  // Settings Export / Import / Clear
  const handleExportJson = useCallback(() => {
    exportWorkspaceJson(workspace);
  }, [workspace]);

  const handleImportJson = useCallback(
    (jsonText) => {
      const imported = parseImportedWorkspace(jsonText, folders);
      setWorkspace((prev) => ({
        initialized: true,
        notes: imported.notes,
        folders: imported.folders,
        settings: imported.settings || prev.settings,
      }));
      return {
        notesCount: imported.notes.length,
        foldersCount: imported.folders.length,
      };
    },
    [folders]
  );

  const handleClearAllData = useCallback(() => {
    const clean = clearWorkspaceData();
    setWorkspace(clean);
    setEditingNoteId(null);
    setActiveView('dashboard');
    setActiveFolderId(null);
  }, []);

  // Base notes scoped by current navigation view
  const viewScopedNotes = useMemo(() => {
    switch (activeView) {
      case 'all':
      case 'recent':
        return notes.filter((n) => !n.isTrashed && !n.isArchived);
      case 'favorites':
        return notes.filter((n) => !n.isTrashed && !n.isArchived && n.isFavorite);
      case 'pinned':
        return notes.filter((n) => !n.isTrashed && !n.isArchived && n.isPinned);
      case 'folder':
        return notes.filter(
          (n) => !n.isTrashed && !n.isArchived && n.folderId === activeFolderId
        );
      case 'archive':
        return notes.filter((n) => !n.isTrashed && n.isArchived);
      case 'trash':
        return notes.filter((n) => n.isTrashed);
      default:
        return [];
    }
  }, [notes, activeView, activeFolderId]);

  const availableTags = useMemo(() => {
    const tagSet = new Set();
    for (const n of viewScopedNotes) {
      for (const t of n.tags) {
        tagSet.add(t);
      }
    }
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [viewScopedNotes]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = viewScopedNotes.filter((n) => {
      if (selectedFolderFilter !== 'all' && n.folderId !== selectedFolderFilter) {
        return false;
      }
      if (selectedTagFilter && !n.tags.includes(selectedTagFilter)) {
        return false;
      }
      if (onlyFavorites && !n.isFavorite) {
        return false;
      }
      if (query) {
        const titleMatch = (n.title || '').toLowerCase().includes(query);
        const bodyMatch = stripHtml(n.content).toLowerCase().includes(query);
        const tagMatch = n.tags.some((t) => t.toLowerCase().includes(query));
        if (!titleMatch && !bodyMatch && !tagMatch) {
          return false;
        }
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      // Keep pinned notes first in standard active note views when sorting by recent
      if (
        sortBy === 'recent' &&
        activeView !== 'recent' &&
        activeView !== 'trash' &&
        a.isPinned !== b.isPinned
      ) {
        return a.isPinned ? -1 : 1;
      }
      if (sortBy === 'oldest') {
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      if (sortBy === 'alpha') {
        return (a.title || 'Untitled Note').localeCompare(b.title || 'Untitled Note');
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [
    viewScopedNotes,
    searchQuery,
    selectedFolderFilter,
    selectedTagFilter,
    onlyFavorites,
    sortBy,
    activeView,
  ]);

  const activeFolderObj = folders.find((f) => f.id === activeFolderId);

  const viewMeta = useMemo(() => {
    switch (activeView) {
      case 'dashboard':
        return { parent: 'Noteverse', title: 'Dashboard', subtitle: null };
      case 'all':
        return {
          parent: 'Workspace',
          title: 'All Notes',
          subtitle: 'Every active note across your workspace',
        };
      case 'recent':
        return {
          parent: 'Workspace',
          title: 'Recent Notes',
          subtitle: 'Sorted by your most recently edited documents',
        };
      case 'favorites':
        return {
          parent: 'Workspace',
          title: 'Favorites',
          subtitle: 'Starred notes for rapid access',
        };
      case 'pinned':
        return {
          parent: 'Workspace',
          title: 'Pinned Notes',
          subtitle: 'High-priority notes kept at the top',
        };
      case 'folder':
        return {
          parent: 'Folders',
          title: activeFolderObj?.name || 'Folder',
          subtitle: `Notes stored in ${activeFolderObj?.name || 'this folder'}`,
        };
      case 'archive':
        return {
          parent: 'System',
          title: 'Archive',
          subtitle: 'Archived notes can be restored to your workspace anytime',
        };
      case 'trash':
        return {
          parent: 'System',
          title: 'Trash',
          subtitle: 'Restore deleted notes or remove them permanently',
        };
      case 'settings':
        return { parent: 'System', title: 'Settings', subtitle: null };
      default:
        return { parent: 'Noteverse', title: 'Workspace', subtitle: null };
    }
  }, [activeView, activeFolderObj]);

  const editingNote = notes.find((n) => n.id === editingNoteId) || null;

  const isNotesListView =
    activeView !== 'dashboard' && activeView !== 'settings';

  return (
    <div className="relative min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#060913] dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* Subtle Animated Ambient Gradient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="nv-ambient-orb nv-ambient-orb-1 absolute -top-36 -left-32 w-[460px] h-[460px] rounded-full opacity-[0.09] dark:opacity-[0.14] blur-3xl" />
        <div className="nv-ambient-orb nv-ambient-orb-2 absolute -bottom-40 -right-24 w-[520px] h-[520px] rounded-full opacity-[0.08] dark:opacity-[0.12] blur-3xl" />
      </div>

      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        activeFolderId={activeFolderId}
        folders={folders}
        notes={notes}
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onNavigate={handleNavigate}
        onCreateFolder={handleCreateFolder}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <Header
          viewTitle={viewMeta.title}
          parentLabel={viewMeta.parent}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onCreateNote={handleCreateNote}
        />

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeView}-${activeFolderId || 'root'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'dashboard' && (
                <Dashboard
                  notes={notes}
                  folders={folders}
                  onCreateNote={handleCreateNote}
                  onOpenNote={handleOpenNote}
                  onNavigate={handleNavigate}
                  onDuplicate={handleDuplicateNote}
                  onToggleFavorite={handleToggleFavorite}
                  onTogglePin={handleTogglePin}
                  onArchive={handleArchiveNote}
                  onRestoreFromArchive={handleRestoreFromArchive}
                  onMoveToTrash={handleMoveToTrash}
                  onMoveFolder={handleMoveFolder}
                />
              )}

              {activeView === 'settings' && (
                <Settings
                  settings={settings}
                  notesCount={notes.length}
                  foldersCount={folders.length}
                  onUpdateSettings={handleUpdateSettings}
                  onExportJson={handleExportJson}
                  onImportJson={handleImportJson}
                  onClearAllData={handleClearAllData}
                />
              )}

              {isNotesListView && (
                <div className="space-y-6">
                  {/* View Header + Trash Action */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white flex items-center gap-2.5">
                        <span>{viewMeta.title}</span>
                        <span className="text-sm font-mono-tabular font-medium text-slate-400 dark:text-slate-500">
                          {filteredNotes.length}
                        </span>
                      </h2>
                      {viewMeta.subtitle && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                          {viewMeta.subtitle}
                        </p>
                      )}
                    </div>

                    {activeView === 'trash' && viewScopedNotes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setConfirmEmptyTrash(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 text-sm font-medium hover:bg-rose-500/10 transition-colors self-start sm:self-auto whitespace-nowrap"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Empty Trash</span>
                      </button>
                    )}
                  </div>

                  {/* Search & Filter Controls */}
                  <SearchBar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    folders={folders}
                    selectedFolderFilter={selectedFolderFilter}
                    onFolderFilterChange={setSelectedFolderFilter}
                    availableTags={availableTags}
                    selectedTagFilter={selectedTagFilter}
                    onTagFilterChange={setSelectedTagFilter}
                    onlyFavorites={onlyFavorites}
                    onToggleFavorites={() => setOnlyFavorites((prev) => !prev)}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    showFolderFilter={activeView !== 'folder'}
                  />

                  {/* Notes Grid or Friendly Empty State */}
                  {filteredNotes.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/55 dark:bg-[#0D1426]/45 p-12 text-center space-y-3">
                      <div className="w-11 h-11 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 flex items-center justify-center mx-auto text-slate-500 dark:text-slate-400">
                        <FileText className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                        {viewScopedNotes.length === 0
                          ? `No notes in ${viewMeta.title}`
                          : 'No matching notes found'}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        {viewScopedNotes.length === 0
                          ? activeView === 'trash'
                            ? 'Notes you delete will appear here until permanently removed.'
                            : activeView === 'archive'
                            ? 'Archived notes stay safely stored here out of your active views.'
                            : 'Create a new note here to start capturing your ideas.'
                          : 'Try adjusting your search keywords, folder selection, or tag filters.'}
                      </p>
                      {activeView !== 'trash' &&
                        activeView !== 'archive' &&
                        viewScopedNotes.length === 0 && (
                          <button
                            type="button"
                            onClick={handleCreateNote}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl nv-accent-gradient text-white text-sm font-semibold mt-2"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Create Note</span>
                          </button>
                        )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredNotes.map((note) => (
                        <NoteCard
                          key={note.id}
                          note={note}
                          folders={folders}
                          onOpen={handleOpenNote}
                          onDuplicate={handleDuplicateNote}
                          onToggleFavorite={handleToggleFavorite}
                          onTogglePin={handleTogglePin}
                          onArchive={handleArchiveNote}
                          onRestoreFromArchive={handleRestoreFromArchive}
                          onMoveToTrash={handleMoveToTrash}
                          onRestoreFromTrash={handleRestoreFromTrash}
                          onRequestPermanentDelete={setPermanentDeleteTarget}
                          onMoveFolder={handleMoveFolder}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Full-Featured Note Editor Modal */}
      <AnimatePresence>
        {editingNote && (
          <NoteEditor
            key={editingNote.id}
            note={editingNote}
            folders={folders}
            initialPreview={editorPreviewMode}
            onSave={handleSaveNote}
            onClose={() => setEditingNoteId(null)}
            onToggleFavorite={handleToggleFavorite}
            onTogglePin={handleTogglePin}
            onArchive={handleArchiveNote}
            onRestoreFromArchive={handleRestoreFromArchive}
            onMoveToTrash={handleMoveToTrash}
          />
        )}
      </AnimatePresence>

      {/* Permanent Delete Single Note Confirmation Modal */}
      <AnimatePresence>
        {permanentDeleteTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setPermanentDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1426] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    Permanently delete note?
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    &ldquo;{permanentDeleteTarget.title || 'Untitled Note'}&rdquo; will be removed forever and cannot be recovered.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPermanentDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPermanentDelete}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500 transition-colors"
                >
                  Delete Forever
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Empty Trash Confirmation Modal */}
      <AnimatePresence>
        {confirmEmptyTrash && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setConfirmEmptyTrash(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1426] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    Empty Trash?
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    All notes currently in Trash will be permanently deleted. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmEmptyTrash(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500 transition-colors"
                >
                  Empty Trash
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
