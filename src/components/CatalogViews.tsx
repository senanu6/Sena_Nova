import { useMemo, useState } from 'react';
import {
  Play,
  Heart,
  Lock,
  Search as SearchIcon,
  Trash2,
  ArrowRight,
  Tv,
  Film,
  Clapperboard,
  CalendarClock,
  ShieldCheck,
  Code2,
} from 'lucide-react';
import type {
  EpgProgram,
  MediaItem,
  PlayerSettings,
  ScreenId,
  SeriesEpisode,
  SeriesShow,
  UserProfile,
} from '../types/streamnova';
import { MediaArtwork } from './MediaArtwork';
import { formatDuration } from '../utils/parsers';

interface HomeViewProps {
  liveChannels: MediaItem[];
  movies: MediaItem[];
  series: SeriesShow[];
  epgPrograms: EpgProgram[];
  profile: UserProfile;
  settings: PlayerSettings;
  onPlay: (item: MediaItem, startSec?: number) => void;
  onOpenSeries: (show: SeriesShow) => void;
  onToggleFavorite: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export function HomeView({
  liveChannels,
  movies,
  series,
  epgPrograms,
  profile,
  settings,
  onPlay,
  onOpenSeries,
  onToggleFavorite,
  onNavigate,
}: HomeViewProps) {
  const featured = movies[0] || liveChannels[0];
  const allItems: MediaItem[] = [...liveChannels, ...movies, ...series];

  const continueItems = useMemo(() => {
    return Object.values(profile.progress)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((prog) => {
        const item = allItems.find((i) => i.id === prog.itemId);
        return item ? { item, prog } : null;
      })
      .filter((x): x is { item: MediaItem; prog: UserProfile['progress'][string] } => Boolean(x));
  }, [profile.progress, allItems]);

  const favoriteItems = useMemo(
    () => allItems.filter((i) => profile.favorites.includes(i.id)),
    [allItems, profile.favorites]
  );

  const nowProgramFor = (tvgId?: string) => {
    if (!tvgId) return null;
    const now = Date.now();
    return epgPrograms.find(
      (p) => p.channelTvgId === tvgId && p.startEpochMs <= now && p.endEpochMs > now
    );
  };

  const isEnabled = (id: PlayerSettings['homeSections'][number]['id']) =>
    settings.homeSections.find((s) => s.id === id)?.enabled ?? true;

  return (
    <div className="space-y-9">
      {/* Cinematic Hero Feature */}
      {featured && (
        <section className="relative rounded-2xl overflow-hidden min-h-[340px] md:min-h-[390px] flex items-end bg-[#090a0e] border border-slate-200 dark:border-white/10">
          <MediaArtwork
            src={featured.backdropUrl || featured.tvgLogo}
            alt={featured.name}
            kind={featured.kind}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />
          <div className="relative z-10 p-6 md:p-9 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-white/75 mb-2">
              <span>Featured {featured.kind === 'movie' ? 'Film' : 'Channel'}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.groupTitle}</span>
              {featured.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{featured.year}</span>
                </>
              )}
              {featured.qualityLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{featured.qualityLabel}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-white [text-wrap:balance]">
              {featured.name}
            </h1>
            {featured.synopsis && (
              <p className="text-sm md:text-[15px] text-white/78 leading-relaxed mt-3 max-w-xl line-clamp-3">
                {featured.synopsis}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                onClick={() => onPlay(featured)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity tv-focusable cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Watch Now
              </button>
              <button
                onClick={() => onNavigate('android-project')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm transition-colors tv-focusable cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                Android Kotlin Project
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Continue Watching */}
      {isEnabled('continue') && continueItems.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Continue Watching</h2>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-slate-500 dark:text-white/55 hover:text-[var(--accent)] flex items-center gap-1 cursor-pointer"
            >
              View history <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {continueItems.map(({ item, prog }) => {
              const pct = Math.min(100, Math.round((prog.positionSec / Math.max(1, prog.durationSec)) * 100));
              return (
                <button
                  key={item.id}
                  onClick={() =>
                    item.kind === 'series'
                      ? onOpenSeries(item as SeriesShow)
                      : onPlay(item, prog.positionSec)
                  }
                  className="group text-left rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors tv-focusable cursor-pointer"
                >
                  <div className="relative aspect-video bg-black overflow-hidden">
                    <MediaArtwork
                      src={item.backdropUrl || item.tvgLogo}
                      alt={item.name}
                      kind={item.kind}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-[var(--accent)]"
                      />
                    </div>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.name}</div>
                      <div className="text-xs text-slate-500 dark:text-white/50 font-mono-tabular mt-0.5">
                        {formatDuration(prog.positionSec)} / {formatDuration(prog.durationSec)} · {pct}%
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-slate-400 group-hover:text-[var(--accent)] shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Live Now */}
      {isEnabled('live') && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Live Now</h2>
            <button
              onClick={() => onNavigate('live-tv')}
              className="text-xs text-slate-500 dark:text-white/55 hover:text-[var(--accent)] flex items-center gap-1 cursor-pointer"
            >
              All channels <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveChannels.slice(0, 4).map((ch) => {
              const nowProg = nowProgramFor(ch.tvgId);
              const fav = profile.favorites.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className="group rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors"
                >
                  <button
                    onClick={() => onPlay(ch)}
                    className="w-full text-left tv-focusable cursor-pointer"
                  >
                    <div className="relative aspect-video bg-black overflow-hidden">
                      <MediaArtwork
                        src={ch.backdropUrl || ch.tvgLogo}
                        alt={ch.name}
                        kind="live"
                        className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2.5 text-[11px] font-mono-tabular text-white/90">
                        Ch {ch.channelNumber ?? '—'} · {ch.container || 'HLS'}
                      </div>
                    </div>
                  </button>
                  <div className="p-3.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        onClick={() => onPlay(ch)}
                        className="text-sm font-semibold truncate block hover:text-[var(--accent)] cursor-pointer text-left"
                      >
                        {ch.name}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-white/50 truncate mt-0.5">
                        {nowProg ? nowProg.title : ch.groupTitle}
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleFavorite(ch.id)}
                      className={`p-1 rounded cursor-pointer ${
                        fav ? 'text-[var(--accent)]' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Movies & Series Row */}
      {(isEnabled('movies') || isEnabled('series')) && (
        <section className="grid lg:grid-cols-2 gap-8">
          {isEnabled('movies') && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Movies</h2>
                <button
                  onClick={() => onNavigate('movies')}
                  className="text-xs text-slate-500 dark:text-white/55 hover:text-[var(--accent)] flex items-center gap-1 cursor-pointer"
                >
                  Browse VOD <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {movies.slice(0, 2).map((mov) => (
                  <button
                    key={mov.id}
                    onClick={() => onPlay(mov)}
                    className="group text-left rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/[0.08] tv-focusable cursor-pointer"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-black">
                      <MediaArtwork
                        src={mov.tvgLogo || mov.backdropUrl}
                        alt={mov.name}
                        kind="movie"
                        className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="p-3">
                      <div className="text-sm font-semibold truncate">{mov.name}</div>
                      <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5 tabular-nums">
                        {mov.groupTitle} · {mov.year}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isEnabled('series') && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Series</h2>
                <button
                  onClick={() => onNavigate('series')}
                  className="text-xs text-slate-500 dark:text-white/55 hover:text-[var(--accent)] flex items-center gap-1 cursor-pointer"
                >
                  All series <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {series.slice(0, 2).map((show) => (
                  <button
                    key={show.id}
                    onClick={() => onOpenSeries(show)}
                    className="group text-left rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/[0.08] tv-focusable cursor-pointer"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-black">
                      <MediaArtwork
                        src={show.tvgLogo || show.backdropUrl}
                        alt={show.name}
                        kind="series"
                        className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="p-3">
                      <div className="text-sm font-semibold truncate">{show.name}</div>
                      <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5 tabular-nums">
                        {show.seasons} seasons · {show.episodes.length} episodes
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Favorites Preview */}
      {isEnabled('favorites') && favoriteItems.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Favorites ({profile.name})</h2>
            <button
              onClick={() => onNavigate('favorites')}
              className="text-xs text-slate-500 dark:text-white/55 hover:text-[var(--accent)] flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {favoriteItems.map((it) => (
              <button
                key={it.id}
                onClick={() =>
                  it.kind === 'series' ? onOpenSeries(it as SeriesShow) : onPlay(it)
                }
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 hover:border-[var(--accent)] transition-colors tv-focusable cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[var(--accent)]" fill="currentColor" />
                {it.name}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

interface LiveTvViewProps {
  channels: MediaItem[];
  epgPrograms: EpgProgram[];
  favorites: string[];
  lockedGroups: string[];
  parentalEnabled: boolean;
  detectDuplicates: boolean;
  onPlay: (ch: MediaItem) => void;
  onToggleFavorite: (id: string) => void;
}

export function LiveTvView({
  channels,
  epgPrograms,
  favorites,
  lockedGroups,
  parentalEnabled,
  detectDuplicates,
  onPlay,
  onToggleFavorite,
}: LiveTvViewProps) {
  const [group, setGroup] = useState('All');
  const [sortBy, setSortBy] = useState<'number' | 'name'>('number');
  const [filterText, setFilterText] = useState('');

  const groups = useMemo(
    () => ['All', ...Array.from(new Set(channels.map((c) => c.groupTitle)))],
    [channels]
  );

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return channels
      .filter((c) => {
        if (group !== 'All' && c.groupTitle !== group) return false;
        if (q && !`${c.name} ${c.groupTitle}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) =>
        sortBy === 'name'
          ? a.name.localeCompare(b.name)
          : (a.channelNumber ?? 999) - (b.channelNumber ?? 999)
      );
  }, [channels, group, filterText, sortBy]);

  const nowProgram = (tvgId?: string) => {
    const now = Date.now();
    return epgPrograms.find(
      (p) => p.channelTvgId === tvgId && p.startEpochMs <= now && p.endEpochMs > now
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Live TV</h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1 tabular-nums">
            {filtered.length} channels available. Use [ and ] keys inside the player for instant zapping.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter channels…"
            className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[var(--accent)] w-44"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'number' | 'name')}
            className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10"
          >
            <option value="number" className="bg-white dark:bg-[#111319]">Sort: Channel #</option>
            <option value="name" className="bg-white dark:bg-[#111319]">Sort: A–Z</option>
          </select>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto stream-scroll pb-1">
        {groups.map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              group === g
                ? 'bg-[var(--accent)] text-white'
                : 'bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
        {filtered.map((ch, idx) => {
          const prog = nowProgram(ch.tvgId);
          const locked =
            parentalEnabled && (ch.isAdultOrLocked || lockedGroups.includes(ch.groupTitle));
          const isFav = favorites.includes(ch.id);

          return (
            <div
              key={ch.id}
              className={`px-4 py-3 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors ${
                idx > 0 ? 'border-t border-slate-100 dark:border-white/[0.06]' : ''
              }`}
            >
              <span className="font-mono-tabular text-xs text-slate-400 dark:text-white/40 w-8 shrink-0">
                {ch.channelNumber ?? '—'}
              </span>
              <button
                onClick={() => onPlay(ch)}
                className="w-20 aspect-video rounded-md overflow-hidden shrink-0 bg-black tv-focusable cursor-pointer"
              >
                <MediaArtwork
                  src={ch.backdropUrl || ch.tvgLogo}
                  alt={ch.name}
                  kind="live"
                  className="w-full h-full"
                />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  onClick={() => onPlay(ch)}
                  className="text-sm font-semibold hover:text-[var(--accent)] flex items-center gap-1.5 text-left truncate cursor-pointer"
                >
                  {ch.name}
                  {locked && <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                </button>
                <div className="text-xs text-slate-500 dark:text-white/50 truncate mt-0.5">
                  {ch.groupTitle} · {ch.container || 'HLS'} · {ch.qualityLabel || 'HD'}
                  {prog ? ` · Now: ${prog.title}` : ''}
                  {ch.isCatchUpSupported ? ` · ${ch.catchUpDays}d catch-up` : ''}
                  {detectDuplicates && ch.duplicateOfId ? ' · Duplicate URL detected' : ''}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => onToggleFavorite(ch.id)}
                  className={`p-2 rounded-lg cursor-pointer ${
                    isFav ? 'text-[var(--accent)]' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={() => onPlay(ch)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent)] text-white hover:opacity-90 tv-focusable cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MoviesView({
  movies,
  favorites,
  progress,
  onPlay,
  onToggleFavorite,
}: {
  movies: MediaItem[];
  favorites: string[];
  progress: UserProfile['progress'];
  onPlay: (mov: MediaItem, startSec?: number) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const [group, setGroup] = useState('All');
  const groups = ['All', ...Array.from(new Set(movies.map((m) => m.groupTitle)))];
  const filtered = movies.filter((m) => group === 'All' || m.groupTitle === group);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Movies & VOD</h1>
        <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
          Open-source and user-supplied video on demand with automatic resume progress.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {groups.map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              group === g
                ? 'bg-[var(--accent)] text-white'
                : 'bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/70'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((mov) => {
          const p = progress[mov.id];
          const pct = p ? Math.min(100, Math.round((p.positionSec / Math.max(1, p.durationSec)) * 100)) : 0;
          const isFav = favorites.includes(mov.id);
          return (
            <div
              key={mov.id}
              className="group rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/[0.08] flex flex-col"
            >
              <button
                onClick={() => onPlay(mov, p?.positionSec || 0)}
                className="relative aspect-[3/4] bg-black overflow-hidden tv-focusable cursor-pointer"
              >
                <MediaArtwork
                  src={mov.tvgLogo || mov.backdropUrl}
                  alt={mov.name}
                  kind="movie"
                  className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                />
                {pct > 0 && (
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                    <div style={{ width: `${pct}%` }} className="h-full bg-[var(--accent)]" />
                  </div>
                )}
              </button>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onPlay(mov, p?.positionSec || 0)}
                      className="text-sm font-semibold text-left hover:text-[var(--accent)] cursor-pointer"
                    >
                      {mov.name}
                    </button>
                    <button
                      onClick={() => onToggleFavorite(mov.id)}
                      className={`p-0.5 cursor-pointer ${
                        isFav ? 'text-[var(--accent)]' : 'text-slate-400'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5 tabular-nums">
                    {mov.groupTitle} · {mov.year || 'VOD'} ·{' '}
                    {mov.durationSec ? formatDuration(mov.durationSec) : 'HD'}
                  </div>
                </div>
                {mov.synopsis && (
                  <p className="text-xs text-slate-600 dark:text-white/60 line-clamp-2">
                    {mov.synopsis}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SeriesView({
  series,
  selectedShow,
  onSelectShow,
  onPlayEpisode,
}: {
  series: SeriesShow[];
  selectedShow: SeriesShow | null;
  onSelectShow: (s: SeriesShow | null) => void;
  onPlayEpisode: (show: SeriesShow, episode: SeriesEpisode) => void;
}) {
  const [season, setSeason] = useState<number>(1);
  const active = selectedShow || series[0] || null;
  const seasons = active
    ? Array.from(new Set(active.episodes.map((e) => e.seasonNumber))).sort((a, b) => a - b)
    : [];
  const activeSeason = seasons.includes(season) ? season : seasons[0] || 1;
  const episodes = active
    ? active.episodes.filter((e) => e.seasonNumber === activeSeason)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Series</h1>
        <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
          Multi-season episode browser with direct playback and progress tracking.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-3">
          {series.map((s) => {
            const isSel = active?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  onSelectShow(s);
                  setSeason(1);
                }}
                className={`w-full p-3 rounded-xl border flex items-center gap-3.5 text-left transition-colors tv-focusable cursor-pointer ${
                  isSel
                    ? 'bg-white dark:bg-[#14161e] border-[var(--accent)]'
                    : 'bg-white dark:bg-[#0d0e12] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <div className="w-14 aspect-[3/4] rounded-md overflow-hidden shrink-0 bg-black">
                  <MediaArtwork src={s.tvgLogo} alt={s.name} kind="series" className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-semibold text-sm truncate">{s.name}</div>
                  <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5 tabular-nums">
                    {s.seasons} seasons · {s.episodes.length} episodes
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {active && (
          <div className="lg:col-span-8 space-y-4">
            <div className="relative rounded-xl overflow-hidden min-h-[200px] flex items-end bg-black border border-slate-200 dark:border-white/10">
              <MediaArtwork
                src={active.backdropUrl || active.tvgLogo}
                alt={active.name}
                kind="series"
                className="absolute inset-0 w-full h-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              <div className="relative z-10 p-6 text-white">
                <div className="text-xs text-white/75 mb-1">
                  {active.groupTitle} · {active.year} · {active.qualityLabel}
                </div>
                <h2 className="font-display text-2xl font-semibold">{active.name}</h2>
                <p className="text-sm text-white/80 mt-2 max-w-xl">{active.synopsis}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {seasons.map((sn) => (
                <button
                  key={sn}
                  onClick={() => setSeason(sn)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    activeSeason === sn
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10'
                  }`}
                >
                  Season {sn}
                </button>
              ))}
            </div>

            <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
              {episodes.map((ep, idx) => (
                <div
                  key={ep.id}
                  className={`p-4 flex items-center gap-4 ${
                    idx > 0 ? 'border-t border-slate-100 dark:border-white/[0.06]' : ''
                  }`}
                >
                  <button
                    onClick={() => onPlayEpisode(active, ep)}
                    className="w-28 aspect-video rounded-md overflow-hidden shrink-0 bg-black tv-focusable cursor-pointer"
                  >
                    <MediaArtwork
                      src={ep.thumbnailUrl || active.backdropUrl}
                      alt={ep.title}
                      kind="series"
                      className="w-full h-full"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">
                      <span className="font-mono-tabular text-xs text-slate-400 mr-2">
                        E{ep.episodeNumber}
                      </span>
                      {ep.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-white/55 mt-1 line-clamp-2">
                      {ep.synopsis}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline text-xs font-mono-tabular text-slate-400">
                      {formatDuration(ep.durationSec)}
                    </span>
                    <button
                      onClick={() => onPlayEpisode(active, ep)}
                      className="p-2 rounded-lg bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SearchView({
  allItems,
  epgPrograms,
  onPlay,
  onOpenSeries,
}: {
  allItems: MediaItem[];
  epgPrograms: EpgProgram[];
  onPlay: (item: MediaItem) => void;
  onOpenSeries: (show: SeriesShow) => void;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchedItems = useMemo(() => {
    if (!q) return allItems.slice(0, 8);
    return allItems.filter((i) =>
      `${i.name} ${i.groupTitle} ${i.synopsis || ''}`.toLowerCase().includes(q)
    );
  }, [allItems, q]);

  const matchedPrograms = useMemo(() => {
    if (!q) return [];
    return epgPrograms
      .filter((p) => `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [epgPrograms, q]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Search</h1>
        <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
          Find live channels, movies, series, and upcoming TV guide programs.
        </p>
      </div>

      <div className="relative">
        <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search channels, movies, genres, or programs…"
          className="w-full pl-10 pr-4 py-3 text-sm rounded-xl bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-xs font-medium text-slate-500 dark:text-white/50">
          {q ? `${matchedItems.length} catalog matches` : 'Suggested'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {matchedItems.map((it) => (
            <button
              key={it.id}
              onClick={() => (it.kind === 'series' ? onOpenSeries(it as SeriesShow) : onPlay(it))}
              className="p-3 rounded-xl bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 hover:border-[var(--accent)] flex items-center gap-3 text-left tv-focusable cursor-pointer"
            >
              <div className="w-20 aspect-video rounded-md overflow-hidden shrink-0 bg-black">
                <MediaArtwork
                  src={it.backdropUrl || it.tvgLogo}
                  alt={it.name}
                  kind={it.kind}
                  className="w-full h-full"
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{it.name}</div>
                <div className="text-xs text-slate-500 dark:text-white/50 truncate">
                  {it.kind} · {it.groupTitle}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {matchedPrograms.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-medium text-slate-500 dark:text-white/50">
            TV Guide Programs ({matchedPrograms.length})
          </h2>
          <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
            {matchedPrograms.map((p, idx) => {
              const ch = allItems.find((i) => i.tvgId === p.channelTvgId);
              return (
                <div
                  key={p.id}
                  className={`px-4 py-3 flex items-center justify-between gap-4 ${
                    idx > 0 ? 'border-t border-slate-100 dark:border-white/[0.06]' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.title}</div>
                    <div className="text-xs text-slate-500 dark:text-white/50 truncate">
                      {ch?.name || p.channelTvgId} · {p.category} · {p.description}
                    </div>
                  </div>
                  {ch && (
                    <button
                      onClick={() => onPlay(ch)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent)] text-white shrink-0 cursor-pointer"
                    >
                      Watch
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function CollectionListView({
  title,
  subtitle,
  items,
  emptyMessage,
  onPlay,
  onOpenSeries,
  onRemove,
  onClearAll,
}: {
  title: string;
  subtitle: string;
  items: MediaItem[];
  emptyMessage: string;
  onPlay: (item: MediaItem) => void;
  onOpenSeries: (show: SeriesShow) => void;
  onRemove?: (id: string) => void;
  onClearAll?: () => void;
}) {
  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1">{subtitle}</p>
        </div>
        {onClearAll && items.length > 0 && (
          <button
            onClick={onClearAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-sm text-slate-500 dark:text-white/55">
          {emptyMessage}
        </div>
      ) : (
        <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
          {items.map((it, idx) => (
            <div
              key={it.id}
              className={`px-4 py-3 flex items-center gap-4 ${
                idx > 0 ? 'border-t border-slate-100 dark:border-white/[0.06]' : ''
              }`}
            >
              <button
                onClick={() => (it.kind === 'series' ? onOpenSeries(it as SeriesShow) : onPlay(it))}
                className="w-20 aspect-video rounded-md overflow-hidden shrink-0 bg-black cursor-pointer"
              >
                <MediaArtwork
                  src={it.backdropUrl || it.tvgLogo}
                  alt={it.name}
                  kind={it.kind}
                  className="w-full h-full"
                />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  onClick={() => (it.kind === 'series' ? onOpenSeries(it as SeriesShow) : onPlay(it))}
                  className="text-sm font-semibold hover:text-[var(--accent)] truncate block cursor-pointer text-left"
                >
                  {it.name}
                </button>
                <div className="text-xs text-slate-500 dark:text-white/50 truncate">
                  {it.kind} · {it.groupTitle}
                </div>
              </div>
              {onRemove && (
                <button
                  onClick={() => onRemove(it.id)}
                  className="p-2 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => (it.kind === 'series' ? onOpenSeries(it as SeriesShow) : onPlay(it))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent)] text-white cursor-pointer"
              >
                Play
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OnboardingView({
  onStartDemo,
  onAddProvider,
  onOpenProject,
}: {
  onStartDemo: () => void;
  onAddProvider: () => void;
  onOpenProject: () => void;
}) {
  return (
    <div className="max-w-4xl py-8 space-y-8">
      <div className="space-y-3">
        <div className="text-xs text-[var(--accent)] font-medium">SenaNova for Android</div>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight [text-wrap:balance]">
          A faster, cleaner IPTV player built for touch and ten-foot TV.
        </h1>
        <p className="text-base text-slate-600 dark:text-white/65 max-w-2xl leading-relaxed">
          Play your own authorized M3U playlists, Xtream Codes accounts, and XMLTV guides across Android phones, tablets, Android TV, Google TV, and Fire TV—with zero bundled pirated streams.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onStartDemo}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
        >
          Open Demo Library
        </button>
        <button
          onClick={onAddProvider}
          className="px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
        >
          Add Playlist / Provider
        </button>
        <button
          onClick={onOpenProject}
          className="px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
        >
          Browse Kotlin Source
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        {[
          { Icon: Tv, title: 'Live TV & Zapping', desc: 'Instant channel switching, D-pad remote support, duplicate detection, and multi-screen 2x/4x viewing.' },
          { Icon: CalendarClock, title: 'Smart XMLTV Guide', desc: 'Timeline grid with timezone adjustment, reminders, program search, and catch-up replay.' },
          { Icon: Film, title: 'VOD & Series', desc: 'Organized movies, multi-season episodes, aspect ratio controls, and resume progress.' },
          { Icon: Clapperboard, title: 'Media3 ExoPlayer', desc: 'HLS, DASH, MP4, and MPEG-TS playback with adaptive bitrate, diagnostics, and recovery retries.' },
          { Icon: ShieldCheck, title: 'Security First', desc: 'Android Keystore credential encryption, redacted logs, parental PIN lock, and HTTPS defaults.' },
          { Icon: Code2, title: '14-Module Kotlin Code', desc: 'Download a ready-to-open Android Studio project with Hilt, Room, Compose, and unit tests.' },
        ].map(({ Icon, title, desc }) => (
          <div
            key={title}
            className="p-5 rounded-xl bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 space-y-2"
          >
            <Icon className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.7} />
            <h3 className="font-display font-semibold text-sm">{title}</h3>
            <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
