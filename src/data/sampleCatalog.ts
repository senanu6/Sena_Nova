import type {
  EpgProgram,
  MediaItem,
  PlayerSettings,
  PlaylistProvider,
  SeriesShow,
  UserProfile,
} from '../types/streamnova';

export const ASSETS = {
  heroSpace: '/src/assets/images/hero_cinema_space_1798178459745.jpg',
  alpineDoc: '/src/assets/images/thumb_alpine_doc_1798178459730.jpg',
  urbanNews: '/src/assets/images/thumb_urban_news_1798178461790.jpg',
  stadiumLights: '/src/assets/images/thumb_stadium_lights_1798178460421.jpg',
  posterNoir: '/src/assets/images/poster_noir_film_1798178462967.jpg',
  posterOcean: '/src/assets/images/poster_ocean_series_1798178461509.jpg',
};

export const SAMPLE_PROVIDER: PlaylistProvider = {
  id: 'provider_open_demo',
  name: 'Public Domain & Open Media',
  type: 'sample',
  sourceUrl: 'bundled://sample_authorized.m3u',
  epgUrl: 'bundled://sample_epg.xml',
  channelCount: 12,
  lastSyncedAt: Date.now() - 1000 * 60 * 14,
  isActive: true,
  allowCleartextHttp: false,
};

export const SAMPLE_LIVE_CHANNELS: MediaItem[] = [
  {
    id: 'ch_orbit_hd',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Orbital Science HD',
    groupTitle: 'Science & Space',
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    tvgId: 'orbital.sci',
    backdropUrl: ASSETS.heroSpace,
    channelNumber: 101,
    isCatchUpSupported: true,
    catchUpDays: 3,
    qualityLabel: '1080p',
    language: 'EN',
    container: 'HLS',
    synopsis: 'Adaptive HLS reference feed showcasing open-source cinema and telemetry tests.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_alpine_earth',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Alpine Horizon 4K',
    groupTitle: 'Documentary',
    streamUrl: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
    tvgId: 'alpine.doc',
    backdropUrl: ASSETS.alpineDoc,
    channelNumber: 102,
    isCatchUpSupported: true,
    catchUpDays: 7,
    qualityLabel: '4K',
    language: 'EN',
    container: 'HLS',
    synopsis: 'Public fMP4 HLS adaptive bitrate test channel for mountain and nature showcase.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_metro_news',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Metro Ledger Live',
    groupTitle: 'News & Finance',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    tvgId: 'metro.news',
    backdropUrl: ASSETS.urbanNews,
    channelNumber: 201,
    isCatchUpSupported: true,
    catchUpDays: 2,
    qualityLabel: '1080p',
    language: 'EN',
    container: 'MP4',
    synopsis: 'Briefing loop for metropolitan headlines and architecture reports.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_arena_sports',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Arena Athletics',
    groupTitle: 'Sports',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    tvgId: 'arena.sports',
    backdropUrl: ASSETS.stadiumLights,
    channelNumber: 301,
    isCatchUpSupported: false,
    qualityLabel: '1080p',
    language: 'EN',
    container: 'MP4',
    synopsis: 'Motorsport and field event highlights supplied as a legitimate test feed.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_blender_animation',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Open Cinema Network',
    groupTitle: 'Entertainment',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    tvgId: 'open.cinema',
    backdropUrl: ASSETS.posterNoir,
    channelNumber: 401,
    isCatchUpSupported: true,
    catchUpDays: 7,
    qualityLabel: '1080p',
    language: 'EN',
    container: 'MP4',
    synopsis: 'Continuous showcase of Creative Commons animated shorts from the Blender Institute.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_ocean_live',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Deep Current TV',
    groupTitle: 'Documentary',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    tvgId: 'deep.current',
    backdropUrl: ASSETS.posterOcean,
    channelNumber: 402,
    isCatchUpSupported: false,
    qualityLabel: '720p',
    language: 'EN',
    container: 'MP4',
    synopsis: 'Coastal exploration and marine biology segments for uninterrupted viewing.',
    healthStatus: 'nominal',
  },
  {
    id: 'ch_late_vault',
    providerId: 'provider_open_demo',
    kind: 'live',
    name: 'Midnight Archive (PIN)',
    groupTitle: 'Late Night',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    tvgId: 'midnight.vault',
    backdropUrl: ASSETS.posterNoir,
    channelNumber: 901,
    isAdultOrLocked: true,
    qualityLabel: '1080p',
    language: 'EN',
    container: 'MP4',
    synopsis: 'Demonstration channel protected by parental PIN controls.',
    healthStatus: 'nominal',
  },
];

