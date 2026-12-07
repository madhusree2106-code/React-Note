import { Search, X, Star, ArrowUpDown, Tag } from 'lucide-react';

export default function SearchBar({
  searchQuery,
  onSearchChange,
  folders,
  selectedFolderFilter,
  onFolderFilterChange,
  availableTags,
  selectedTagFilter,
  onTagFilterChange,
  onlyFavorites,
  onToggleFavorites,
  sortBy,
  onSortChange,
  showFolderFilter = true,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedFolderFilter !== 'all' ||
    Boolean(selectedTagFilter) ||
    onlyFavorites;

  const handleResetFilters = () => {
    onSearchChange('');
    onFolderFilterChange('all');
    onTagFilterChange('');
    if (onlyFavorites) onToggleFavorites();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes by title or content..."
            aria-label="Search notes"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500/70 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {showFolderFilter && (
            <select
              value={selectedFolderFilter}
              onChange={(e) => onFolderFilterChange(e.target.value)}
              aria-label="Filter by folder"
              className="px-3 py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-violet-500/70"
            >
              <option value="all">All Folders</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={onToggleFavorites}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              onlyFavorites
                ? 'nv-active-nav text-amber-600 dark:text-amber-300 border-amber-500/40'
                : 'bg-white/85 dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Star className={`w-4 h-4 ${onlyFavorites ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>Favorites</span>
          </button>

          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort notes"
              className="pl-8 pr-3 py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-violet-500/70"
            >
              <option value="recent">Recently Edited</option>
              <option value="oldest">Oldest First</option>
              <option value="alpha">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tag Filter Bar */}
      {(availableTags.length > 0 || hasActiveFilters) && (
        <div className="flex flex-wrap items-center gap-2">
          {availableTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 mr-1">
                <Tag className="w-3.5 h-3.5" />
                <span>Tags:</span>
              </span>
              {availableTags.map((tag) => {
                const isSelected = selectedTagFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagFilterChange(isSelected ? '' : tag)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'nv-active-nav text-slate-900 dark:text-white'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
