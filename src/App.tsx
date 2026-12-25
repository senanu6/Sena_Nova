import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  Tv,
  CalendarClock,
  Film,
  Clapperboard,
  Search,
  Heart,
  History,
  Grid2x2,
  PlusCircle,
  Settings,
  Users,
  Code2,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  Gamepad2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Undo2,
} from 'lucide-react';
import type {
  AccentTheme,
  EpgProgram,
  FormFactor,
  MediaItem,
  PlayerSettings,
  PlaylistProvider,
  ScreenId,
  SeriesEpisode,
  SeriesShow,
  SenaNovaBackup,
  UserProfile,
} from './types/streamnova';
import {
  DEFAULT_PROFILES,
  DEFAULT_SETTINGS,
  SAMPLE_LIVE_CHANNELS,
  SAMPLE_MOVIES,
  SAMPLE_PROVIDER,
  SAMPLE_SERIES,
  buildSampleEpgPrograms,
} from './data/sampleCatalog';
import { detectDuplicateChannels } from './utils/parsers';
import { StreamPlayerModal } from './components/StreamPlayerModal';
import { MultiScreenView } from './components/MultiScreenView';
import { EpgGuideView } from './components/EpgGuideView';
import { AddPlaylistView } from './components/AddPlaylistView';
import { ProfilesView, SettingsView } from './components/SettingsAndProfilesView';
import { PinPromptModal } from './components/PinPromptModal';
import { AndroidProjectExplorer } from './components/AndroidProjectExplorer';
import {
  CollectionListView,
  HomeView,
  LiveTvView,
  MoviesView,
  OnboardingView,
  SearchView,
  SeriesView,
} from './components/CatalogViews';

const STORAGE_KEY = 'streamnova_state_v1';

interface PersistedState {
  providers: PlaylistProvider[];
  customItems: MediaItem[];
  profiles: UserProfile[];
  activeProfileId: string;
  settings: PlayerSettings;
  customEpg: EpgProgram[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profiles?.length && parsed.settings) {
        return {
          providers: parsed.providers?.length ? parsed.providers : [SAMPLE_PROVIDER],
          customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
          profiles: parsed.profiles,
          activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
          customEpg: Array.isArray(parsed.customEpg) ? parsed.customEpg : [],
        };
      }
    }
  } catch {
    // fallback to defaults
  }

  return {
    providers: [SAMPLE_PROVIDER],
    customItems: [],
    profiles: DEFAULT_PROFILES,
    activeProfileId: DEFAULT_PROFILES[0].id,
    settings: DEFAULT_SETTINGS,
    customEpg: [],
  };
}

const NAV_ITEMS: Array<{ id: ScreenId; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'live-tv', label: 'Live TV', Icon: Tv },
  { id: 'epg', label: 'TV Guide', Icon: CalendarClock },
  { id: 'movies', label: 'Movies', Icon: Film },
  { id: 'series', label: 'Series', Icon: Clapperboard },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'favorites', label: 'Favorites', Icon: Heart },
  { id: 'history', label: 'Recently Watched', Icon: History },
  { id: 'multiscreen', label: 'Multi-Screen', Icon: Grid2x2 },
];

const SECONDARY_NAV: Array<{ id: ScreenId; label: string; Icon: typeof Home }> = [
  { id: 'add-playlist', label: 'Add Playlist', Icon: PlusCircle },
  { id: 'profiles', label: 'Profiles', Icon: Users },
  { id: 'settings', label: 'Settings', Icon: Settings },
  { id: 'onboarding', label: 'Overview', Icon: Sparkles },
  { id: 'android-project', label: 'Android Project', Icon: Code2 },
];

