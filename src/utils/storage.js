export const STORAGE_KEY = 'noteverse_workspace_v1';

export const DEFAULT_FOLDERS = [
  { id: 'personal', name: 'Personal', color: '#8b5cf6' },
  { id: 'college', name: 'College', color: '#06b6d4' },
  { id: 'projects', name: 'Projects', color: '#3b82f6' },
  { id: 'work', name: 'Work', color: '#10b981' },
  { id: 'ideas', name: 'Ideas', color: '#f59e0b' },
];

export const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light'
  accent: 'violet', // 'violet' | 'cyan' | 'indigo' | 'emerald' | 'rose'
  compactView: false,
};

export const NOTE_COLORS = [
  { id: 'default', label: 'Midnight Glass', swatch: '#64748b' },
  { id: 'violet', label: 'Electric Violet', swatch: '#8b5cf6' },
  { id: 'cyan', label: 'Cyber Cyan', swatch: '#06b6d4' },
  { id: 'emerald', label: 'Aurora Emerald', swatch: '#10b981' },
  { id: 'amber', label: 'Solar Amber', swatch: '#f59e0b' },
  { id: 'rose', label: 'Neon Rose', swatch: '#f43f5e' },
];

export const ACCENT_OPTIONS = [
  { id: 'violet', label: 'Electric Violet', primary: '#8b5cf6', secondary: '#22d3ee' },
  { id: 'cyan', label: 'Deep Cyan', primary: '#06b6d4', secondary: '#3b82f6' },
  { id: 'indigo', label: 'Cosmic Indigo', primary: '#6366f1', secondary: '#a855f7' },
  { id: 'emerald', label: 'Neon Emerald', primary: '#10b981', secondary: '#06b6d4' },
  { id: 'rose', label: 'Solar Rose', primary: '#f43f5e', secondary: '#f59e0b' },
];

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Strips potentially dangerous elements and attributes from HTML content
 * before rendering or storing.
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMParser === 'undefined') return html;

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blockedTags = new Set(['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'meta', 'link']);

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName.toLowerCase();
        if (blockedTags.has(tag)) {
          child.remove();
          continue;
        }
        const attrs = Array.from(child.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim().toLowerCase();
          if (name.startsWith('on') || ((name === 'href' || name === 'src') && val.startsWith('javascript:'))) {
            child.removeAttribute(attr.name);
          }
        }
        walk(child);
      }
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

export function formatRelativeDate(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Just now';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatFullDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function createStarterNotes() {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

  return [
    {
      id: 'note_welcome',
      title: 'Welcome to Noteverse Workspace',
      content:
        '<h2>Your futuristic second brain</h2><p>Capture structured notes, lecture outlines, sprint plans, and late-night sparks in one distraction-free workspace. Every edit auto-saves directly to your browser storage.</p><ul><li><strong>Rich Formatting:</strong> Use headings, bold, italic, underline, and lists with full undo/redo history.</li><li><strong>Smart Organization:</strong> Group notes inside custom folders, star favorites, and pin active priorities to the top.</li><li><strong>Instant Discovery:</strong> Filter by folder, tag, or full-text search across titles and body content.</li></ul>',
      folderId: 'personal',
      tags: ['getting-started', 'workflow'],
      color: 'violet',
      isFavorite: true,
      isPinned: true,
      isArchived: false,
      isTrashed: false,
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(1),
      trashedAt: null,
    },
    {
      id: 'note_cs_systems',
      title: 'Distributed Systems – Consensus Notes',
      content:
        '<h3>Raft &amp; Leader Election</h3><p>Raft decomposes consensus into three relatively independent subproblems: <u>leader election</u>, <u>log replication</u>, and <u>safety</u>.</p><ol><li>Randomized election timeouts prevent split votes across follower nodes.</li><li>Log entries only flow from leader to followers once committed by a majority quorum.</li><li>Term numbers act as logical clocks to detect stale leaders immediately.</li></ol><p>Review Chapter 5 examples before Friday seminar.</p>',
      folderId: 'college',
      tags: ['cs-401', 'exam-prep', 'systems'],
      color: 'cyan',
      isFavorite: true,
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(4),
      trashedAt: null,
    },
    {
      id: 'note_saas_roadmap',
      title: 'Q4 Portfolio Launch Checklist',
      content:
        '<h3>Release Milestones</h3><p>Focus on keyboard shortcuts, fast cold start, and clean JSON workspace portability before publishing.</p><ul><li>Finalize glassmorphism dark/light surface tokens</li><li>Test responsive drawer navigation on mobile viewports</li><li>Verify export &amp; import schema validation</li><li>Write crisp project README and deployment guide</li></ul>',
      folderId: 'projects',
      tags: ['launch', 'react', 'ui'],
      color: 'emerald',
      isFavorite: false,
      isPinned: true,
      isArchived: false,
      isTrashed: false,
      createdAt: hoursAgo(36),
      updatedAt: hoursAgo(9),
      trashedAt: null,
    },
    {
      id: 'note_design_sync',
      title: 'Weekly Product Design Sync',
      content:
        '<h3>Key Takeaways</h3><p>Reduce visual noise inside dense views by replacing boxed metadata badges with clean typographic separators and subtle hover elevation.</p><ul><li>Standardize editor toolbar spacing for touch devices</li><li>Keep auto-save indicator unobtrusive in the editor header</li></ul>',
      folderId: 'work',
      tags: ['design', 'meeting'],
      color: 'default',
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(18),
      trashedAt: null,
    },
    {
      id: 'note_spatial_idea',
      title: 'Ambient Focus Timer Concept',
      content:
        '<h3>Micro-App Concept</h3><p>Pair a minimal 25-minute deep work timer with ambient soundscapes and session reflection prompts that save automatically as daily journal entries.</p>',
      folderId: 'ideas',
      tags: ['concept', 'productivity'],
      color: 'amber',
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: hoursAgo(96),
      updatedAt: hoursAgo(30),
      trashedAt: null,
    },
  ];
}

export function loadWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = {
        initialized: true,
        notes: createStarterNotes(),
        folders: DEFAULT_FOLDERS.map((f) => ({ ...f })),
        settings: { ...DEFAULT_SETTINGS },
      };
      saveWorkspace(initial);
      return initial;
    }

    const parsed = JSON.parse(raw);
    const folders =
      Array.isArray(parsed.folders) && parsed.folders.length > 0
        ? parsed.folders.map((f) => ({
            id: String(f.id || generateId('fld')),
            name: String(f.name || 'Untitled Folder'),
            color: String(f.color || '#8b5cf6'),
          }))
        : DEFAULT_FOLDERS.map((f) => ({ ...f }));

    const folderIds = new Set(folders.map((f) => f.id));
    const fallbackFolderId = folders[0]?.id || 'personal';

    const notes = Array.isArray(parsed.notes)
      ? parsed.notes.map((n) => ({
          id: String(n.id || generateId('note')),
          title: typeof n.title === 'string' ? n.title : 'Untitled Note',
          content: sanitizeHtml(typeof n.content === 'string' ? n.content : ''),
          folderId: folderIds.has(n.folderId) ? n.folderId : fallbackFolderId,
          tags: Array.isArray(n.tags)
            ? n.tags.map((t) => String(t).trim()).filter(Boolean)
            : [],
          color: NOTE_COLORS.some((c) => c.id === n.color) ? n.color : 'default',
          isFavorite: Boolean(n.isFavorite),
          isPinned: Boolean(n.isPinned),
          isArchived: Boolean(n.isArchived),
          isTrashed: Boolean(n.isTrashed),
          createdAt: n.createdAt || new Date().toISOString(),
          updatedAt: n.updatedAt || n.createdAt || new Date().toISOString(),
          trashedAt: n.trashedAt || null,
        }))
      : [];

    const settings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
    };

    return {
      initialized: true,
      notes,
      folders,
      settings,
    };
  } catch (err) {
    console.error('Failed to load workspace from LocalStorage:', err);
    return {
      initialized: true,
      notes: createStarterNotes(),
      folders: DEFAULT_FOLDERS.map((f) => ({ ...f })),
      settings: { ...DEFAULT_SETTINGS },
    };
  }
}