export const SAMPLE_MOVIES: MediaItem[] = [
  {
    id: 'mov_tears_of_steel',
    providerId: 'provider_open_demo',
    kind: 'movie',
    name: 'Tears of Steel',
    groupTitle: 'Sci-Fi',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    tvgLogo: ASSETS.heroSpace,
    backdropUrl: ASSETS.heroSpace,
    qualityLabel: '1080p',
    year: 2012,
    durationSec: 734,
    language: 'EN',
    director: 'Ian Hubert',
    container: 'MP4',
    synopsis:
      'In a futuristic Amsterdam, a group of warriors and scientists attempt to rescue humanity by staging an emotional confrontation inside a historic bridge.',
  },
  {
    id: 'mov_sintel',
    providerId: 'provider_open_demo',
    kind: 'movie',
    name: 'Sintel',
    groupTitle: 'Fantasy',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    tvgLogo: ASSETS.posterNoir,
    backdropUrl: ASSETS.alpineDoc,
    qualityLabel: '1080p',
    year: 2010,
    durationSec: 888,
    language: 'EN',
    director: 'Colin Levy',
    container: 'MP4',
    synopsis:
      'A solitary young traveler crosses harsh alpine passes in search of a lost dragon companion in this acclaimed Blender Foundation short feature.',
  },
  {
    id: 'mov_big_buck_bunny',
    providerId: 'provider_open_demo',
    kind: 'movie',
    name: 'Big Buck Bunny',
    groupTitle: 'Animation',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    tvgLogo: ASSETS.alpineDoc,
    backdropUrl: ASSETS.alpineDoc,
    qualityLabel: '1080p',
    year: 2008,
    durationSec: 596,
    language: 'EN',
    director: 'Sacha Goedegebure',
    container: 'MP4',
    synopsis:
      'A gentle giant rabbit resolves to outsmart three mischievous forest rodents after they disrupt a peaceful spring morning.',
  },
  {
    id: 'mov_elephants_dream',
    providerId: 'provider_open_demo',
    kind: 'movie',
    name: 'Elephants Dream',
    groupTitle: 'Experimental',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    tvgLogo: ASSETS.urbanNews,
    backdropUrl: ASSETS.urbanNews,
    qualityLabel: '1080p',
    year: 2006,
    durationSec: 653,
    language: 'EN',
    director: 'Bassam Kurdali',
    container: 'MP4',
    synopsis:
      'Two travelers explore the surreal mechanical interior of an endless industrial machine, questioning perception and memory.',
  },
];

