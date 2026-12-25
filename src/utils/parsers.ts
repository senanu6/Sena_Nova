import type { EpgProgram, MediaItem } from '../types/streamnova';

const ARTWORK_POOL = [
  '/src/assets/images/hero_cinema_space_1798178459745.jpg',
  '/src/assets/images/thumb_alpine_doc_1798178459730.jpg',
  '/src/assets/images/thumb_urban_news_1798178461790.jpg',
  '/src/assets/images/thumb_stadium_lights_1798178460421.jpg',
];

/**
 * Redacts embedded credentials from stream URLs and Xtream API URLs before logging.
 * Mirrors core-common/CredentialRedactor.kt in the Android project.
 */
export function redactCredentials(input: string): string {
  if (!input) return input;
  return input
    .replace(/(password|pass|token|api_key|sig|auth)=([^&\s]+)/gi, '$1=[REDACTED]')
    .replace(/(username|user)=([^&\s]+)/gi, '$1=[REDACTED]')
    .replace(/:\/\/([^:/@\s]+):([^@/\s]+)@/g, '://[REDACTED]:[REDACTED]@');
}

function extractAttr(line: string, key: string): string | undefined {
  const regex = new RegExp(`${key}="([^"]*)"`, 'i');
  const match = line.match(regex);
  return match ? match[1].trim() : undefined;
}

function inferContainer(url: string): MediaItem['container'] {
  const lower = url.toLowerCase();
  if (lower.includes('.m3u8')) return 'HLS';
  if (lower.includes('.mpd')) return 'DASH';
  if (lower.includes('.ts')) return 'TS';
  return 'MP4';
}

function inferKind(groupTitle: string, url: string): MediaItem['kind'] {
  const g = groupTitle.toLowerCase();
  const u = url.toLowerCase();
  if (g.includes('movie') || g.includes('vod') || g.includes('film') || u.includes('/movie/')) {
    return 'movie';
  }
  if (g.includes('series') || g.includes('season') || u.includes('/series/')) {
    return 'series';
  }
  return 'live';
}

/**
 * Streaming-friendly M3U / M3U8 playlist parser supporting EXTINF attributes,
 * EXTGRP fallback, catch-up hints, custom VLCOPT headers/user-agent, and safe URL validation.
 */
export function parseM3uPlaylist(
  rawText: string,
  providerId: string,
  startingNumber = 1
): { items: MediaItem[]; warnings: string[] } {
  const lines = rawText.split(/\r?\n/);
  const items: MediaItem[] = [];
  const warnings: string[] = [];

  let pendingMeta: {
    name?: string;
    groupTitle?: string;
    tvgId?: string;
    tvgLogo?: string;
    catchUpDays?: number;
    userAgent?: string;
    headers: Record<string, string>;
  } | null = null;

  let chNumber = startingNumber;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('#EXTM3U')) {
      continue;
    }

    if (line.startsWith('#EXTINF:')) {
      const commaIdx = line.lastIndexOf(',');
      const displayName = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : 'Untitled Stream';
      const catchUpDaysRaw = extractAttr(line, 'catchup-days');
      const catchUpDays = catchUpDaysRaw ? Number.parseInt(catchUpDaysRaw, 10) : undefined;

      pendingMeta = {
        name: displayName || 'Untitled Stream',
        groupTitle: extractAttr(line, 'group-title') || 'General',
        tvgId: extractAttr(line, 'tvg-id'),
        tvgLogo: extractAttr(line, 'tvg-logo'),
        catchUpDays: Number.isFinite(catchUpDays) ? catchUpDays : undefined,
        headers: {},
      };
      continue;
    }

    if (line.startsWith('#EXTGRP:') && pendingMeta) {
      pendingMeta.groupTitle = line.slice(8).trim() || pendingMeta.groupTitle;
      continue;
    }

    if (line.startsWith('#EXTVLCOPT:') && pendingMeta) {
      const opt = line.slice(11).trim();
      if (opt.toLowerCase().startsWith('http-user-agent=')) {
        pendingMeta.userAgent = opt.slice(16).trim();
      } else if (opt.toLowerCase().startsWith('http-referrer=')) {
        pendingMeta.headers.Referer = opt.slice(14).trim();
      }
      continue;
    }

    if (line.startsWith('#')) {
      continue;
    }

    // Stream URL line
    if (/^https?:\/\//i.test(line)) {
      const meta = pendingMeta ?? {
        name: `Channel ${chNumber}`,
        groupTitle: 'Imported',
        headers: {},
      };

      const group = meta.groupTitle || 'General';
      const kind = inferKind(group, line);
      const isHttpCleartext = /^http:\/\//i.test(line);
      if (isHttpCleartext && warnings.length < 3) {
        warnings.push(
          `Cleartext HTTP stream detected (${redactCredentials(line)}). Modern browsers and Android 9+ restrict insecure HTTP unless explicitly permitted.`
        );
      }

      const id = `${providerId}_${chNumber}_${meta.name?.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24) || 'ch'}`;
      items.push({
        id,
        providerId,
        kind,
        name: meta.name || `Channel ${chNumber}`,
        groupTitle: group,
        streamUrl: line,
        tvgId: meta.tvgId,
        tvgLogo: meta.tvgLogo || undefined,
        backdropUrl: ARTWORK_POOL[chNumber % ARTWORK_POOL.length],
        channelNumber: kind === 'live' ? chNumber : undefined,
        isCatchUpSupported: Boolean(meta.catchUpDays && meta.catchUpDays > 0),
        catchUpDays: meta.catchUpDays,
        isAdultOrLocked: /\b(adult|18\+|xxx|mature)\b/i.test(`${group} ${meta.name}`),
        qualityLabel: /\b(4k|uhd)\b/i.test(meta.name || '')
          ? '4K'
          : /\b(fhd|1080)\b/i.test(meta.name || '')
            ? '1080p'
            : 'HD',
        container: inferContainer(line),
        userAgent: meta.userAgent,
        customHeaders: Object.keys(meta.headers).length ? meta.headers : undefined,
        healthStatus: 'nominal',
      });

      chNumber++;
      pendingMeta = null;
    } else {
      pendingMeta = null;
    }
  }

  return { items, warnings };
}