export function saveWorkspace(workspace) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        initialized: true,
        notes: workspace.notes,
        folders: workspace.folders,
        settings: workspace.settings,
      })
    );
    return true;
  } catch (err) {
    console.error('Failed to save workspace to LocalStorage:', err);
    return false;
  }
}

export function exportWorkspaceJson(workspace) {
  const payload = {
    app: 'NOTEVERSE',
    version: 1,
    exportedAt: new Date().toISOString(),
    folders: workspace.folders,
    notes: workspace.notes,
    settings: workspace.settings,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `noteverse-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedWorkspace(jsonText, existingFolders) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup file.');
  }

  const incomingNotes = Array.isArray(parsed.notes)
    ? parsed.notes
    : Array.isArray(parsed)
    ? parsed
    : null;

  if (!incomingNotes) {
    throw new Error('No notes array found in the selected JSON file.');
  }

  const importedFolders =
    Array.isArray(parsed.folders) && parsed.folders.length > 0
      ? parsed.folders.map((f) => ({
          id: String(f.id || generateId('fld')),
          name: String(f.name || 'Imported Folder').slice(0, 40),
          color: String(f.color || '#8b5cf6'),
        }))
      : existingFolders;

  const validFolderIds = new Set(importedFolders.map((f) => f.id));
  const fallbackFolderId = importedFolders[0]?.id || 'personal';

  const sanitizedNotes = incomingNotes.map((n) => ({
    id: String(n.id || generateId('note')),
    title: typeof n.title === 'string' && n.title.trim() ? n.title.trim() : 'Untitled Note',
    content: sanitizeHtml(typeof n.content === 'string' ? n.content : ''),
    folderId: validFolderIds.has(n.folderId) ? n.folderId : fallbackFolderId,
    tags: Array.isArray(n.tags)
      ? Array.from(new Set(n.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)))
      : [],
    color: NOTE_COLORS.some((c) => c.id === n.color) ? n.color : 'default',
    isFavorite: Boolean(n.isFavorite),
    isPinned: Boolean(n.isPinned),
    isArchived: Boolean(n.isArchived),
    isTrashed: Boolean(n.isTrashed),
    createdAt: n.createdAt || new Date().toISOString(),
    updatedAt: n.updatedAt || new Date().toISOString(),
    trashedAt: n.trashedAt || null,
  }));

  return {
    notes: sanitizedNotes,
    folders: importedFolders,
    settings:
      parsed.settings && typeof parsed.settings === 'object'
        ? { ...DEFAULT_SETTINGS, ...parsed.settings }
        : null,
  };
}

export function clearWorkspaceData() {
  const emptyState = {
    initialized: true,
    notes: [],
    folders: DEFAULT_FOLDERS.map((f) => ({ ...f })),
    settings: { ...DEFAULT_SETTINGS },
  };
  saveWorkspace(emptyState);
  return emptyState;
}