export const SAMPLE_SERIES: SeriesShow[] = [
  {
    id: 'ser_deep_pelagic',
    providerId: 'provider_open_demo',
    kind: 'series',
    name: 'Deep Pelagic',
    groupTitle: 'Nature Series',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    tvgLogo: ASSETS.posterOcean,
    backdropUrl: ASSETS.posterOcean,
    qualityLabel: '4K',
    year: 2025,
    seasons: 2,
    language: 'EN',
    director: 'Open Ocean Collective',
    container: 'MP4',
    synopsis:
      'An anthology documenting coastal kelp forests, ocean thermoclines, and tidal ecosystems using open reference footage.',
    episodes: [
      {
        id: 'ep_pelagic_s1e1',
        seasonNumber: 1,
        episodeNumber: 1,
        title: 'Sunlight Through Kelp',
        durationSec: 420,
        synopsis: 'Golden hour dives along Pacific kelp canopies and nutrient upwelling zones.',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl: ASSETS.posterOcean,
      },
      {
        id: 'ep_pelagic_s1e2',
        seasonNumber: 1,
        episodeNumber: 2,
        title: 'Currents & Ridge Lines',
        durationSec: 510,
        synopsis: 'Tracing cold-water currents around submerged mountain ridges.',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl: ASSETS.alpineDoc,
      },
      {
        id: 'ep_pelagic_s2e1',
        seasonNumber: 2,
        episodeNumber: 1,
        title: 'Night Harbor Reflections',
        durationSec: 596,
        synopsis: 'Acoustic monitoring beneath metropolitan waterfronts after dusk.',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnailUrl: ASSETS.urbanNews,
      },
    ],
  },
  {
    id: 'ser_transit_noir',
    providerId: 'provider_open_demo',
    kind: 'series',
    name: 'Last Tram After Rain',
    groupTitle: 'Drama Series',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    tvgLogo: ASSETS.posterNoir,
    backdropUrl: ASSETS.posterNoir,
    qualityLabel: '1080p',
    year: 2024,
    seasons: 1,
    language: 'EN',
    director: 'Studio Nocturne',
    container: 'MP4',
    synopsis:
      'Interlocking stories across an old European tram network during autumn midnight shifts.',
    episodes: [
      {
        id: 'ep_tram_s1e1',
        seasonNumber: 1,
        episodeNumber: 1,
        title: 'Route Eleven',
        durationSec: 734,
        synopsis: 'An archival broadcast engineer rides the final circuit searching for a lost tape.',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        thumbnailUrl: ASSETS.posterNoir,
      },
      {
        id: 'ep_tram_s1e2',
        seasonNumber: 1,
        episodeNumber: 2,
        title: 'Bridge Over Fog',
        durationSec: 653,
        synopsis: 'A power outage reveals an unscheduled maintenance platform under the city.',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl: ASSETS.urbanNews,
      },
    ],
  },
];

/**
 * Generates a realistic XMLTV schedule anchored to the user's current hour
 * so the timeline cursor, "Live Now", upcoming slots, and catch-up replay always work.
 */