export default function App() {
  const [store, setStore] = useState<PersistedState>(() => loadInitialState());
  const [screen, setScreen] = useState<ScreenId>('home');
  const [formFactor, setFormFactor] = useState<FormFactor>('tv');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showRemotePad, setShowRemotePad] = useState(false);

  const [activePlayback, setActivePlayback] = useState<{
    item: MediaItem;
    episodeTitle?: string;
    startSec?: number;
  } | null>(null);
  const [lastChannelId, setLastChannelId] = useState<string | undefined>(undefined);
  const [selectedSeries, setSelectedSeries] = useState<SeriesShow | null>(null);
  const [pinTarget, setPinTarget] = useState<{ item: MediaItem; startSec?: number } | null>(null);

  const sampleEpg = useMemo(() => buildSampleEpgPrograms(), []);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  // Sync Tailwind v4 .dark class and dynamic accent token
  useEffect(() => {
    const root = document.documentElement;
    if (store.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', store.settings.accent);
  }, [store.settings.theme, store.settings.accent]);

  const activeProfile = useMemo(
    () => store.profiles.find((p) => p.id === store.activeProfileId) || store.profiles[0],
    [store.profiles, store.activeProfileId]
  );

  const allLiveChannels = useMemo(() => {
    const combined = [
      ...SAMPLE_LIVE_CHANNELS,
      ...store.customItems.filter((i) => i.kind === 'live'),
    ];
    const processed = store.settings.detectDuplicates
      ? detectDuplicateChannels(combined)
      : combined;
    if (activeProfile.isKidsMode) {
      return processed.filter(
        (c) => !c.isAdultOrLocked && !store.settings.lockedGroups.includes(c.groupTitle)
      );
    }
    return processed;
  }, [store.customItems, store.settings.detectDuplicates, store.settings.lockedGroups, activeProfile.isKidsMode]);

  const allMovies = useMemo(
    () => [...SAMPLE_MOVIES, ...store.customItems.filter((i) => i.kind === 'movie')],
    [store.customItems]
  );

  const allSeries = useMemo(() => SAMPLE_SERIES, []);

  const allCatalogItems = useMemo<MediaItem[]>(
    () => [...allLiveChannels, ...allMovies, ...allSeries],
    [allLiveChannels, allMovies, allSeries]
  );

  const allEpgPrograms = useMemo(
    () => [...sampleEpg, ...store.customEpg],
    [sampleEpg, store.customEpg]
  );

  const availableGroups = useMemo(
    () => Array.from(new Set(allLiveChannels.map((c) => c.groupTitle))),
    [allLiveChannels]
  );

  const updateSettings = useCallback((patch: Partial<PlayerSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const addHistory = useCallback((itemId: string) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === prev.activeProfileId
          ? {
              ...p,
              history: [itemId, ...p.history.filter((id) => id !== itemId)].slice(0, 40),
            }
          : p
      ),
    }));
  }, []);

  const launchPlayback = useCallback(
    (item: MediaItem, startSec = 0, episodeTitle?: string) => {
      if (item.kind === 'live' && activePlayback?.item.kind === 'live' && activePlayback.item.id !== item.id) {
        setLastChannelId(activePlayback.item.id);
      }
      addHistory(item.id);
      setActivePlayback({ item, startSec, episodeTitle });
    },
    [activePlayback, addHistory]
  );

  const requestPlay = useCallback(
    (item: MediaItem, startSec = 0) => {
      const locked =
        store.settings.parentalPinEnabled &&
        (item.isAdultOrLocked || store.settings.lockedGroups.includes(item.groupTitle));
      if (locked) {
        setPinTarget({ item, startSec });
      } else {
        launchPlayback(item, startSec);
      }
    },
    [store.settings.parentalPinEnabled, store.settings.lockedGroups, launchPlayback]
  );

  const handleToggleFavorite = useCallback((itemId: string) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId) return p;
        const exists = p.favorites.includes(itemId);
        return {
          ...p,
          favorites: exists
            ? p.favorites.filter((id) => id !== itemId)
            : [...p.favorites, itemId],
        };
      }),
    }));
  }, []);

  const handleToggleReminder = useCallback((programId: string) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId) return p;
        const exists = p.reminders.includes(programId);
        return {
          ...p,
          reminders: exists
            ? p.reminders.filter((id) => id !== programId)
            : [...p.reminders, programId],
        };
      }),
    }));
  }, []);

  const handleSaveProgress = useCallback(
    (itemId: string, positionSec: number, durationSec: number) => {
      setStore((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeProfileId
            ? {
                ...p,
                progress: {
                  ...p.progress,
                  [itemId]: {
                    itemId,
                    positionSec,
                    durationSec,
                    updatedAt: Date.now(),
                  },
                },
              }
            : p
        ),
      }));
    },
    []
  );

  const handleBytesConsumed = useCallback((delta: number) => {
    setStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        estimatedBytesUsed: prev.settings.estimatedBytesUsed + delta,
      },
    }));
  }, []);

  const handleImportItems = useCallback((provider: PlaylistProvider, items: MediaItem[]) => {
    setStore((prev) => ({
      ...prev,
      providers: [...prev.providers, provider],
      customItems: [...prev.customItems, ...items],
    }));
  }, []);

  const handleRemoveProvider = useCallback((providerId: string) => {
    setStore((prev) => ({
      ...prev,
      providers: prev.providers.filter((p) => p.id !== providerId),
      customItems: prev.customItems.filter((i) => i.providerId !== providerId),
    }));
  }, []);

  const handleExportBackup = () => {
    const payload: SenaNovaBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      providers: store.providers,
      profiles: store.profiles,
      settings: store.settings,
      customItems: store.customItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `senanova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (data: SenaNovaBackup) => {
    setStore({
      providers: data.providers?.length ? data.providers : [SAMPLE_PROVIDER],
      customItems: data.customItems || [],
      profiles: data.profiles?.length ? data.profiles : DEFAULT_PROFILES,
      activeProfileId: data.profiles?.[0]?.id || DEFAULT_PROFILES[0].id,
      settings: { ...DEFAULT_SETTINGS, ...data.settings },
      customEpg: [],
    });
  };

  const handleCreateProfile = (name: string, isKidsMode: boolean, accent: AccentTheme) => {
    const initials = name
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);
    const newProfile: UserProfile = {
      id: `prof_${Date.now()}`,
      name,
      avatarInitials: initials || 'SN',
      accent,
      isKidsMode,
      favorites: [],
      history: [],
      progress: {},
      reminders: [],
    };
    setStore((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
  };

  const handleDeleteProfile = (id: string) => {
    setStore((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== id);
      if (!remaining.length) return prev;
      return {
        ...prev,
        profiles: remaining,
        activeProfileId:
          prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId,
      };
    });
  };

  const handlePlayEpisode = (show: SeriesShow, ep: SeriesEpisode) => {
    const epItem: MediaItem = {
      ...show,
      kind: 'series',
      streamUrl: ep.streamUrl,
      durationSec: ep.durationSec,
      backdropUrl: ep.thumbnailUrl || show.backdropUrl,
    };
    launchPlayback(epItem, 0, `S${ep.seasonNumber} E${ep.episodeNumber} · ${ep.title}`);
  };

  const dispatchSimulatedKey = (key: string) => {
    if (key === 'Backspace') {
      if (activePlayback) setActivePlayback(null);
      else setScreen('home');
      return;
    }
    const focusables = Array.from(
      document.querySelectorAll<HTMLElement>('.tv-focusable, button, a, input, select')
    ).filter((el) => el.offsetParent !== null);
    const currentIdx = focusables.indexOf(document.activeElement as HTMLElement);
    if (key === 'Enter' && currentIdx >= 0) {
      focusables[currentIdx].click();
      return;
    }
    if (!focusables.length) return;
    const delta = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1;
    const nextIdx =
      currentIdx < 0 ? 0 : (currentIdx + delta + focusables.length) % focusables.length;
    focusables[nextIdx].focus();
  };

  const navigate = (target: ScreenId) => {
    setScreen(target);
    setMobileMenuOpen(false);
  };

  const favoriteItems = useMemo(
    () => allCatalogItems.filter((i) => activeProfile.favorites.includes(i.id)),
    [allCatalogItems, activeProfile.favorites]
  );

  const historyItems = useMemo(
    () =>
      activeProfile.history
        .map((id) => allCatalogItems.find((i) => i.id === id))
        .filter((i): i is MediaItem => Boolean(i)),
    [allCatalogItems, activeProfile.history]
  );

  const containerWidthClass =
    formFactor === 'mobile'
      ? 'max-w-[430px] mx-auto border-x border-slate-200 dark:border-white/10 min-h-screen'
      : formFactor === 'tablet'
        ? 'max-w-[920px] mx-auto border-x border-slate-200 dark:border-white/10 min-h-screen'
        : 'w-full min-h-screen';

  return (
    <div
      className={`min-h-screen bg-[#F6F7F9] dark:bg-[#050507] text-[#0F172A] dark:text-[#F4F5F7] ${
        formFactor === 'tv' ? 'tv-mode' : ''
      }`}
    >
      <div className={`${containerWidthClass} flex flex-col lg:flex-row bg-[#F6F7F9] dark:bg-[#050507]`}>
        {/* Desktop / Android TV Left Navigation Sidebar */}
        <aside
          className={`${
            formFactor === 'mobile' ? 'hidden' : 'hidden lg:flex'
          } w-60 shrink-0 flex-col border-r border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090a0e] sticky top-0 h-screen`}
        >
          <div className="h-16 px-6 flex items-center border-b border-slate-100 dark:border-white/[0.06]">
            <button
              onClick={() => navigate('home')}
              className="font-display font-bold text-xl tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sena<span className="text-[var(--accent)]">Nova</span>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto stream-scroll p-3 space-y-5">
            <div className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = screen === id;
                return (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 tv-focusable cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-slate-600 dark:text-white/65 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.75} />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-0.5">
              {SECONDARY_NAV.map(({ id, label, Icon }) => {
                const active = screen === id;
                return (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 tv-focusable cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-slate-600 dark:text-white/65 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.75} />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Compact Form Factor Switcher inside Sidebar Footer */}
          <div className="p-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/[0.04]">
              {(['tv', 'tablet', 'mobile'] as FormFactor[]).map((ff) => (
                <button
                  key={ff}
                  onClick={() => setFormFactor(ff)}
                  className={`py-1 rounded text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                    formFactor === ff
                      ? 'bg-white dark:bg-[#1a1d26] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-white/50'
                  }`}
                >
                  {ff === 'tv' ? 'TV' : ff}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Viewport Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Clean Top Bar Contract (3 zones) */}
          <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] bg-white/85 dark:bg-[#050507]/85 backdrop-blur-md sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className={`${
                  formFactor === 'mobile' ? 'inline-flex' : 'lg:hidden inline-flex'
                } p-2 rounded-lg text-slate-600 dark:text-white/80 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer`}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <button
                onClick={() => navigate('home')}
                className={`${
                  formFactor === 'mobile' ? 'inline-block' : 'lg:hidden inline-block'
                } font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0 cursor-pointer`}
              >
                Sena<span className="text-[var(--accent)]">Nova</span>
              </button>
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-white/45 whitespace-nowrap">
                <span>{activeProfile.name}</span>
                <span aria-hidden="true">/</span>
                <span className="capitalize">{screen.replace('-', ' ')}</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-white/65">
              <button
                onClick={() => navigate('live-tv')}
                className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Live TV
              </button>
              <button
                onClick={() => navigate('epg')}
                className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Guide
              </button>
              <button
                onClick={() => navigate('multiscreen')}
                className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Multi-Screen
              </button>
              <button
                onClick={() => navigate('android-project')}
                className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kotlin Code
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowRemotePad((r) => !r)}
                title="TV D-pad remote simulator"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  showRemotePad
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-slate-600 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  updateSettings({ theme: store.settings.theme === 'dark' ? 'light' : 'dark' })
                }
                title="Switch theme"
                className="p-2 rounded-lg text-slate-600 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                {store.settings.theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => navigate('add-playlist')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[var(--accent)] text-white hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add Playlist
              </button>
            </div>
          </header>

          {/* Mobile Drawer Navigation */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 top-16 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)}>
              <nav
                onClick={(e) => e.stopPropagation()}
                className="w-72 h-full bg-white dark:bg-[#090a0e] border-r border-slate-200 dark:border-white/10 p-3 overflow-y-auto space-y-4"
              >
                <div className="space-y-0.5">
                  {[...NAV_ITEMS, ...SECONDARY_NAV].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      onClick={() => navigate(id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        screen === id
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'text-slate-700 dark:text-white/75'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </nav>
            </div>
          )}

          {/* Main Active Screen */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-12">
            {screen === 'onboarding' && (
              <OnboardingView
                onStartDemo={() => navigate('home')}
                onAddProvider={() => navigate('add-playlist')}
                onOpenProject={() => navigate('android-project')}
              />
            )}

            {screen === 'home' && (
              <HomeView
                liveChannels={allLiveChannels}
                movies={allMovies}
                series={allSeries}
                epgPrograms={allEpgPrograms}
                profile={activeProfile}
                settings={store.settings}
                onPlay={requestPlay}
                onOpenSeries={(show) => {
                  setSelectedSeries(show);
                  navigate('series');
                }}
                onToggleFavorite={handleToggleFavorite}
                onNavigate={navigate}
              />
            )}

            {screen === 'live-tv' && (
              <LiveTvView
                channels={allLiveChannels}
                epgPrograms={allEpgPrograms}
                favorites={activeProfile.favorites}
                lockedGroups={store.settings.lockedGroups}
                parentalEnabled={store.settings.parentalPinEnabled}
                detectDuplicates={store.settings.detectDuplicates}
                onPlay={requestPlay}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {screen === 'epg' && (
              <EpgGuideView
                channels={allLiveChannels}
                programs={allEpgPrograms}
                favorites={activeProfile.favorites}
                reminders={activeProfile.reminders}
                timezoneOffsetHours={store.settings.epgTimezoneOffsetHours}
                onChangeTimezone={(tz) => updateSettings({ epgTimezoneOffsetHours: tz })}
                onToggleReminder={handleToggleReminder}
                onPlayChannel={requestPlay}
                onPlayCatchUp={(ch, prog) =>
                  launchPlayback(
                    { ...ch, streamUrl: prog.catchUpUrl || ch.streamUrl, kind: 'movie' },
                    0,
                    `Catch-up: ${prog.title}`
                  )
                }
                onImportXmltv={(progs) =>
                  setStore((prev) => ({
                    ...prev,
                    customEpg: [...prev.customEpg, ...progs],
                  }))
                }
              />
            )}

            {screen === 'movies' && (
              <MoviesView
                movies={allMovies}
                favorites={activeProfile.favorites}
                progress={activeProfile.progress}
                onPlay={requestPlay}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {screen === 'series' && (
              <SeriesView
                series={allSeries}
                selectedShow={selectedSeries}
                onSelectShow={setSelectedSeries}
                onPlayEpisode={handlePlayEpisode}
              />
            )}

            {screen === 'search' && (
              <SearchView
                allItems={allCatalogItems}
                epgPrograms={allEpgPrograms}
                onPlay={requestPlay}
                onOpenSeries={(show) => {
                  setSelectedSeries(show);
                  navigate('series');
                }}
              />
            )}

            {screen === 'favorites' && (
              <CollectionListView
                title="Favorites"
                subtitle={`Saved channels and titles for ${activeProfile.name}.`}
                items={favoriteItems}
                emptyMessage="No favorites saved yet. Tap the heart icon on any channel or movie."
                onPlay={requestPlay}
                onOpenSeries={(show) => {
                  setSelectedSeries(show);
                  navigate('series');
                }}
                onRemove={handleToggleFavorite}
              />
            )}

            {screen === 'history' && (
              <CollectionListView
                title="Recently Watched"
                subtitle={`Playback history stored locally for ${activeProfile.name}.`}
                items={historyItems}
                emptyMessage="Your watch history will appear here once you play a channel or movie."
                onPlay={requestPlay}
                onOpenSeries={(show) => {
                  setSelectedSeries(show);
                  navigate('series');
                }}
                onClearAll={() =>
                  setStore((prev) => ({
                    ...prev,
                    profiles: prev.profiles.map((p) =>
                      p.id === prev.activeProfileId ? { ...p, history: [], progress: {} } : p
                    ),
                  }))
                }
              />
            )}

            {screen === 'multiscreen' && (
              <MultiScreenView
                channels={allLiveChannels.filter((c) => !c.isAdultOrLocked)}
                onPlayFull={(ch) => requestPlay(ch)}
              />
            )}

            {screen === 'add-playlist' && (
              <AddPlaylistView
                providers={store.providers}
                onImportItems={handleImportItems}
                onRemoveProvider={handleRemoveProvider}
                onDone={() => navigate('home')}
              />
            )}

            {screen === 'settings' && (
              <SettingsView
                settings={store.settings}
                availableGroups={availableGroups}
                onUpdateSettings={updateSettings}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onClearDataUsage={() => updateSettings({ estimatedBytesUsed: 0 })}
              />
            )}

            {screen === 'profiles' && (
              <ProfilesView
                profiles={store.profiles}
                activeProfileId={activeProfile.id}
                onSelectProfile={(id) =>
                  setStore((prev) => ({ ...prev, activeProfileId: id }))
                }
                onCreateProfile={handleCreateProfile}
                onDeleteProfile={handleDeleteProfile}
              />
            )}

            {screen === 'android-project' && <AndroidProjectExplorer />}
          </main>
        </div>
      </div>

      {/* Optional Floating Android TV D-Pad Remote Simulator */}
      {showRemotePad && (
        <div className="fixed bottom-5 right-5 z-40 w-44 rounded-2xl bg-[#0e1015]/95 border border-white/15 p-3.5 text-white shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-white/70">TV Remote</span>
            <button onClick={() => setShowRemotePad(false)} className="text-white/50 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 place-items-center">
            <div />
            <button
              onClick={() => dispatchSimulatedKey('ArrowUp')}
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onClick={() => dispatchSimulatedKey('ArrowLeft')}
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatchSimulatedKey('Enter')}
              className="w-10 h-10 rounded-full bg-[var(--accent)] hover:opacity-90 flex items-center justify-center cursor-pointer"
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatchSimulatedKey('ArrowRight')}
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatchSimulatedKey('Backspace')}
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              title="Back"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatchSimulatedKey('ArrowDown')}
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <div />
          </div>
        </div>
      )}

      {/* Parental PIN Gate */}
      {pinTarget && (
        <PinPromptModal
          title={pinTarget.item.name}
          expectedPin={store.settings.parentalPin}
          onCancel={() => setPinTarget(null)}
          onSuccess={() => {
            const target = pinTarget;
            setPinTarget(null);
            launchPlayback(target.item, target.startSec);
          }}
        />
      )}

      {/* Fullscreen SenaNova Player Modal */}
      {activePlayback && (
        <StreamPlayerModal
          item={activePlayback.item}
          episodeTitle={activePlayback.episodeTitle}
          initialPositionSec={activePlayback.startSec}
          allLiveChannels={allLiveChannels}
          lastChannelId={lastChannelId}
          isFavorite={activeProfile.favorites.includes(activePlayback.item.id)}
          settings={store.settings}
          onClose={() => setActivePlayback(null)}
          onToggleFavorite={handleToggleFavorite}
          onSwitchChannel={(ch) => requestPlay(ch)}
          onProgress={handleSaveProgress}
          onUpdateSettings={updateSettings}
          onBytesConsumed={handleBytesConsumed}
        />
      )}
    </div>
  );
}
