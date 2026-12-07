import { Plus, FileText, Star, Pin, Clock, Folder, ArrowRight } from 'lucide-react';
import NoteCard from './NoteCard';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({
  notes,
  folders,
  onCreateNote,
  onOpenNote,
  onNavigate,
  onDuplicate,
  onToggleFavorite,
  onTogglePin,
  onArchive,
  onRestoreFromArchive,
  onMoveToTrash,
  onMoveFolder,
}) {
  const activeNotes = notes.filter((n) => !n.isTrashed && !n.isArchived);
  const favoritesCount = activeNotes.filter((n) => n.isFavorite).length;
  const pinnedCount = activeNotes.filter((n) => n.isPinned).length;

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentlyEditedCount = activeNotes.filter(
    (n) => new Date(n.updatedAt).getTime() >= sevenDaysAgo
  ).length;

  const recentNotes = [...activeNotes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const stats = [
    {
      label: 'Total Notes',
      value: activeNotes.length,
      icon: FileText,
      action: () => onNavigate('all', null),
      accent: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'Favorites',
      value: favoritesCount,
      icon: Star,
      action: () => onNavigate('favorites', null),
      accent: 'text-amber-500',
    },
    {
      label: 'Pinned Notes',
      value: pinnedCount,
      icon: Pin,
      action: () => onNavigate('pinned', null),
      accent: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      label: 'Recently Edited',
      value: recentlyEditedCount,
      icon: Clock,
      action: () => onNavigate('recent', null),
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero / Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/80 nv-glass-panel p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {formattedDate}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight text-balance">
              {getGreeting()}, welcome to <span className="nv-accent-text">Noteverse</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Organize your ideas, study notes, and project roadmaps in a focused workspace built for clarity.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl nv-accent-gradient text-white text-sm font-semibold shadow-md hover:opacity-95 active:scale-[0.99] transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Quick Create Note</span>
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section aria-label="Workspace overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={stat.action}
              className="text-left rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/75 nv-glass-panel p-5 nv-glow-card"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.accent}`} />
              </div>
              <div className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tabular-nums">
                {stat.value}
              </div>
            </button>
          );
        })}
      </section>

      {/* Recent Notes Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
              Recent Notes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump back into your latest active documents
            </p>
          </div>

          {activeNotes.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('all', null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {recentNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-[#0D1426]/40 p-10 text-center space-y-3">
            <p className="font-display font-semibold text-base text-slate-800 dark:text-slate-200">
              Your workspace is ready for your first note
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Create a note to capture lecture takeaways, project plans, or daily thoughts.
            </p>
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl nv-accent-gradient text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Note</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {recentNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                folders={folders}
                onOpen={onOpenNote}
                onDuplicate={onDuplicate}
                onToggleFavorite={onToggleFavorite}
                onTogglePin={onTogglePin}
                onArchive={onArchive}
                onRestoreFromArchive={onRestoreFromArchive}
                onMoveToTrash={onMoveToTrash}
                onMoveFolder={onMoveFolder}
              />
            ))}
          </div>
        )}
      </section>

      {/* Category / Folder Overview */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Category Overview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Browse notes organized across your custom folders
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {folders.map((folder) => {
            const folderNotes = activeNotes.filter((n) => n.folderId === folder.id);
            const sharePct =
              activeNotes.length > 0
                ? Math.round((folderNotes.length / activeNotes.length) * 100)
                : 0;

            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => onNavigate('folder', folder.id)}
                className="text-left rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/75 nv-glass-panel p-4 nv-glow-card space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <Folder className="w-4 h-4 shrink-0" style={{ color: folder.color }} />
                    <span className="font-display font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {folder.name}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                    {folderNotes.length}
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(sharePct, folderNotes.length > 0 ? 8 : 0)}%`,
                      backgroundColor: folder.color,
                    }}
                  />
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {folderNotes.length === 1 ? '1 active note' : `${folderNotes.length} active notes`}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
