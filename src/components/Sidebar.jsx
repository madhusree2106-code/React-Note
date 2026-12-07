import {
  LayoutDashboard,
  FileText,
  Clock,
  Star,
  Pin,
  Archive,
  Trash2,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import FolderList from './FolderList';

export default function Sidebar({
  activeView,
  activeFolderId,
  folders,
  notes,
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}) {
  const activeNotes = notes.filter((n) => !n.isTrashed && !n.isArchived);
  const counts = {
    all: activeNotes.length,
    recent: activeNotes.length,
    favorites: activeNotes.filter((n) => n.isFavorite).length,
    pinned: activeNotes.filter((n) => n.isPinned).length,
    archive: notes.filter((n) => !n.isTrashed && n.isArchived).length,
    trash: notes.filter((n) => n.isTrashed).length,
  };

  const primaryItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, count: null },
    { id: 'all', label: 'All Notes', icon: FileText, count: counts.all },
    { id: 'recent', label: 'Recent Notes', icon: Clock, count: counts.recent },
    { id: 'favorites', label: 'Favorites', icon: Star, count: counts.favorites },
    { id: 'pinned', label: 'Pinned Notes', icon: Pin, count: counts.pinned },
  ];

  const systemItems = [
    { id: 'archive', label: 'Archive', icon: Archive, count: counts.archive },
    { id: 'trash', label: 'Trash', icon: Trash2, count: counts.trash },
    { id: 'settings', label: 'Settings', icon: Settings, count: null },
  ];

  const handleSelectNav = (viewId) => {
    onNavigate(viewId, null);
    onCloseMobile();
  };

  const handleSelectFolder = (folderId) => {
    onNavigate('folder', folderId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Row */}
      <div
        className={`flex items-center ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        } h-16 border-b border-slate-200/70 dark:border-slate-800/80 shrink-0`}
      >
        <button
          type="button"
          onClick={() => handleSelectNav('dashboard')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
          title="NOTEVERSE Dashboard"
        >
          <span className="w-8 h-8 rounded-xl nv-accent-gradient flex items-center justify-center text-white shadow-sm shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 19V5l8 7 8-7v14" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {!isCollapsed && (
            <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              NOTEVERSE
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-4">
        <div className="space-y-1">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-xl border transition-all duration-150 ${
                  isActive
                    ? 'nv-active-nav text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/45'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-violet-600 dark:text-cyan-400' : ''
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </span>
                  )}
                </span>
                {!isCollapsed && item.count !== null && (
                  <span className="text-xs font-mono-tabular text-slate-400 dark:text-slate-500">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <FolderList
          folders={folders}
          notes={notes}
          activeView={activeView}
          activeFolderId={activeFolderId}
          isCollapsed={isCollapsed}
          onSelectFolder={handleSelectFolder}
          onCreateFolder={onCreateFolder}
          onRenameFolder={onRenameFolder}
          onDeleteFolder={onDeleteFolder}
        />

        <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80 space-y-1">
          {systemItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-xl border transition-all duration-150 ${
                  isActive
                    ? 'nv-active-nav text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/45'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-violet-600 dark:text-cyan-400' : ''
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </span>
                  )}
                </span>
                {!isCollapsed && item.count !== null && (
                  <span className="text-xs font-mono-tabular text-slate-400 dark:text-slate-500">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 nv-glass-panel bg-white/80 dark:bg-[#0B101E]/85 border-r border-slate-200/80 dark:border-slate-800/80 transition-[width] duration-200 ease-out z-30 ${
          isCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Navigation Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 w-[272px] nv-glass-panel bg-white/95 dark:bg-[#0B101E]/95 border-r border-slate-200 dark:border-slate-800 z-50 lg:hidden transform transition-transform duration-200 ease-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
