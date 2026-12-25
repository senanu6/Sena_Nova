export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'live-tv'
  | 'epg'
  | 'movies'
  | 'series'
  | 'search'
  | 'favorites'
  | 'history'
  | 'multiscreen'
  | 'add-playlist'
  | 'settings'
  | 'profiles'
  | 'android-project';

export type FormFactor = 'tv' | 'tablet' | 'mobile';

export type AccentTheme = 'crimson' | 'cobalt' | 'emerald' | 'amber' | 'teal';

export type DecoderMode = 'hardware' | 'software_fallback' | 'auto';

export type BufferProfile = 'low_latency' | 'balanced' | 'high_stability';

export type AspectRatioMode = 'fit' | 'fill' | '16:9' | '4:3';

export type ContentKind = 'live' | 'movie' | 'series';

export interface MediaItem {
  id: string;
  providerId: string;
  kind: ContentKind;
  name: string;
  groupTitle: string;
  streamUrl: string;
  tvgId?: string;
  tvgLogo?: string;
  backdropUrl?: string;
  channelNumber?: number;
  isCatchUpSupported?: boolean;
  catchUpDays?: number;
  isAdultOrLocked?: boolean;
  qualityLabel?: string; // e.g., "1080p", "4K", "720p"
  language?: string;
  year?: number;
  durationSec?: number;
  synopsis?: string;
  director?: string;
  container?: 'HLS' | 'MP4' | 'DASH' | 'TS';
  customHeaders?: Record<string, string>;
  userAgent?: string;
  healthStatus?: 'nominal' | 'degraded' | 'unknown';
  duplicateOfId?: string;
}

export interface SeriesEpisode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  durationSec: number;
  synopsis: string;
  streamUrl: string;
  thumbnailUrl?: string;
}

export interface SeriesShow extends MediaItem {
  kind: 'series';
  seasons: number;
  episodes: SeriesEpisode[];
}

export interface EpgProgram {
  id: string;
  channelTvgId: string;
  title: string;
  description: string;
  category: string;
  startEpochMs: number;
  endEpochMs: number;
  hasCatchUp?: boolean;
  catchUpUrl?: string;
}

export interface PlaylistProvider {
  id: string;
  name: string;
  type: 'm3u_url' | 'm3u_local' | 'xtream' | 'sample';
  sourceUrl?: string;
  username?: string;
  // Passwords are never persisted in plaintext logs or backup exports unless explicitly toggled
  hasEncryptedCredential?: boolean;
  epgUrl?: string;
  channelCount: number;
  lastSyncedAt: number;
  isActive: boolean;
  allowCleartextHttp?: boolean;
}

export interface WatchProgress {
  itemId: string;
  episodeId?: string;
  positionSec: number;
  durationSec: number;
  updatedAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarInitials: string;
  accent: AccentTheme;
  isKidsMode: boolean;
  pinCode?: string; // 4-digit optional PIN
  favorites: string[];
  history: string[];
  progress: Record<string, WatchProgress>;
  reminders: string[]; // EPG program IDs
}

export interface HomeSectionConfig {
  id: 'continue' | 'live' | 'movies' | 'series' | 'favorites';
  label: string;
  enabled: boolean;
}

export interface PlayerSettings {
  theme: 'dark' | 'light';
  accent: AccentTheme;
  decoderMode: DecoderMode;
  bufferProfile: BufferProfile;
  defaultAspectRatio: AspectRatioMode;
  customUserAgent: string;
  customHeadersRaw: string;
  autoPipOnLeave: boolean;
  sleepTimerMinutes: number;
  detectDuplicates: boolean;
  epgTimezoneOffsetHours: number; // manual adjustment from UTC
  parentalPinEnabled: boolean;
  parentalPin: string;
  lockedGroups: string[];
  analyticsConsent: boolean;
  estimatedBytesUsed: number;
  homeSections: HomeSectionConfig[];
}

export interface SenaNovaBackup {
  version: number;
  exportedAt: string;
  providers: PlaylistProvider[];
  profiles: UserProfile[];
  settings: PlayerSettings;
  customItems: MediaItem[];
}
