import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  X,
  SkipBack,
  SkipForward,
  PictureInPicture2,
  Subtitles,
  Gauge,
  Activity,
  RotateCcw,
  Heart,
  Moon,
  History,
  Tv,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AspectRatioMode,
  MediaItem,
  PlayerSettings,
} from '../types/streamnova';
import { formatDuration, redactCredentials } from '../utils/parsers';

interface StreamPlayerModalProps {
  item: MediaItem;
  episodeTitle?: string;
  initialPositionSec?: number;
  allLiveChannels: MediaItem[];
  lastChannelId?: string;
  isFavorite: boolean;
  settings: PlayerSettings;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onSwitchChannel: (item: MediaItem) => void;
  onProgress: (itemId: string, positionSec: number, durationSec: number) => void;
  onUpdateSettings: (patch: Partial<PlayerSettings>) => void;
  onBytesConsumed: (delta: number) => void;
}

interface DiagnosticsState {
  resolution: string;
  bufferedSec: number;
  droppedFrames: number;
  networkState: string;
  engine: string;
  retries: number;
  container: string;
  decoder: string;
  latencyMs: number;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const ASPECT_OPTIONS: Array<{ id: AspectRatioMode; label: string }> = [
  { id: 'fit', label: 'Fit' },
  { id: 'fill', label: 'Fill' },
  { id: '16:9', label: '16:9' },
  { id: '4:3', label: '4:3' },
];

export function StreamPlayerModal({
  item,
  episodeTitle,
  initialPositionSec = 0,
  allLiveChannels,
  lastChannelId,
  isFavorite,
  settings,
  onClose,
  onToggleFavorite,
  onSwitchChannel,
  onProgress,
  onUpdateSettings,
  onBytesConsumed,
}: StreamPlayerModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showTracksPanel, setShowTracksPanel] = useState(false);
  const [showChannelDrawer, setShowChannelDrawer] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>(settings.defaultAspectRatio);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [sleepRemainingMin, setSleepRemainingMin] = useState(settings.sleepTimerMinutes);

