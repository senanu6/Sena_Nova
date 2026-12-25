import { useState } from 'react';
import {
  Sun,
  Moon,
  Download,
  Upload,
  Plus,
  Trash2,
  Check,
  Shield,
  HardDrive,
} from 'lucide-react';
import type {
  AccentTheme,
  AspectRatioMode,
  BufferProfile,
  DecoderMode,
  PlayerSettings,
  SenaNovaBackup,
  UserProfile,
} from '../types/streamnova';
import { formatBytes } from '../utils/parsers';

const ACCENTS: Array<{ id: AccentTheme; label: string; color: string }> = [
  { id: 'crimson', label: 'Crimson', color: '#e11d48' },
  { id: 'cobalt', label: 'Cobalt', color: '#2563eb' },
  { id: 'emerald', label: 'Emerald', color: '#059669' },
  { id: 'amber', label: 'Amber', color: '#d97706' },
  { id: 'teal', label: 'Teal', color: '#0d9488' },
];

interface SettingsViewProps {
  settings: PlayerSettings;
  availableGroups: string[];
  onUpdateSettings: (patch: Partial<PlayerSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (data: SenaNovaBackup) => void;
  onClearDataUsage: () => void;
}

export function SettingsView({
  settings,
  availableGroups,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onClearDataUsage,
}: SettingsViewProps) {
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as SenaNovaBackup;
      if (!parsed.settings || !Array.isArray(parsed.profiles)) {
        throw new Error('Invalid format');
      }
      onImportBackup(parsed);
      setBackupMsg('Backup restored cleanly.');
    } catch {
      setBackupMsg('Invalid SenaNova JSON backup file.');
    }
    e.target.value = '';
  };

  const toggleGroupLock = (group: string) => {
    const exists = settings.lockedGroups.includes(group);
    onUpdateSettings({
      lockedGroups: exists
        ? settings.lockedGroups.filter((g) => g !== group)
        : [...settings.lockedGroups, group],
    });
  };

  const toggleHomeSection = (id: PlayerSettings['homeSections'][number]['id']) => {
    onUpdateSettings({
      homeSections: settings.homeSections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
          Appearance, playback engine, parental PIN controls, privacy, and local backup.
        </p>
      </div>

      {/* Theme & Accent */}
      <section className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-5">
        <h2 className="font-display font-semibold text-base">Appearance</h2>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Theme mode</div>
            <div className="text-xs text-slate-500 dark:text-white/50">
              Dark AMOLED minimizes OLED burn-in on televisions and phones.
            </div>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
            <button
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[#191b23] text-white'
                  : 'text-slate-600 dark:text-white/60'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> AMOLED Dark
            </button>
            <button
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-white/60'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
          <div>
            <div className="text-sm font-medium">Accent color</div>
            <div className="text-xs text-slate-500 dark:text-white/50">
              Applied to primary actions and TV D-pad focus rings.
            </div>
          </div>
          <div className="flex items-center gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                onClick={() => onUpdateSettings({ accent: a.id })}
                title={a.label}
                style={{ backgroundColor: a.color }}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                  settings.accent === a.id ? 'scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0d0e12] ring-white' : 'opacity-80 hover:opacity-100'
                }`}
              >
                {settings.accent === a.id && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Player Engine */}
      <section className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">
        <h2 className="font-display font-semibold text-base">Playback Engine</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Decoder preference
            </label>
            <select
              value={settings.decoderMode}
              onChange={(e) => onUpdateSettings({ decoderMode: e.target.value as DecoderMode })}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            >
              <option value="auto" className="bg-white dark:bg-[#111319]">Auto (HW + SW fallback)</option>
              <option value="hardware" className="bg-white dark:bg-[#111319]">Hardware only</option>
              <option value="software_fallback" className="bg-white dark:bg-[#111319]">Software fallback</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Buffer profile
            </label>
            <select
              value={settings.bufferProfile}
              onChange={(e) => onUpdateSettings({ bufferProfile: e.target.value as BufferProfile })}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            >
              <option value="low_latency" className="bg-white dark:bg-[#111319]">Low latency (12 s)</option>
              <option value="balanced" className="bg-white dark:bg-[#111319]">Balanced (25 s)</option>
              <option value="high_stability" className="bg-white dark:bg-[#111319]">High stability (45 s)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Default aspect ratio
            </label>
            <select
              value={settings.defaultAspectRatio}
              onChange={(e) =>
                onUpdateSettings({ defaultAspectRatio: e.target.value as AspectRatioMode })
              }
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            >
              <option value="fit" className="bg-white dark:bg-[#111319]">Fit screen</option>
              <option value="fill" className="bg-white dark:bg-[#111319]">Fill / Crop</option>
              <option value="16:9" className="bg-white dark:bg-[#111319]">16:9 Widescreen</option>
              <option value="4:3" className="bg-white dark:bg-[#111319]">4:3 Classic</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Custom User-Agent (Android OkHttp / Media3)
            </label>
            <input
              type="text"
              value={settings.customUserAgent}
              onChange={(e) => onUpdateSettings({ customUserAgent: e.target.value })}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Custom HTTP Headers (Key: Value per line)
            </label>
            <input
              type="text"
              value={settings.customHeadersRaw}
              onChange={(e) => onUpdateSettings({ customHeadersRaw: e.target.value })}
              placeholder="Referer: https://example.org"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoPipOnLeave}
              onChange={(e) => onUpdateSettings({ autoPipOnLeave: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            Auto Picture-in-Picture when leaving playback
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.detectDuplicates}
              onChange={(e) => onUpdateSettings({ detectDuplicates: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            Detect duplicate channels across playlists
          </label>
        </div>
      </section>

      {/* Home Screen Customization */}
      <section className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-3">
        <h2 className="font-display font-semibold text-base">Home Screen Sections</h2>
        <div className="flex flex-wrap gap-2">
          {settings.homeSections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => toggleHomeSection(sec.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                sec.enabled
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'border-slate-300 dark:border-white/15 text-slate-500 dark:text-white/55'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </section>

      {/* Parental Controls */}
      <section className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="font-display font-semibold text-base">Parental Controls</h2>
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.parentalPinEnabled}
              onChange={(e) => onUpdateSettings({ parentalPinEnabled: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            Require PIN
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              4-digit PIN
            </label>
            <input
              type="password"
              maxLength={6}
              value={settings.parentalPin}
              onChange={(e) => onUpdateSettings({ parentalPin: e.target.value })}
              className="w-36 px-3 py-2 text-sm font-mono-tabular rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
            />
          </div>
          <div>
            <div className="text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
              Locked groups
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableGroups.map((g) => {
                const locked = settings.lockedGroups.includes(g);
                return (
                  <button
                    key={g}
                    onClick={() => toggleGroupLock(g)}
                    className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                      locked
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Data Usage, Privacy & Backup */}
      <section className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-sm font-medium">Estimated data usage</div>
              <div className="text-xs text-slate-500 dark:text-white/50 font-mono-tabular">
                {formatBytes(settings.estimatedBytesUsed)} tracked across local playback sessions
              </div>
            </div>
          </div>
          <button
            onClick={onClearDataUsage}
            className="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          >
            Reset counter
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-white/70 pt-3 border-t border-slate-100 dark:border-white/[0.06] cursor-pointer">
          <input
            type="checkbox"
            checked={settings.analyticsConsent}
            onChange={(e) => onUpdateSettings({ analyticsConsent: e.target.checked })}
            className="accent-[var(--accent)]"
          />
          Optional privacy-safe crash diagnostics (off by default; zero third-party ad tracking)
        </label>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <button
            onClick={onExportBackup}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup (JSON)
          </button>
          <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Restore Backup
            <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
          </label>
          {backupMsg && <span className="text-xs text-emerald-500 ml-2">{backupMsg}</span>}
        </div>
      </section>
    </div>
  );
}

interface ProfilesViewProps {
  profiles: UserProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, isKidsMode: boolean, accent: AccentTheme) => void;
  onDeleteProfile: (id: string) => void;
}

export function ProfilesView({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
}: ProfilesViewProps) {
  const [name, setName] = useState('');
  const [isKids, setIsKids] = useState(false);
  const [accent, setAccent] = useState<AccentTheme>('teal');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProfile(name.trim(), isKids, accent);
    setName('');
    setIsKids(false);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Profiles</h1>
        <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
          Each profile stores independent favorites, watch history, continue watching progress, and EPG reminders.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles.map((prof) => {
          const active = prof.id === activeProfileId;
          return (
            <div
              key={prof.id}
              onClick={() => onSelectProfile(prof.id)}
              className={`p-5 rounded-xl border transition-colors cursor-pointer bg-white dark:bg-[#0d0e12] ${
                active
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-full bg-slate-900 dark:bg-white/10 text-white font-display font-semibold flex items-center justify-center text-sm">
                  {prof.avatarInitials}
                </div>
                {profiles.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProfile(prof.id);
                    }}
                    title="Delete profile"
                    className="p-1.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="mt-4">
                <div className="font-display font-semibold text-base">{prof.name}</div>
                <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5 tabular-nums">
                  {active ? 'Active profile' : 'Switch profile'} · {prof.favorites.length} favorites ·{' '}
                  {prof.isKidsMode ? 'Kids filter on' : 'Standard'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-5 flex flex-wrap items-end gap-4"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
            New profile name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bedroom TV"
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-white/65">
            Accent
          </label>
          <select
            value={accent}
            onChange={(e) => setAccent(e.target.value as AccentTheme)}
            className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
          >
            {ACCENTS.map((a) => (
              <option key={a.id} value={a.id} className="bg-white dark:bg-[#111319]">
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 text-xs pb-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={isKids}
            onChange={(e) => setIsKids(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Hide locked groups
        </label>

        <button
          type="submit"
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Profile
        </button>
      </form>
    </div>
  );
}