export function buildSampleEpgPrograms(): EpgProgram[] {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const baseHour = now.getTime() - 2 * 3600_000;

  const scheduleMap: Record<string, Array<{ title: string; desc: string; cat: string; durMin: number }>> = {
    'orbital.sci': [
      { title: 'Low-Earth Telemetry Hour', desc: 'Orbital trajectory tracking and open-source satellite imagery.', cat: 'Science', durMin: 60 },
      { title: 'Mission Control Briefing', desc: 'Adaptive HLS test showcase and station horizon timelapse.', cat: 'Science', durMin: 60 },
      { title: 'Deep Space Radio Arrays', desc: 'Exploring interferometry and deep-sky spectral mapping.', cat: 'Documentary', durMin: 90 },
      { title: 'Night Pass Over Europe', desc: 'High-contrast AMOLED footage of nocturnal city grids from orbit.', cat: 'Science', durMin: 90 },
      { title: 'Solar Array Maintenance', desc: 'Archive feature examining thermal protection systems.', cat: 'Engineering', durMin: 60 },
      { title: 'Morning Horizon Feed', desc: 'Sunrise orbit sequences paired with ambient acoustic score.', cat: 'Science', durMin: 60 },
    ],
    'alpine.doc': [
      { title: 'High Ridge Glaciers', desc: 'Field hydrologists survey seasonal meltwater patterns.', cat: 'Nature', durMin: 60 },
      { title: 'Blue Hour Peaks', desc: 'Long-lens cinematography across the central alpine massif.', cat: 'Documentary', durMin: 120 },
      { title: 'Cloudline Weather', desc: 'Mountain meteorology and katabatic wind systems.', cat: 'Science', durMin: 60 },
      { title: 'Timberline Villages', desc: 'Architecture built for heavy winter snow loads.', cat: 'Culture', durMin: 60 },
      { title: 'Dawn Above the Mist', desc: 'Early morning ascent footage captured in 4K HDR.', cat: 'Nature', durMin: 120 },
    ],
    'metro.news': [
      { title: 'Evening Dispatch', desc: 'Global market close, infrastructure briefs, and urban policy.', cat: 'News', durMin: 60 },
      { title: 'City Night Desk', desc: 'Live headlines and international transit updates.', cat: 'News', durMin: 60 },
      { title: 'Capital Architecture', desc: 'A look at adaptive reuse in waterfront financial districts.', cat: 'Business', durMin: 60 },
      { title: 'Asia-Pacific Open', desc: 'Overnight futures, logistics, and semiconductor supply chains.', cat: 'Finance', durMin: 120 },
      { title: 'First Edition', desc: 'Morning briefing covering science, energy, and local transit.', cat: 'News', durMin: 120 },
    ],
    'arena.sports': [
      { title: 'Pitchside Pre-Match', desc: 'Tactical breakdowns and training ground interviews.', cat: 'Sports', durMin: 60 },
      { title: 'Floodlight Classic', desc: 'Feature match replay with multi-angle analysis.', cat: 'Sports', durMin: 120 },
      { title: 'Motorsport Telemetry', desc: 'Inside endurance pit strategies and tire degradation.', cat: 'Motorsport', durMin: 60 },
      { title: 'Post-Match Review', desc: 'Highlights and key statistics from tonight’s fixtures.', cat: 'Sports', durMin: 60 },
      { title: 'Classic Archives', desc: 'Restored championship finals from the open archive.', cat: 'Sports', durMin: 120 },
    ],
    'open.cinema': [
      { title: 'Blender Shorts Anthology', desc: 'Curated open-source animated films in full 1080p.', cat: 'Cinema', durMin: 90 },
      { title: 'Big Buck Bunny (Feature)', desc: 'Creative Commons animated classic with spatial audio mix.', cat: 'Animation', durMin: 60 },
      { title: 'Lighting & Shaders', desc: 'Behind the scenes with independent open-film directors.', cat: 'Design', durMin: 60 },
      { title: 'Late Reel: Tears of Steel', desc: 'Sci-fi VFX showcase filmed in Amsterdam.', cat: 'Sci-Fi', durMin: 90 },
      { title: 'Sintel: Director’s Cut', desc: 'Fantasy short feature and sound design commentary.', cat: 'Fantasy', durMin: 120 },
    ],
    'deep.current': [
      { title: 'Kelp Canopy Drift', desc: 'Exploring sunlit coastal forests and native marine life.', cat: 'Nature', durMin: 60 },
      { title: 'Tidal Estuaries', desc: 'Migration patterns between brackish rivers and open sea.', cat: 'Nature', durMin: 90 },
      { title: 'Ocean Acoustics', desc: 'Recording deep-water soundscapes below 800 meters.', cat: 'Science', durMin: 90 },
      { title: 'Harbor Dusk', desc: 'Time-lapse study of evening maritime traffic.', cat: 'Documentary', durMin: 120 },
    ],
    'midnight.vault': [
      { title: 'Archive Film Study', desc: 'PIN-protected late-night experimental cinema block.', cat: 'Archive', durMin: 120 },
      { title: 'Elephants Dream', desc: 'Restored open-movie showcase.', cat: 'Experimental', durMin: 120 },
      { title: 'Restored Reels', desc: 'Overnight archival showcase.', cat: 'Archive', durMin: 180 },
    ],
  };

  const out: EpgProgram[] = [];
  Object.entries(scheduleMap).forEach(([tvgId, slots]) => {
    let cursor = baseHour;
    slots.forEach((slot, idx) => {
      const end = cursor + slot.durMin * 60_000;
      const isPast = end <= Date.now();
      out.push({
        id: `epg_${tvgId}_${idx}`,
        channelTvgId: tvgId,
        title: slot.title,
        description: slot.desc,
        category: slot.cat,
        startEpochMs: cursor,
        endEpochMs: end,
        hasCatchUp: isPast && tvgId !== 'arena.sports' && tvgId !== 'deep.current',
        catchUpUrl: SAMPLE_LIVE_CHANNELS.find((c) => c.tvgId === tvgId)?.streamUrl,
      });
      cursor = end;
    });
  });

  return out;
}