  const [audioTracks, setAudioTracks] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedAudio, setSelectedAudio] = useState<number>(-1);
  const [subtitleTracks, setSubtitleTracks] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedSubtitle, setSelectedSubtitle] = useState<number>(-1);
  const [qualityLevels, setQualityLevels] = useState<Array<{ id: number; label: string }>>([]);
  const [selectedQuality, setSelectedQuality] = useState<number>(-1);

  const [diagnostics, setDiagnostics] = useState<DiagnosticsState>({
    resolution: '—',
    bufferedSec: 0,
    droppedFrames: 0,
    networkState: 'Initializing',
    engine: 'HTML5',
    retries: 0,
    container: item.container || 'AUTO',
    decoder: settings.decoderMode,
    latencyMs: 0,
  });

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!showTracksPanel && !showChannelDrawer) {
        setShowControls(false);
      }
    }, 3600);
  }, [showTracksPanel, showChannelDrawer]);

  const loadStream = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const startMs = performance.now();
    setErrorMsg(null);
    setIsBuffering(true);
    setAudioTracks([]);
    setSubtitleTracks([]);
    setQualityLevels([]);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const url = item.streamUrl;
    const isHls = url.toLowerCase().includes('.m3u8');

    const finishReady = () => {
      const elapsed = Math.round(performance.now() - startMs);
      setDiagnostics((prev) => ({ ...prev, latencyMs: elapsed }));
      if (initialPositionSec > 5 && item.kind !== 'live') {
        try {
          video.currentTime = initialPositionSec;
        } catch {
          // ignore seek error before metadata
        }
      }
      video.play().catch(() => {
        setIsPlaying(false);
      });
    };

    if (isHls && Hls.isSupported()) {
      const bufferLen =
        settings.bufferProfile === 'low_latency'
          ? 12
          : settings.bufferProfile === 'high_stability'
            ? 45
            : 25;

      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: settings.bufferProfile === 'low_latency',
        maxBufferLength: bufferLen,
        maxMaxBufferLength: bufferLen * 2,
      });

      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
        setDiagnostics((prev) => ({
          ...prev,
          engine: 'HLS.js (MSE)',
          container: 'HLS',
        }));
        if (data.levels?.length) {
          setQualityLevels(
            data.levels.map((lvl, idx) => ({
              id: idx,
              label: lvl.height ? `${lvl.height}p · ${Math.round(lvl.bitrate / 1000)} kbps` : `Tier ${idx + 1}`,
            }))
          );
        }
        finishReady();
      });

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, (_e, data) => {
        setAudioTracks(
          data.audioTracks.map((t, idx) => ({
            id: idx,
            name: t.name || t.lang || `Audio ${idx + 1}`,
          }))
        );
        setSelectedAudio(hls.audioTrack);
      });

      hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (_e, data) => {
        setSubtitleTracks(
          data.subtitleTracks.map((t, idx) => ({
            id: idx,
            name: t.name || t.lang || `Subtitle ${idx + 1}`,
          }))
        );
        setSelectedSubtitle(hls.subtitleTrack);
      });

      hls.on(Hls.Events.FRAG_LOADED, (_e, data) => {
        const bytes = data.frag?.stats?.loaded || 0;
        if (bytes > 0) onBytesConsumed(bytes);
      });

      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setRetryCount((prev) => {
            const next = prev + 1;
            if (next <= 2) {
              if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                hls.startLoad();
              } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                hls.recoverMediaError();
              }
            } else {
              const isHttp = /^http:\/\//i.test(url);
              setErrorMsg(
                isHttp
                  ? 'Playback blocked: cleartext HTTP stream cannot load inside HTTPS context. Android app supports optional cleartext override.'
                  : `Stream recovery reached retry limit (${data.details}). Verify provider availability or CORS headers.`
              );
              setIsBuffering(false);
            }
            return next;
          });
        }
      });
    } else {
      video.src = url;
      setDiagnostics((prev) => ({
        ...prev,
        engine: isHls ? 'Native HLS' : 'HTML5 Video',
        container: item.container || 'MP4',
      }));
      video.addEventListener('loadedmetadata', finishReady, { once: true });
    }
  }, [item, initialPositionSec, settings.bufferProfile, onBytesConsumed]);

  useEffect(() => {
    setRetryCount(0);
    loadStream();
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [item.id, item.streamUrl, loadStream]);

  // Diagnostics & progress ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      const video = videoRef.current;
      if (!video) return;

      const buffered = video.buffered;
      let bufAhead = 0;
      if (buffered.length > 0) {
        bufAhead = Math.max(0, buffered.end(buffered.length - 1) - video.currentTime);
      }
      const q =
        typeof video.getVideoPlaybackQuality === 'function'
          ? video.getVideoPlaybackQuality()
          : null;

      setDiagnostics((prev) => ({
        ...prev,
        resolution: video.videoWidth ? `${video.videoWidth}×${video.videoHeight}` : '—',
        bufferedSec: Number(bufAhead.toFixed(1)),
        droppedFrames: q ? q.droppedVideoFrames : 0,
        networkState:
          video.networkState === 2
            ? 'Loading'
            : video.networkState === 1
              ? 'Idle / Ready'
              : video.networkState === 3
                ? 'Source Error'
                : 'Empty',
        retries: retryCount,
        decoder: settings.decoderMode,
      }));

      if (item.kind !== 'live' && video.currentTime > 3 && video.duration > 0) {
        onProgress(item.id, Math.floor(video.currentTime), Math.floor(video.duration));
      }
      if (!video.paused && item.container !== 'HLS') {
        onBytesConsumed(260_000);
      }
    }, 1500);

    return () => window.clearInterval(id);
  }, [item, retryCount, settings.decoderMode, onProgress, onBytesConsumed]);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepRemainingMin || sleepRemainingMin <= 0) return;
    const t = window.setInterval(() => {
      setSleepRemainingMin((prev) => {
        if (prev <= 1) {
          videoRef.current?.pause();
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 60_000);
    return () => window.clearInterval(t);
  }, [sleepRemainingMin, onClose]);

  const zapRelative = useCallback(
    (delta: number) => {
      if (!allLiveChannels.length) return;
      const idx = allLiveChannels.findIndex((c) => c.id === item.id);
      const nextIdx = idx < 0 ? 0 : (idx + delta + allLiveChannels.length) % allLiveChannels.length;
      onSwitchChannel(allLiveChannels[nextIdx]);
    },
    [allLiveChannels, item.id, onSwitchChannel]
  );

  // Android TV & Desktop Keyboard Controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        const v = videoRef.current;
        if (v) {
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }
        resetHideTimer();
      } else if (e.key === 'ArrowRight') {
        if (videoRef.current && item.kind !== 'live') {
          videoRef.current.currentTime = Math.min(
            videoRef.current.duration || 999999,
            videoRef.current.currentTime + 10
          );
        }
        resetHideTimer();
      } else if (e.key === 'ArrowLeft') {
        if (videoRef.current && item.kind !== 'live') {
          videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
        }
        resetHideTimer();
      } else if (e.key === 'PageUp' || e.key === ']') {
        zapRelative(1);
      } else if (e.key === 'PageDown' || e.key === '[') {
        zapRelative(-1);
      } else if (e.key.toLowerCase() === 'l' && lastChannelId) {
        const last = allLiveChannels.find((c) => c.id === lastChannelId);
        if (last) onSwitchChannel(last);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, zapRelative, lastChannelId, allLiveChannels, onSwitchChannel, item.kind, resetHideTimer]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const togglePip = async () => {
    const v = videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await v.requestPictureInPicture();
      }
    } catch {
      // browser declined PiP
    }
  };

  const aspectClass =
    aspectRatio === 'fill'
      ? 'object-cover w-full h-full'
      : aspectRatio === '16:9'
        ? 'aspect-video w-full max-h-full object-fill'
        : aspectRatio === '4:3'
          ? 'aspect-[4/3] max-h-full mx-auto object-fill'
          : 'object-contain w-full h-full';

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHideTimer}
      onClick={resetHideTimer}
      className="fixed inset-0 z-50 bg-black flex flex-col justify-center overflow-hidden select-none"
      role="dialog"
      aria-label={`Playing ${item.name}`}
    >
      {/* Underlying Media3-equivalent Video Surface */}
      <video
        ref={videoRef}
        className={aspectClass}
        playsInline
        muted={isMuted}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onError={() => {
          setIsBuffering(false);
          setErrorMsg(
            `Unable to decode stream (${redactCredentials(item.streamUrl)}). Ensure the stream supports HTTPS and CORS in web preview, or test inside the native Android APK.`
          );
        }}
      />

      {/* Buffering Skeleton / Indicator */}
      {isBuffering && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-black/75 border border-white/10 text-white text-sm">
            <div className="w-4 h-4 rounded-full border-2 border-white/25 border-t-[var(--accent)] animate-spin" />
            <span>Buffering stream…</span>
          </div>
        </div>
      )}

      {/* Error Recovery Overlay */}
      {errorMsg && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-6">
          <div className="max-w-md w-full bg-[#111319] border border-white/10 rounded-xl p-6 text-white">
            <div className="flex items-center gap-2.5 text-amber-400 mb-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-display font-semibold text-base">Playback interrupted</h3>
            </div>
            <p className="text-sm text-white/75 leading-relaxed mb-5">{errorMsg}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setRetryCount(0);
                  loadStream();
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry stream
              </button>
              <button
                onClick={() => {
                  onUpdateSettings({ decoderMode: 'software_fallback' });
                  loadStream();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                Try software decode
              </button>
              <button
                onClick={onClose}
                className="ml-auto px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diagnostics HUD */}
      {showDiagnostics && (
        <div className="absolute top-16 left-5 z-20 bg-black/85 border border-white/10 rounded-lg p-3.5 text-xs text-white/90 font-mono-tabular min-w-[260px]">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/10">
            <span className="font-semibold text-white">Playback Diagnostics</span>
            <button onClick={() => setShowDiagnostics(false)} className="text-white/60 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span className="text-white/55">Engine</span>
            <span>{diagnostics.engine}</span>
            <span className="text-white/55">Container</span>
            <span>{diagnostics.container}</span>
            <span className="text-white/55">Resolution</span>
            <span>{diagnostics.resolution}</span>
            <span className="text-white/55">Buffer ahead</span>
            <span>{diagnostics.bufferedSec} s</span>
            <span className="text-white/55">Startup time</span>
            <span>{diagnostics.latencyMs} ms</span>
            <span className="text-white/55">Dropped frames</span>
            <span>{diagnostics.droppedFrames}</span>
            <span className="text-white/55">Decoder</span>
            <span>{diagnostics.decoder}</span>
            <span className="text-white/55">Retries</span>
            <span>{diagnostics.retries}</span>
          </div>
        </div>
      )}

      {/* Tracks & Quality Panel */}
      {showTracksPanel && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-5 bottom-24 z-30 w-72 bg-[#111319]/95 border border-white/15 rounded-xl p-4 text-white text-sm backdrop-blur-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold">Stream Controls</span>
            <button onClick={() => setShowTracksPanel(false)} className="text-white/60 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs text-white/55 mb-1.5">Quality</div>
              {qualityLevels.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => {
                      if (hlsRef.current) hlsRef.current.currentLevel = -1;
                      setSelectedQuality(-1);
                    }}
                    className={`px-2 py-1 text-xs rounded cursor-pointer ${
                      selectedQuality === -1 ? 'bg-[var(--accent)] text-white' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    Auto
                  </button>
                  {qualityLevels.map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => {
                        if (hlsRef.current) hlsRef.current.currentLevel = lvl.id;
                        setSelectedQuality(lvl.id);
                      }}
                      className={`px-2 py-1 text-xs rounded cursor-pointer ${
                        selectedQuality === lvl.id ? 'bg-[var(--accent)] text-white' : 'bg-white/10 text-white/80'
                      }`}
                    >
                      {lvl.label.split(' · ')[0]}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-white/60">Single bitrate source ({item.qualityLabel || 'HD'})</div>
              )}
            </div>

            <div>
              <div className="text-xs text-white/55 mb-1.5">Audio Track</div>
              {audioTracks.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {audioTracks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (hlsRef.current) hlsRef.current.audioTrack = t.id;
                        setSelectedAudio(t.id);
                      }}
                      className={`text-left px-2.5 py-1.5 text-xs rounded cursor-pointer ${
                        selectedAudio === t.id ? 'bg-[var(--accent)] text-white' : 'bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-white/60">Default stereo track</div>
              )}
            </div>

            <div>
              <div className="text-xs text-white/55 mb-1.5">Subtitles</div>
              {subtitleTracks.length > 0 ? (
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => {
                      if (hlsRef.current) hlsRef.current.subtitleTrack = -1;
                      setSelectedSubtitle(-1);
                    }}
                    className={`text-left px-2.5 py-1.5 text-xs rounded cursor-pointer ${
                      selectedSubtitle === -1 ? 'bg-[var(--accent)] text-white' : 'bg-white/5 text-white/80'
                    }`}
                  >
                    Off
                  </button>
                  {subtitleTracks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (hlsRef.current) hlsRef.current.subtitleTrack = t.id;
                        setSelectedSubtitle(t.id);
                      }}
                      className={`text-left px-2.5 py-1.5 text-xs rounded cursor-pointer ${
                        selectedSubtitle === t.id ? 'bg-[var(--accent)] text-white' : 'bg-white/5 text-white/80'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-white/60">No embedded captions in manifest</div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
              <div>
                <div className="text-xs text-white/55 mb-1">Speed</div>
                <select
                  value={playbackSpeed}
                  onChange={(e) => {
                    const s = Number(e.target.value);
                    setPlaybackSpeed(s);
                    if (videoRef.current) videoRef.current.playbackRate = s;
                  }}
                  className="w-full bg-white/10 border border-white/10 rounded px-2 py-1 text-xs text-white"
                >
                  {SPEEDS.map((s) => (
                    <option key={s} value={s} className="bg-[#111319]">
                      {s}x
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="text-xs text-white/55 mb-1">Aspect</div>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatioMode)}
                  className="w-full bg-white/10 border border-white/10 rounded px-2 py-1 text-xs text-white"
                >
                  {ASPECT_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id} className="bg-[#111319]">
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-1 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-white/70 flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" /> Sleep timer
              </span>
              <select
                value={sleepRemainingMin}
                onChange={(e) => setSleepRemainingMin(Number(e.target.value))}
                className="bg-white/10 border border-white/10 rounded px-2 py-1 text-xs text-white"
              >
                <option value={0} className="bg-[#111319]">Off</option>
                <option value={15} className="bg-[#111319]">15 min</option>
                <option value={30} className="bg-[#111319]">30 min</option>
                <option value={60} className="bg-[#111319]">60 min</option>
                <option value={90} className="bg-[#111319]">90 min</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Quick Channel Switcher Drawer */}
      {showChannelDrawer && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-0 bottom-0 z-30 w-80 bg-[#0b0c10]/95 border-l border-white/10 p-4 flex flex-col backdrop-blur-md"
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
            <span className="font-display font-semibold text-white text-sm">Switch Channel</span>
            <button onClick={() => setShowChannelDrawer(false)} className="text-white/60 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto stream-scroll space-y-1">
            {allLiveChannels.map((ch) => {
              const active = ch.id === item.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    onSwitchChannel(ch);
                    setShowChannelDrawer(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                    active ? 'bg-[var(--accent)] text-white' : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <span className="font-mono-tabular text-xs opacity-70 w-7 shrink-0">
                    {ch.channelNumber ?? '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{ch.name}</div>
                    <div className="text-xs opacity-70 truncate">
                      {ch.groupTitle} · {ch.container || 'HLS'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Overlay Header */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute top-0 left-0 right-0 z-20 px-6 py-4 bg-gradient-to-b from-black/85 via-black/45 to-transparent flex items-center justify-between transition-opacity duration-200 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-white/75 mb-0.5">
            <span>{item.kind === 'live' ? 'Live' : item.kind === 'series' ? 'Series' : 'Movie'}</span>
            <span aria-hidden="true">·</span>
            <span>{item.groupTitle}</span>
            {item.qualityLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{item.qualityLabel}</span>
              </>
            )}
            {sleepRemainingMin > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Sleep {sleepRemainingMin}m</span>
              </>
            )}
          </div>
          <h2 className="font-display font-semibold text-lg text-white truncate">
            {item.name}
            {episodeTitle ? ` — ${episodeTitle}` : ''}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onToggleFavorite(item.id)}
            title="Toggle favorite"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isFavorite ? 'text-[var(--accent)] bg-white/10' : 'text-white/80 hover:bg-white/10'
            }`}
          >
            <Heart className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => setShowDiagnostics((d) => !d)}
            title="Playback diagnostics"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              showDiagnostics ? 'text-[var(--accent)] bg-white/10' : 'text-white/80 hover:bg-white/10'
            }`}
          >
            <Activity className="w-5 h-5" />
          </button>
          {item.kind === 'live' && (
            <button
              onClick={() => setShowChannelDrawer((d) => !d)}
              title="Channel switcher"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Tv className="w-4 h-4" />
              Channels
            </button>
          )}
          <button
            onClick={onClose}
            title="Close player (Esc)"
            className="p-2 rounded-lg text-white/85 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom Transport Controls */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 left-0 right-0 z-20 px-6 pb-5 pt-10 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-200 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Timeline Scrub Bar for VOD / Series */}
        {item.kind !== 'live' && duration > 0 && (
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono-tabular text-xs text-white/80 w-12">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration}
              value={currentTime}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCurrentTime(v);
                if (videoRef.current) videoRef.current.currentTime = v;
              }}
              className="flex-1 accent-[var(--accent)] h-1.5 cursor-pointer"
            />
            <span className="font-mono-tabular text-xs text-white/70 w-12 text-right">
              {formatDuration(duration)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {item.kind === 'live' && (
              <button
                onClick={() => zapRelative(-1)}
                title="Previous channel ([)"
                className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <SkipBack className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().catch(() => {});
                else v.pause();
              }}
              title="Play / Pause (Space)"
              className="w-11 h-11 rounded-full bg-[var(--accent)] text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            {item.kind === 'live' && (
              <button
                onClick={() => zapRelative(1)}
                title="Next channel (])"
                className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            )}

            {item.kind === 'live' && lastChannelId && lastChannelId !== item.id && (
              <button
                onClick={() => {
                  const prev = allLiveChannels.find((c) => c.id === lastChannelId);
                  if (prev) onSwitchChannel(prev);
                }}
                title="Last channel (L)"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                Last
              </button>
            )}

            <div className="flex items-center gap-2 ml-2">
              <button
                onClick={() => setIsMuted((m) => !m)}
                className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  setIsMuted(val === 0);
                  if (videoRef.current) videoRef.current.volume = val;
                }}
                className="w-20 hidden sm:block accent-[var(--accent)] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowTracksPanel((t) => !t)}
              title="Audio, subtitles, quality, speed"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-white/85 hover:bg-white/10 cursor-pointer ${
                showTracksPanel ? 'bg-white/15' : ''
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden md:inline">Tracks</span>
            </button>
            <button
              onClick={() => {
                const idx = SPEEDS.indexOf(playbackSpeed);
                const next = SPEEDS[(idx + 1) % SPEEDS.length];
                setPlaybackSpeed(next);
                if (videoRef.current) videoRef.current.playbackRate = next;
              }}
              title="Playback speed"
              className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-mono-tabular text-white/85 hover:bg-white/10 cursor-pointer"
            >
              <Gauge className="w-4 h-4" />
              {playbackSpeed}x
            </button>
            <button
              onClick={() => setShowTracksPanel(true)}
              title="Subtitles"
              className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
            >
              <Subtitles className="w-5 h-5" />
            </button>
            <button
              onClick={togglePip}
              title="Picture-in-Picture"
              className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
            >
              <PictureInPicture2 className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              title="Fullscreen"
              className="p-2 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
