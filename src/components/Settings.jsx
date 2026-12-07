import { useState, useRef } from 'react';
import { Sun, Moon, Download, Upload, Trash2, Check, AlertCircle } from 'lucide-react';
import { ACCENT_OPTIONS } from '../utils/storage';

export default function Settings({
  settings,
  notesCount,
  foldersCount,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onClearAllData,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const fileInputRef = useRef(null);

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = onImportJson(text);
      setFeedback({
        type: 'success',
        text: `Imported ${result.notesCount} notes and ${result.foldersCount} folders successfully.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Unable to import JSON file. Please verify the backup format.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmClear = () => {
    onClearAllData();
    setConfirmClear(false);
    setFeedback({
      type: 'success',
      text: 'All application data has been cleared and reset to default folders.',
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          Workspace Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Personalize appearance, accent gradients, and manage your local workspace backups.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Appearance: Theme */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/80 nv-glass-panel p-6 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Interface Theme
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Switch between Midnight Dark and Clean Light workspaces
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
              settings.theme === 'dark'
                ? 'nv-active-nav text-slate-900 dark:text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-[#060913] border border-slate-700 flex items-center justify-center text-cyan-400 shrink-0">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Midnight Dark</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Deep navy canvas &amp; subtle glass
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
              settings.theme === 'light'
                ? 'nv-active-nav text-slate-900 dark:text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center text-amber-500 shrink-0">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Daylight Clean</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Crisp neutral surfaces &amp; high contrast
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Accent Color */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/80 nv-glass-panel p-6 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Accent Color
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Customize the gradient highlights across buttons, navigation, and glow borders
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {ACCENT_OPTIONS.map((option) => {
            const isSelected = settings.accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onUpdateSettings({ accent: option.id })}
                className={`flex flex-col items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'nv-active-nav text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                }`}
              >
                <span
                  className="w-full h-5 rounded-lg block"
                  style={{
                    background: `linear-gradient(135deg, ${option.primary}, ${option.secondary})`,
                  }}
                />
                <span className="text-xs font-medium truncate w-full">{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Data Backup & Portability */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0D1426]/80 nv-glass-panel p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Data Backup &amp; Storage
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Currently storing {notesCount} total notes across {foldersCount} folders in LocalStorage
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl nv-accent-gradient text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export Notes (JSON)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Import Notes (JSON)</span>
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80">
          {!confirmClear ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                  Clear Application Data
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Permanently remove all notes and custom folders from browser storage
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 text-sm font-medium hover:bg-rose-500/10 transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Data</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-3">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Are you sure? This will delete all notes and reset your workspace. Export a JSON backup first if needed.
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500 transition-colors"
                >
                  Yes, Clear Data
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
