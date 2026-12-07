import { useState } from 'react';
import { Folder, FolderPlus, Pencil, Trash2, Check, X } from 'lucide-react';

const FOLDER_SWATCHES = ['#8b5cf6', '#06b6d4', '#3b82f6', '#10b981', '#f59e0b', '#f43f5e'];

export default function FolderList({
  folders,
  notes,
  activeView,
  activeFolderId,
  isCollapsed,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(FOLDER_SWATCHES[0]);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const getFolderCount = (folderId) =>
    notes.filter((n) => !n.isTrashed && !n.isArchived && n.folderId === folderId).length;

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed, newColor);
    setNewName('');
    setNewColor(FOLDER_SWATCHES[(folders.length + 1) % FOLDER_SWATCHES.length]);
    setIsCreating(false);
  };

  const handleRenameSubmit = (e, folderId) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    onRenameFolder(folderId, trimmed);
    setEditingId(null);
  };

  if (isCollapsed) {
    return (
      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-1">
        {folders.map((folder) => {
          const isActive = activeView === 'folder' && activeFolderId === folder.id;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              title={folder.name}
              className={`w-full flex items-center justify-center p-2.5 rounded-xl border transition-all duration-150 ${
                isActive
                  ? 'nv-active-nav text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Folder className="w-4 h-4 shrink-0" style={{ color: folder.color }} />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80">
      <div className="flex items-center justify-between px-3 mb-2">
        <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          Folders
        </span>
        <button
          type="button"
          onClick={() => {
            setIsCreating((prev) => !prev);
            setConfirmDeleteId(null);
          }}
          className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
          title="Create folder"
          aria-label="Create folder"
        >
          <FolderPlus className="w-4 h-4" />
        </button>
      </div>

      {isCreating && (
        <form
          onSubmit={handleCreateSubmit}
          className="mx-2 mb-2.5 p-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/70 space-y-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Folder name..."
            maxLength={32}
            autoFocus
            className="w-full px-2.5 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {FOLDER_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setNewColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className={`w-4 h-4 rounded-full transition-transform ${
                    newColor === swatch ? 'scale-125 ring-2 ring-offset-1 ring-slate-400 dark:ring-offset-slate-900' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setNewName('');
                }}
                className="p-1 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white"
                aria-label="Cancel folder creation"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <button
                type="submit"
                className="p-1 rounded-md text-violet-600 dark:text-violet-400 hover:bg-violet-500/15"
                aria-label="Save folder"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-1">
        {folders.map((folder) => {
          const isActive = activeView === 'folder' && activeFolderId === folder.id;
          const count = getFolderCount(folder.id);

          if (editingId === folder.id) {
            return (
              <form
                key={folder.id}
                onSubmit={(e) => handleRenameSubmit(e, folder.id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 mx-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-violet-500/40"
              >
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  maxLength={32}
                  autoFocus
                  className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1 text-emerald-500 hover:text-emerald-400"
                  aria-label="Confirm rename"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="p-1 text-slate-400 hover:text-slate-200"
                  aria-label="Cancel rename"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            );
          }

          if (confirmDeleteId === folder.id) {
            return (
              <div
                key={folder.id}
                className="mx-1 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs space-y-2"
              >
                <p className="text-slate-800 dark:text-slate-200 font-medium">
                  Delete &ldquo;{folder.name}&rdquo;? Notes will move safely.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteFolder(folder.id);
                      setConfirmDeleteId(null);
                    }}
                    className="px-2 py-1 rounded-md bg-rose-600 text-white hover:bg-rose-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={folder.id}
              className={`group flex items-center justify-between px-3 py-2 rounded-xl border transition-all duration-150 ${
                isActive
                  ? 'nv-active-nav text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/45'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="flex-1 min-w-0 flex items-center gap-2.5 text-left"
              >
                <Folder className="w-4 h-4 shrink-0" style={{ color: folder.color }} />
                <span className="text-sm font-medium truncate">{folder.name}</span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <div className="hidden group-hover:flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(folder.id);
                      setEditingName(folder.name);
                      setConfirmDeleteId(null);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    title="Rename folder"
                    aria-label={`Rename ${folder.name}`}
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  {folders.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(folder.id);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-500"
                      title="Delete folder"
                      aria-label={`Delete ${folder.name}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <span className="text-xs font-mono-tabular text-slate-400 dark:text-slate-500 group-hover:hidden min-w-[1.25rem] text-right">
                  {count}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
