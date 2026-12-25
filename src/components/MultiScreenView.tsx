import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Volume2, VolumeX, Maximize2, Grid2x2, Columns2, Square } from 'lucide-react';
import type { MediaItem } from '../types/streamnova';

interface TilePlayerProps {
  channel: MediaItem;
  isAudioActive: boolean;
  onSelectAudio: () => void;
  onExpand: () => void;
  allChannels: MediaItem[];
  onChangeChannel: (chId: string) => void;
}

function MultiTile({
  channel,
  isAudioActive,
  onSelectAudio,
  onExpand,
  allChannels,
  onChangeChannel,
}: TilePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let hls: Hls | null = null;
    const isHls = channel.streamUrl.toLowerCase().includes('.m3u8');

    if (isHls && Hls.isSupported()) {
      hls = new Hls({ maxBufferLength: 10, enableWorker: true });
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
    } else {
      video.src = channel.streamUrl;
      video.play().catch(() => {});
    }

    return () => {
      hls?.destroy();
    };
  }, [channel.streamUrl]);

  return (
    <div
      onClick={onSelectAudio}
      className={`relative aspect-video bg-black rounded-xl overflow-hidden border transition-colors cursor-pointer group ${
        isAudioActive
          ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
          : 'border-slate-300 dark:border-white/10'
      }`}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted={!isAudioActive}
        autoPlay
        loop
      />
      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-2">
          {isAudioActive ? (
            <Volume2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
          ) : (
            <VolumeX className="w-4 h-4 text-white/60 shrink-0" />
          )}
          <select
            value={channel.id}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onChangeChannel(e.target.value)}
            className="bg-black/60 text-white text-xs font-medium rounded px-2 py-1 border border-white/15 max-w-[180px] truncate"
          >
            {allChannels.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#0d0e12]">
                {c.channelNumber ? `${c.channelNumber} · ` : ''}
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          title="Open fullscreen player"
          className="p-1.5 rounded-md bg-black/60 text-white/85 hover:text-white hover:bg-black/80 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

interface MultiScreenViewProps {
  channels: MediaItem[];
  onPlayFull: (item: MediaItem) => void;
}

export function MultiScreenView({ channels, onPlayFull }: MultiScreenViewProps) {
  const [layout, setLayout] = useState<1 | 2 | 4>(4);
  const [activeAudioSlot, setActiveAudioSlot] = useState(0);
  const [slotIds, setSlotIds] = useState<string[]>(() =>
    channels.slice(0, 4).map((c) => c.id)
  );

  const visibleSlots = Array.from({ length: layout }, (_, idx) => {
    const id = slotIds[idx];
    return channels.find((c) => c.id === id) || channels[idx % channels.length];
  }).filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Multi-Screen Player
          </h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
            Monitor up to four authorized feeds simultaneously. Click any tile to route active audio.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-white/5 border border-slate-300/60 dark:border-white/10">
          {[
            { count: 1 as const, label: 'Single', Icon: Square },
            { count: 2 as const, label: 'Split 2x', Icon: Columns2 },
            { count: 4 as const, label: 'Quad 4x', Icon: Grid2x2 },
          ].map(({ count, label, Icon }) => (
            <button
              key={count}
              onClick={() => setLayout(count)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                layout === count
                  ? 'bg-white dark:bg-[#191b23] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {visibleSlots.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-slate-300 dark:border-white/15 rounded-xl text-sm text-slate-500 dark:text-white/55">
          Import a playlist with live channels to start multi-screen playback.
        </div>
      ) : (
        <div
          className={`grid gap-3 ${
            layout === 1
              ? 'grid-cols-1 max-w-4xl'
              : layout === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {visibleSlots.map((ch, idx) => (
            <MultiTile
              key={`${idx}_${ch.id}`}
              channel={ch}
              isAudioActive={activeAudioSlot === idx}
              onSelectAudio={() => setActiveAudioSlot(idx)}
              onExpand={() => onPlayFull(ch)}
              allChannels={channels}
              onChangeChannel={(newId) =>
                setSlotIds((prev) => {
                  const next = [...prev];
                  next[idx] = newId;
                  return next;
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
