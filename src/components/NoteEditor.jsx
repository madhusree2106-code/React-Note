import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Eye,
  Edit3,
  Star,
  Pin,
  Archive,
  ArchiveRestore,
  Trash2,
  Plus,
  Check,
  Pilcrow,
} from 'lucide-react';
import { motion } from 'motion/react';
import { NOTE_COLORS, sanitizeHtml, formatFullDate } from '../utils/storage';

export default function NoteEditor({
  note,
  folders,
  initialPreview = false,
  onSave,
  onClose,
  onToggleFavorite,
  onTogglePin,
  onArchive,
  onRestoreFromArchive,
  onMoveToTrash,
}) {
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [folderId, setFolderId] = useState(note.folderId || folders[0]?.id || 'personal');
  const [tags, setTags] = useState(Array.isArray(note.tags) ? note.tags : []);
  const [tagInput, setTagInput] = useState('');
  const [color, setColor] = useState(note.color || 'default');
  const [isPreview, setIsPreview] = useState(initialPreview);
  const [saveState, setSaveState] = useState('Saved');
  const [lastSavedAt, setLastSavedAt] = useState(note.updatedAt);

  // Custom Undo / Redo history stack
  const historyRef = useRef([{ title: note.title || '', content: note.content || '' }]);
  const historyIndexRef = useRef(0);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  const editorRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const latestDraftRef = useRef({
    title: note.title || '',
    content: note.content || '',
    folderId: note.folderId || folders[0]?.id || 'personal',
    tags: Array.isArray(note.tags) ? note.tags : [],
    color: note.color || 'default',
  });

  // Sync contentEditable DOM when switching back from preview or undo/redo
  useEffect(() => {
    if (!isPreview && editorRef.current) {
      if (editorRef.current.innerHTML !== content) {
        editorRef.current.innerHTML = content;
      }
    }
  }, [isPreview, note.id]);

  useEffect(() => {
    latestDraftRef.current = { title, content, folderId, tags, color };
  }, [title, content, folderId, tags, color]);

  const syncHistoryMeta = () => {
    setHistoryMeta({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current < historyRef.current.length - 1,
    });
  };

  const pushHistory = useCallback((nextTitle, nextContent) => {
    const stack = historyRef.current;
    const idx = historyIndexRef.current;
    const current = stack[idx];
    if (current && current.title === nextTitle && current.content === nextContent) {
      return;
    }
    const sliced = stack.slice(0, idx + 1);
    sliced.push({ title: nextTitle, content: nextContent });
    if (sliced.length > 60) sliced.shift();
    historyRef.current = sliced;
    historyIndexRef.current = sliced.length - 1;
    syncHistoryMeta();
  }, []);

  const commitSave = useCallback(
    (draft) => {
      const cleaned = sanitizeHtml(draft.content);
      const updated = onSave(note.id, {
        title: draft.title.trim() || 'Untitled Note',
        content: cleaned,
        folderId: draft.folderId,
        tags: draft.tags,
        color: draft.color,
      });
      setSaveState('Saved');
      setLastSavedAt(updated?.updatedAt || new Date().toISOString());
    },
    [note.id, onSave]
  );

  const scheduleAutoSave = useCallback(
    (nextDraft) => {
      setSaveState('Saving...');
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        commitSave(nextDraft);
      }, 380);
    },
    [commitSave]
  );

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    commitSave(latestDraftRef.current);
    onClose();
  };

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const snapshot = historyRef.current[historyIndexRef.current];
    setTitle(snapshot.title);
    setContent(snapshot.content);
    if (editorRef.current) {
      editorRef.current.innerHTML = snapshot.content;
    }
    syncHistoryMeta();
    scheduleAutoSave({ ...latestDraftRef.current, title: snapshot.title, content: snapshot.content });
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const snapshot = historyRef.current[historyIndexRef.current];
    setTitle(snapshot.title);
    setContent(snapshot.content);
    if (editorRef.current) {
      editorRef.current.innerHTML = snapshot.content;
    }
    syncHistoryMeta();
    scheduleAutoSave({ ...latestDraftRef.current, title: snapshot.title, content: snapshot.content });
  };

  const handleTitleChange = (e) => {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    pushHistory(nextTitle, content);
    scheduleAutoSave({ ...latestDraftRef.current, title: nextTitle });
  };

  const handleContentInput = () => {
    if (!editorRef.current) return;
    const nextContent = editorRef.current.innerHTML;
    setContent(nextContent);
    pushHistory(title, nextContent);
    scheduleAutoSave({ ...latestDraftRef.current, content: nextContent });
  };

  const execFormat = (command, value = null) => {
    if (isPreview) setIsPreview(false);
    setTimeout(() => {
      if (!editorRef.current) return;
      editorRef.current.focus();
      try {
        document.execCommand(command, false, value);
        const nextContent = editorRef.current.innerHTML;
        setContent(nextContent);
        pushHistory(title, nextContent);
        scheduleAutoSave({ ...latestDraftRef.current, content: nextContent });
      } catch (err) {
        console.error('Formatting command failed:', err);
      }
    }, 0);
  };

  const handleFolderChange = (e) => {
    const nextFolder = e.target.value;
    setFolderId(nextFolder);
    const nextDraft = { ...latestDraftRef.current, folderId: nextFolder };
    commitSave(nextDraft);
  };

  const handleColorChange = (nextColor) => {
    setColor(nextColor);
    const nextDraft = { ...latestDraftRef.current, color: nextColor };
    commitSave(nextDraft);
  };

  const handleAddTag = (raw) => {
    const cleaned = raw.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned || tags.includes(cleaned)) {
      setTagInput('');
      return;
    }
    const nextTags = [...tags, cleaned];
    setTags(nextTags);
    setTagInput('');
    commitSave({ ...latestDraftRef.current, tags: nextTags });
  };

  const handleRemoveTag = (tagToRemove) => {
    const nextTags = tags.filter((t) => t !== tagToRemove);
    setTags(nextTags);
    commitSave({ ...latestDraftRef.current, tags: nextTags });
  };

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
    }
  };

  const toolbarButtons = [
    { label: 'Bold', icon: Bold, onClick: () => execFormat('bold') },
    { label: 'Italic', icon: Italic, onClick: () => execFormat('italic') },
    { label: 'Underline', icon: Underline, onClick: () => execFormat('underline') },
    { divider: true },
    { label: 'Paragraph', icon: Pilcrow, onClick: () => execFormat('formatBlock', 'P') },
    { label: 'Heading 1', icon: Heading1, onClick: () => execFormat('formatBlock', 'H1') },
    { label: 'Heading 2', icon: Heading2, onClick: () => execFormat('formatBlock', 'H2') },
    { label: 'Heading 3', icon: Heading3, onClick: () => execFormat('formatBlock', 'H3') },
    { divider: true },
    { label: 'Bullet List', icon: List, onClick: () => execFormat('insertUnorderedList') },
    { label: 'Numbered List', icon: ListOrdered, onClick: () => execFormat('insertOrderedList') },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6 bg-slate-950/70 backdrop-blur-sm"
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 12 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full h-full sm:h-[90vh] sm:max-w-4xl sm:rounded-2xl border-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101E] shadow-2xl overflow-hidden"
      >
        {/* Editor Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E1528]/90 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <select
              value={folderId}
              onChange={handleFolderChange}
              aria-label="Note folder"
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-violet-500"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {saveState === 'Saved' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
              <span>{saveState}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPreview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                isPreview
                  ? 'nv-active-nav text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isPreview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isPreview ? 'Edit' : 'Preview'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(note.id)}
              className={`p-2 rounded-lg border transition-colors ${
                note.isFavorite
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                  : 'border-transparent text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={note.isFavorite ? 'Remove favorite' : 'Favorite note'}
              aria-label="Toggle favorite"
            >
              <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onTogglePin(note.id)}
              className={`p-2 rounded-lg border transition-colors ${
                note.isPinned
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={note.isPinned ? 'Unpin note' : 'Pin note'}
              aria-label="Toggle pin"
            >
              <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-current' : ''}`} />
            </button>

            {note.isArchived ? (
              <button
                type="button"
                onClick={() => onRestoreFromArchive(note.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Restore from archive"
                aria-label="Restore from archive"
              >
                <ArchiveRestore className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onArchive(note.id);
                  onClose();
                }}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Archive note"
                aria-label="Archive note"
              >
                <Archive className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onMoveToTrash(note.id);
                onClose();
              }}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
              title="Move to trash"
              aria-label="Move to trash"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Close editor"
              aria-label="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Formatting Toolbar (visible in Edit Mode) */}
        {!isPreview && (
          <div className="flex flex-wrap items-center gap-1 px-4 sm:px-6 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101E] shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!historyMeta.canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!historyMeta.canRedo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <Redo2 className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-1" aria-hidden="true" />

            {toolbarButtons.map((btn, index) => {
              if (btn.divider) {
                return (
                  <span
                    key={`div-${index}`}
                    className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-1"
                    aria-hidden="true"
                  />
                );
              }
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    btn.onClick();
                  }}
                  title={btn.label}
                  aria-label={btn.label}
                  className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        )}

        {/* Main Scrollable Canvas */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-5">
          {/* Title */}
          {isPreview ? (
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              {title || 'Untitled Note'}
            </h2>
          ) : (
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              placeholder="Note title..."
              aria-label="Note title"
              className="w-full bg-transparent font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none tracking-tight"
            />
          )}

          {/* Metadata Bar: Dates & Note Color */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2 font-mono-tabular">
              <span>Created {formatFullDate(note.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span>Edited {formatFullDate(lastSavedAt)}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">Color:</span>
              <div className="flex items-center gap-1.5">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleColorChange(c.id)}
                    title={c.label}
                    aria-label={`Set note color ${c.label}`}
                    className={`w-4 h-4 rounded-full transition-transform ${
                      color === c.id
                        ? 'scale-125 ring-2 ring-offset-2 ring-violet-500 dark:ring-offset-[#0B101E]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.swatch }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tags Editor */}
          <div className="flex flex-wrap items-center gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <span>#{tag}</span>
                {!isPreview && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}

            {!isPreview && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddTag(tagInput);
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === ',') {
                      e.preventDefault();
                      handleAddTag(tagInput);
                    }
                  }}
                  placeholder="Add tag..."
                  maxLength={24}
                  className="w-28 px-2.5 py-1 rounded-lg bg-transparent border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
                />
                {tagInput.trim() && (
                  <button
                    type="submit"
                    className="p-1 rounded-md text-violet-600 dark:text-cyan-400 hover:bg-violet-500/10"
                    aria-label="Add tag"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>
            )}
          </div>

          {/* Rich Text Editor / Preview Body */}
          {isPreview ? (
            <div
              className="nv-rich-content min-h-[280px] text-base text-slate-800 dark:text-slate-200 pt-2"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(content) || '<p class="text-slate-400">No content yet.</p>',
              }}
            />
          ) : (
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleContentInput}
              onKeyDown={handleEditorKeyDown}
              data-placeholder="Start writing your thoughts, outlines, or formatted notes..."
              className="nv-rich-content min-h-[300px] text-base text-slate-800 dark:text-slate-200 focus:outline-none pt-2"
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}