/**
 * Parses XMLTV timestamps like "20261224220000 +0000" or "20261224220000" into epoch ms.
 */
export function parseXmltvTimestamp(raw: string): number {
  const cleaned = raw.trim();
  const match = cleaned.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-]\d{4})?/);
  if (!match) return Date.now();
  const [, y, m, d, hh, mm, ss, offset] = match;
  let isoOffset = 'Z';
  if (offset) {
    isoOffset = `${offset.slice(0, 3)}:${offset.slice(3, 5)}`;
  }
  const iso = `${y}-${m}-${d}T${hh}:${mm}:${ss}${isoOffset}`;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

/**
 * Parses an XMLTV EPG document using the browser's DOMParser safely (no raw HTML injection).
 */
export function parseXmltvEpg(xmlText: string): { programs: EpgProgram[]; error?: string } {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      return { programs: [], error: 'Invalid XMLTV document structure.' };
    }

    const nodes = Array.from(doc.querySelectorAll('programme'));
    const programs: EpgProgram[] = nodes.map((node, index) => {
      const channelTvgId = node.getAttribute('channel') || 'unknown';
      const startEpochMs = parseXmltvTimestamp(node.getAttribute('start') || '');
      const endEpochMs = parseXmltvTimestamp(node.getAttribute('stop') || '');
      const title = node.querySelector('title')?.textContent?.trim() || 'Scheduled Broadcast';
      const description = node.querySelector('desc')?.textContent?.trim() || 'No program synopsis provided by guide.';
      const category = node.querySelector('category')?.textContent?.trim() || 'General';
      return {
        id: `xmltv_${channelTvgId}_${startEpochMs}_${index}`,
        channelTvgId,
        title,
        description,
        category,
        startEpochMs,
        endEpochMs: endEpochMs > startEpochMs ? endEpochMs : startEpochMs + 3600_000,
      };
    });

    return { programs };
  } catch {
    return { programs: [], error: 'Unable to parse XMLTV guide data.' };
  }
}

/**
 * Detects duplicate streams by normalized channel name or exact stream URL.
 */
export function detectDuplicateChannels(items: MediaItem[]): MediaItem[] {
  const seenUrl = new Map<string, string>();
  const seenName = new Map<string, string>();

  return items.map((item) => {
    const urlKey = item.streamUrl.trim().toLowerCase();
    const nameKey = `${item.kind}:${item.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const existingByUrl = seenUrl.get(urlKey);
    const existingByName = seenName.get(nameKey);

    if (existingByUrl && existingByUrl !== item.id) {
      return { ...item, duplicateOfId: existingByUrl };
    }
    if (existingByName && existingByName !== item.id && item.kind === 'live') {
      return { ...item, duplicateOfId: existingByName };
    }

    seenUrl.set(urlKey, item.id);
    seenName.set(nameKey, item.id);
    return { ...item, duplicateOfId: undefined };
  });
}

/**
 * Builds standard Xtream Codes API endpoint URLs for authorized providers.
 */
export function buildXtreamEndpoints(serverUrl: string, username: string, password: string) {
  const cleanBase = serverUrl.trim().replace(/\/+$/, '');
  const encUser = encodeURIComponent(username.trim());
  const encPass = encodeURIComponent(password.trim());
  return {
    authUrl: `${cleanBase}/player_api.php?username=${encUser}&password=${encPass}`,
    liveCategoriesUrl: `${cleanBase}/player_api.php?username=${encUser}&password=${encPass}&action=get_live_categories`,
    liveStreamsUrl: `${cleanBase}/player_api.php?username=${encUser}&password=${encPass}&action=get_live_streams`,
    vodStreamsUrl: `${cleanBase}/player_api.php?username=${encUser}&password=${encPass}&action=get_vod_streams`,
    seriesUrl: `${cleanBase}/player_api.php?username=${encUser}&password=${encPass}&action=get_series`,
    xmltvUrl: `${cleanBase}/xmltv.php?username=${encUser}&password=${encPass}`,
    m3uUrl: `${cleanBase}/get.php?username=${encUser}&password=${encPass}&type=m3u_plus&output=ts`,
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