export const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile_main',
    name: 'Alex Rivera',
    avatarInitials: 'AR',
    accent: 'crimson',
    isKidsMode: false,
    favorites: ['ch_orbit_hd', 'ch_alpine_earth', 'mov_tears_of_steel'],
    history: ['ch_orbit_hd', 'mov_sintel', 'ch_arena_sports'],
    progress: {
      mov_sintel: { itemId: 'mov_sintel', positionSec: 312, durationSec: 888, updatedAt: Date.now() - 1800_000 },
      mov_tears_of_steel: { itemId: 'mov_tears_of_steel', positionSec: 185, durationSec: 734, updatedAt: Date.now() - 7200_000 },
      ser_deep_pelagic: {
        itemId: 'ser_deep_pelagic',
        episodeId: 'ep_pelagic_s1e1',
        positionSec: 148,
        durationSec: 420,
        updatedAt: Date.now() - 86400_000,
      },
    },
    reminders: [],
  },
  {
    id: 'profile_family',
    name: 'Living Room TV',
    avatarInitials: 'LR',
    accent: 'cobalt',
    isKidsMode: false,
    favorites: ['ch_alpine_earth', 'ch_blender_animation'],
    history: ['ch_alpine_earth'],
    progress: {},
    reminders: [],
  },
];

export const DEFAULT_SETTINGS: PlayerSettings = {
  theme: 'dark',
  accent: 'crimson',
  decoderMode: 'auto',
  bufferProfile: 'balanced',
  defaultAspectRatio: 'fit',
  customUserAgent: 'SenaNova/1.0 (Android; Media3 ExoPlayer)',
  customHeadersRaw: '',
  autoPipOnLeave: true,
  sleepTimerMinutes: 0,
  detectDuplicates: true,
  epgTimezoneOffsetHours: -Math.round(new Date().getTimezoneOffset() / 60),
  parentalPinEnabled: true,
  parentalPin: '1234',
  lockedGroups: ['Late Night'],
  analyticsConsent: false,
  estimatedBytesUsed: 428_500_000,
  homeSections: [
    { id: 'continue', label: 'Continue Watching', enabled: true },
    { id: 'live', label: 'Live Now', enabled: true },
    { id: 'movies', label: 'Movies', enabled: true },
    { id: 'series', label: 'Series', enabled: true },
    { id: 'favorites', label: 'Favorites', enabled: true },
  ],
};

export const SAMPLE_M3U_EXPORT = `#EXTM3U x-tvg-url="https://example.org/epg.xml"
#EXTINF:-1 tvg-id="orbital.sci" tvg-name="Orbital Science HD" group-title="Science & Space" catchup="default" catchup-days="3",Orbital Science HD
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
#EXTINF:-1 tvg-id="alpine.doc" tvg-name="Alpine Horizon 4K" group-title="Documentary" catchup="default" catchup-days="7",Alpine Horizon 4K
https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8
#EXTINF:-1 tvg-id="tears.vod" tvg-name="Tears of Steel" group-title="Movies",Tears of Steel (1080p)
https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4
#EXTINF:-1 tvg-id="sintel.vod" tvg-name="Sintel" group-title="Movies",Sintel (1080p)
https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4
`;
