import { useState, useRef, useEffect } from 'react';
import {
  Star,
  Pin,
  MoreVertical,
  ExternalLink,
  Pencil,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  RotateCcw,
  FolderInput,
} from 'lucide-react';
import { stripHtml, formatRelativeDate } from '../utils/storage';

const CARD_TINTS = {
  default:
    'bg-white/85 dark:bg-[#0D1426]/80 border-slate-200/90 dark:border-slate-800/90',
  violet:
    'bg-violet-50/70 dark:bg-violet-950/25 border-violet-200/80 dark:border-violet-500/25',
  cyan:
    'bg-cyan-50/70 dark:bg-cyan-950/25 border-cyan-200/80 dark:border-cyan-500/25',
  emerald:
    'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-500/25',
  amber:
    'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-500/25',
  rose:
    'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-500/25',
};

export default function NoteCard({
  note,
  folders,
  onOpen,
  onDuplicate,
  onToggleFavorite,
  onTogglePin,
  onArchive,
  onRestoreFromArchive,
  onMoveToTrash,
  onRestoreFromTrash,
  onRequestPermanentDelete,
  onMoveFolder,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moveSubmenuOpen, setMoveSubmenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setMoveSubmenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const folder = folders.find((f) => f.id === note.folderId);
  const previewText = stripHtml(note.content);
  const cardSurface = CARD_TINTS[note.color] || CARD_TINTS.default;

  return (
    <article
      onClick={() => onOpen(note)}
      className={`group relative flex flex-col justify-between rounded-2xl border p-5 cursor-pointer nv-glass-panel nv-glow-card ${cardSurface}`}
    >
      {/* Top Row: Category Metadata & Action Icons */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2 min-w-0 text-xs text-slate-500 dark:text-slate-400">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: folder?.color || '#8b5cf6' }}
              aria-hidden="true"
            />
            <span className="font-medium truncate">{folder?.name || 'Personal'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular whitespace-nowrap">
              {formatRelativeDate(note.updatedAt)}
            </span>
          </div>

          {/* Quick Icons + Three-Dot Menu */}
          <div
            className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1"
            onClick={(e) => e.stopPropagation()}
          >
            {!note.isTrashed && (
              <>
                <button
                  type="button"
                  onClick={() => onTogglePin(note.id)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    note.isPinned
                      ? 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/60'
                  }`}
                  title={note.isPinned ? 'Unpin note' : 'Pin note'}
                  aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(note.id)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    note.isFavorite
                      ? 'text-amber-500 bg-amber-500/10'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/60'
                  }`}
                  title={note.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  aria-label={note.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className={`w-3.5 h-3.5 ${note.isFavorite ? 'fill-current' : ''}`} />
                </button>
              </>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setMoveSubmenuOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
                aria-label="Note actions"
                aria-expanded={menuOpen}
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-700/80 shadow-xl py-1.5 z-30 text-sm">
                  {!note.isTrashed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpen(note, false);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        <span>Open</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpen(note, true);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onDuplicate(note.id);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Duplicate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onTogglePin(note.id);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <Pin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{note.isPinned ? 'Unpin' : 'Pin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onToggleFavorite(note.id);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <Star className="w-3.5 h-3.5 text-slate-400" />
                        <span>{note.isFavorite ? 'Unfavorite' : 'Favorite'}</span>
                      </button>

                      <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                      <button
                        type="button"
                        onClick={() => setMoveSubmenuOpen((prev) => !prev)}
                        className="w-full px-3 py-2 flex items-center justify-between text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      >
                        <span className="flex items-center gap-2.5">
                          <FolderInput className="w-3.5 h-3.5 text-slate-400" />
                          <span>Move to Folder</span>
                        </span>
                        <span className="text-xs text-slate-400">{moveSubmenuOpen ? '−' : '+'}</span>
                      </button>

                      {moveSubmenuOpen && (
                        <div className="px-2 py-1 space-y-0.5 bg-slate-50 dark:bg-slate-900/70 border-y border-slate-100 dark:border-slate-800">
                          {folders.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => {
                                onMoveFolder(note.id, f.id);
                                setMenuOpen(false);
                                setMoveSubmenuOpen(false);
                              }}
                              className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center gap-2 ${
                                note.folderId === f.id
                                  ? 'font-semibold text-violet-600 dark:text-cyan-400 bg-violet-500/10'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: f.color }}
                              />
                              <span className="truncate">{f.name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {note.isArchived ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onRestoreFromArchive(note.id);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5 text-slate-400" />
                          <span>Restore Note</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onArchive(note.id);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                        >
                          <Archive className="w-3.5 h-3.5 text-slate-400" />
                          <span>Archive</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onMoveToTrash(note.id);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onRestoreFromTrash(note.id);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore Note</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onRequestPermanentDelete(note);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Permanently</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Note Title */}
        <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white leading-snug mb-2 line-clamp-2">
          {note.title || 'Untitled Note'}
        </h3>

        {/* Content Preview */}
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
          {previewText || 'Empty note — click to start writing...'}
        </p>
      </div>

      {/* Footer Tags (clean unboxed typographic metadata) */}
      {(note.tags.length > 0 || note.isTrashed) && (
        <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/70 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="truncate">
            {note.tags.length > 0 ? (
              <span className="space-x-2">
                {note.tags.slice(0, 3).map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
                {note.tags.length > 3 && <span>+{note.tags.length - 3}</span>}
              </span>
            ) : (
              <span>In Trash</span>
            )}
          </div>

          {note.isTrashed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRestoreFromTrash(note.id);
              }}
              className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline whitespace-nowrap shrink-0"
            >
              Restore
            </button>
          )}
        </div>
      )}
    </article>
  );
}
