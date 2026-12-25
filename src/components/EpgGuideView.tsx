import { useMemo, useRef, useState } from 'react';
import {
  Clock,
  Search,
  Star,
  Bell,
  BellOff,
  Play,
  History,
  Upload,
  X,
  Globe2,
} from 'lucide-react';
import type { EpgProgram, MediaItem } from '../types/streamnova';
import { parseXmltvEpg } from '../utils/parsers';

interface EpgGuideViewProps {
  channels: MediaItem[];
  programs: EpgProgram[];
  favorites: string[];
  reminders: string[];
  timezoneOffsetHours: number;
  onChangeTimezone: (offset: number) => void;
  onToggleReminder: (programId: string) => void;
  onPlayChannel: (channel: MediaItem) => void;
  onPlayCatchUp: (channel: MediaItem, program: EpgProgram) => void;
  onImportXmltv: (newPrograms: EpgProgram[]) => void;
}

const PX_PER_MIN = 3.2;

function formatClock(epochMs: number, offsetHours: number): string {
  const shifted = new Date(epochMs + offsetHours * 3600_000);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function EpgGuideView({
  channels,
  programs,
  favorites,
  reminders,
  timezoneOffsetHours,
  onChangeTimezone,
  onToggleReminder,
  onPlayChannel,
  onPlayCatchUp,
  onImportXmltv,
}: EpgGuideViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<{
    program: EpgProgram;
    channel: MediaItem;
  } | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const nowMs = Date.now();
  const timelineStartMs = useMemo(() => {
    const d = new Date(nowMs);
    d.setMinutes(0, 0, 0);
    return d.getTime() - 2 * 3600_000;
  }, [nowMs]);

  const totalHours = 10;
  const totalWidthPx = totalHours * 60 * PX_PER_MIN;
  const nowCursorPx = Math.max(0, ((nowMs - timelineStartMs) / 60_000) * PX_PER_MIN);

  const filteredChannels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((ch) => {
      if (favOnly && !favorites.includes(ch.id)) return false;
      if (!q) return true;
      if (ch.name.toLowerCase().includes(q) || ch.groupTitle.toLowerCase().includes(q)) return true;
      return programs.some(
        (p) =>
          p.channelTvgId === ch.tvgId &&
          (p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
      );
    });
  }, [channels, favorites, favOnly, query, programs]);

  const jumpToNow = () => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      left: Math.max(0, nowCursorPx - 180),
      behavior: 'smooth',
    });
  };

  const handleXmlUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { programs: parsed, error } = parseXmltvEpg(text);
    if (error) {
      setImportFeedback(error);
    } else {
      onImportXmltv(parsed);
      setImportFeedback(`Imported ${parsed.length} XMLTV schedule entries.`);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">TV Guide</h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
            Timeline schedule with timezone adjustment, reminders, and catch-up replay.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs…"
              className="pl-8 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[var(--accent)] w-44"
            />
          </div>

          <button
            onClick={() => setFavOnly((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              favOnly
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-white dark:bg-[#111319] border-slate-200 dark:border-white/10 text-slate-700 dark:text-white/80'
            }`}
          >
            <Star className="w-3.5 h-3.5" fill={favOnly ? 'currentColor' : 'none'} />
            Favorites
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 text-xs">
            <Globe2 className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="EPG timezone offset"
              value={timezoneOffsetHours}
              onChange={(e) => onChangeTimezone(Number(e.target.value))}
              className="bg-transparent font-mono-tabular focus:outline-none"
            >
              {Array.from({ length: 27 }, (_, i) => i - 12).map((h) => (
                <option key={h} value={h} className="bg-white dark:bg-[#111319]">
                  UTC{h >= 0 ? `+${h}` : h}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={jumpToNow}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[var(--accent)] text-white hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            Jump to Now
          </button>

          <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111319] hover:bg-slate-50 dark:hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            XMLTV
            <input type="file" accept=".xml,.xmltv" onChange={handleXmlUpload} className="hidden" />
          </label>
        </div>
      </div>

      {importFeedback && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
          <span>{importFeedback}</span>
          <button onClick={() => setImportFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Timeline Grid */}
      <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
        <div className="flex">
          {/* Frozen Left Channel Column */}
          <div className="w-44 sm:w-52 shrink-0 border-r border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090a0e]">
            <div className="h-10 px-3 flex items-center text-xs font-medium text-slate-500 dark:text-white/50 border-b border-slate-200 dark:border-white/10">
              Channel
            </div>
            {filteredChannels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => onPlayChannel(ch)}
                className="w-full h-[68px] px-3 flex items-center gap-2.5 text-left border-b border-slate-100 dark:border-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors tv-focusable cursor-pointer"
              >
                <span className="font-mono-tabular text-xs text-slate-400 dark:text-white/40 w-7 shrink-0">
                  {ch.channelNumber ?? '—'}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{ch.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-white/45 truncate">
                    {ch.groupTitle}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Scrollable Timeline Slots */}
          <div ref={scrollRef} className="flex-1 overflow-x-auto stream-scroll relative">
            <div style={{ width: `${totalWidthPx}px` }} className="relative">
              {/* Time Header Ruler */}
              <div className="h-10 flex border-b border-slate-200 dark:border-white/10 relative">
                {Array.from({ length: totalHours * 2 }, (_, idx) => {
                  const slotTime = timelineStartMs + idx * 30 * 60_000;
                  return (
                    <div
                      key={idx}
                      style={{ width: `${30 * PX_PER_MIN}px` }}
                      className="shrink-0 px-2 flex items-center text-xs font-mono-tabular text-slate-500 dark:text-white/50 border-r border-slate-100 dark:border-white/[0.06]"
                    >
                      {formatClock(slotTime, timezoneOffsetHours)}
                    </div>
                  );
                })}
              </div>

              {/* Current Time Cursor */}
              <div
                style={{ left: `${nowCursorPx}px` }}
                className="absolute top-0 bottom-0 w-px bg-[var(--accent)] z-10 pointer-events-none"
              />

              {/* Program Rows */}
              {filteredChannels.map((ch) => {
                const chPrograms = programs
                  .filter((p) => p.channelTvgId === ch.tvgId)
                  .sort((a, b) => a.startEpochMs - b.startEpochMs);

                return (
                  <div
                    key={ch.id}
                    className="h-[68px] relative border-b border-slate-100 dark:border-white/[0.06]"
                  >
                    {chPrograms.length === 0 ? (
                      <div className="h-full flex items-center px-4 text-xs text-slate-400 dark:text-white/35">
                        No guide data supplied for this channel
                      </div>
                    ) : (
                      chPrograms.map((prog) => {
                        const leftMin = (prog.startEpochMs - timelineStartMs) / 60_000;
                        const durMin = (prog.endEpochMs - prog.startEpochMs) / 60_000;
                        const leftPx = Math.max(0, leftMin * PX_PER_MIN);
                        const endPx = Math.min(totalWidthPx, (leftMin + durMin) * PX_PER_MIN);
                        const widthPx = endPx - leftPx;
                        if (widthPx <= 24) return null;

                        const isLive = prog.startEpochMs <= nowMs && prog.endEpochMs > nowMs;
                        const isReminded = reminders.includes(prog.id);

                        return (
                          <button
                            key={prog.id}
                            onClick={() => setSelectedProgram({ program: prog, channel: ch })}
                            style={{ left: `${leftPx + 1}px`, width: `${widthPx - 2}px` }}
                            className={`absolute top-1.5 bottom-1.5 rounded-lg px-2.5 py-1.5 text-left overflow-hidden border transition-colors tv-focusable cursor-pointer ${
                              isLive
                                ? 'bg-[var(--accent-soft)] border-[var(--accent)]/60 text-slate-900 dark:text-white'
                                : 'bg-slate-50 dark:bg-[#14161d] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold truncate">{prog.title}</span>
                              {isReminded && (
                                <Bell className="w-3 h-3 text-[var(--accent)] shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-white/50 truncate mt-0.5">
                              {formatClock(prog.startEpochMs, timezoneOffsetHours)}–
                              {formatClock(prog.endEpochMs, timezoneOffsetHours)}
                              {isLive ? ' · On air' : prog.hasCatchUp ? ' · Catch-up' : ''}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Program Details Sheet */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProgram(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 rounded-xl p-6"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-white/50 mb-1">
                  {selectedProgram.channel.name} · {selectedProgram.program.category}
                </div>
                <h3 className="font-display font-semibold text-lg">
                  {selectedProgram.program.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProgram(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs font-mono-tabular text-slate-500 dark:text-white/55 mb-3">
              {formatClock(selectedProgram.program.startEpochMs, timezoneOffsetHours)} –{' '}
              {formatClock(selectedProgram.program.endEpochMs, timezoneOffsetHours)} (UTC
              {timezoneOffsetHours >= 0 ? `+${timezoneOffsetHours}` : timezoneOffsetHours})
            </div>

            <p className="text-sm text-slate-700 dark:text-white/75 leading-relaxed mb-5">
              {selectedProgram.program.description}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {selectedProgram.program.hasCatchUp ? (
                <button
                  onClick={() => {
                    onPlayCatchUp(selectedProgram.channel, selectedProgram.program);
                    setSelectedProgram(null);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
                >
                  <History className="w-4 h-4" />
                  Play Catch-Up
                </button>
              ) : (
                <button
                  onClick={() => {
                    onPlayChannel(selectedProgram.channel);
                    setSelectedProgram(null);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Watch Channel
                </button>
              )}

              <button
                onClick={() => onToggleReminder(selectedProgram.program.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                {reminders.includes(selectedProgram.program.id) ? (
                  <>
                    <BellOff className="w-4 h-4" /> Remove Reminder
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" /> Set Reminder
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
