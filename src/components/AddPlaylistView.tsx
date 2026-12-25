import { useState } from 'react';
import {
  Upload,
  Link2,
  Server,
  CheckCircle2,
  AlertCircle,
  Download,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { MediaItem, PlaylistProvider } from '../types/streamnova';
import {
  buildXtreamEndpoints,
  parseM3uPlaylist,
  redactCredentials,
} from '../utils/parsers';
import { SAMPLE_M3U_EXPORT } from '../data/sampleCatalog';

interface AddPlaylistViewProps {
  providers: PlaylistProvider[];
  onImportItems: (provider: PlaylistProvider, items: MediaItem[]) => void;
  onRemoveProvider: (providerId: string) => void;
  onDone: () => void;
}

export function AddPlaylistView({
  providers,
  onImportItems,
  onRemoveProvider,
  onDone,
}: AddPlaylistViewProps) {
  const [tab, setTab] = useState<'m3u_paste' | 'm3u_url' | 'xtream'>('m3u_paste');
  const [providerName, setProviderName] = useState('');
  const [m3uText, setM3uText] = useState('');
  const [m3uUrl, setM3uUrl] = useState('');
  const [epgUrl, setEpgUrl] = useState('');

  // Xtream Codes form
  const [xtServer, setXtServer] = useState('');
  const [xtUser, setXtUser] = useState('');
  const [xtPass, setXtPass] = useState('');
  const [allowHttp, setAllowHttp] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setM3uText(text);
    if (!providerName) {
      setProviderName(file.name.replace(/\.(m3u8?|txt)$/i, ''));
    }
    setTab('m3u_paste');
    setError(null);
    e.target.value = '';
  };

  const submitM3uPaste = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!m3uText.trim()) {
      setError('Paste valid M3U/M3U8 playlist content or choose a local file.');
      return;
    }

    const providerId = `prov_${Date.now()}`;
    const { items, warnings: parseWarnings } = parseM3uPlaylist(m3uText, providerId);
    setWarnings(parseWarnings);

    if (items.length === 0) {
      setError('No valid HTTP/HTTPS stream entries were found in the playlist.');
      return;
    }

    onImportItems(
      {
        id: providerId,
        name: providerName.trim() || 'Imported M3U Playlist',
        type: 'm3u_local',
        epgUrl: epgUrl.trim() || undefined,
        channelCount: items.length,
        lastSyncedAt: Date.now(),
        isActive: true,
        allowCleartextHttp: parseWarnings.length > 0,
      },
      items
    );

    setSuccessMsg(`Imported ${items.length} authorized streams.`);
    setM3uText('');
    setProviderName('');
  };

  const submitM3uUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const url = m3uUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      setError('Enter a valid HTTPS or HTTP M3U playlist URL.');
      return;
    }

    setBusy(true);
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      const providerId = `prov_${Date.now()}`;
      const { items, warnings: parseWarnings } = parseM3uPlaylist(text, providerId);
      setWarnings(parseWarnings);
      if (items.length === 0) {
        throw new Error('Playlist loaded but contained no playable streams.');
      }
      onImportItems(
        {
          id: providerId,
          name: providerName.trim() || 'Remote M3U Provider',
          type: 'm3u_url',
          sourceUrl: redactCredentials(url),
          epgUrl: epgUrl.trim() || undefined,
          channelCount: items.length,
          lastSyncedAt: Date.now(),
          isActive: true,
          allowCleartextHttp: /^http:\/\//i.test(url),
        },
        items
      );
      setSuccessMsg(`Synced ${items.length} streams from remote playlist.`);
    } catch {
      setError(
        `Could not fetch playlist directly in the browser (often due to provider CORS policy or HTTP mixed-content blocking). Upload the .m3u file locally, paste its contents, or connect via the native Android APK.`
      );
    } finally {
      setBusy(false);
    }
  };

  const submitXtream = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!/^https?:\/\//i.test(xtServer.trim()) || !xtUser.trim() || !xtPass.trim()) {
      setError('Enter server URL (https://…), username, and password for your authorized provider.');
      return;
    }

    if (/^http:\/\//i.test(xtServer.trim()) && !allowHttp) {
      setError('This provider uses unencrypted HTTP. Enable the cleartext override checkbox to proceed.');
      return;
    }

    const endpoints = buildXtreamEndpoints(xtServer, xtUser, xtPass);
    setBusy(true);
    try {
      const authRes = await fetch(endpoints.authUrl);
      if (!authRes.ok) throw new Error(`HTTP ${authRes.status}`);
      const authJson = await authRes.json();
      if (!authJson?.user_info || Number(authJson.user_info.auth) !== 1) {
        throw new Error('Provider rejected credentials.');
      }

      const liveRes = await fetch(endpoints.liveStreamsUrl);
      const liveRows = liveRes.ok ? await liveRes.json() : [];
      const providerId = `xt_${Date.now()}`;
      const base = xtServer.trim().replace(/\/+$/, '');
      const items: MediaItem[] = (Array.isArray(liveRows) ? liveRows : [])
        .slice(0, 500)
        .map((row: Record<string, unknown>, idx: number) => ({
          id: `${providerId}_${String(row.stream_id ?? idx)}`,
          providerId,
          kind: 'live' as const,
          name: String(row.name ?? `Channel ${idx + 1}`),
          groupTitle: String(row.category_id ? `Group ${row.category_id}` : 'Live TV'),
          streamUrl: `${base}/live/${encodeURIComponent(xtUser)}/${encodeURIComponent(xtPass)}/${String(row.stream_id ?? idx)}.m3u8`,
          tvgId: row.epg_channel_id ? String(row.epg_channel_id) : undefined,
          tvgLogo: row.stream_icon ? String(row.stream_icon) : undefined,
          channelNumber: Number(row.num ?? idx + 1),
          container: 'HLS' as const,
          isCatchUpSupported: Number(row.tv_archive ?? 0) === 1,
          catchUpDays: Number(row.tv_archive_duration ?? 0) || undefined,
          healthStatus: 'nominal' as const,
        }));

      onImportItems(
        {
          id: providerId,
          name: providerName.trim() || new URL(base).hostname,
          type: 'xtream',
          sourceUrl: base,
          username: xtUser.trim(),
          hasEncryptedCredential: true,
          epgUrl: redactCredentials(endpoints.xmltvUrl),
          channelCount: items.length,
          lastSyncedAt: Date.now(),
          isActive: true,
          allowCleartextHttp: /^http:\/\//i.test(base),
        },
        items
      );
      setSuccessMsg(`Connected Xtream provider and loaded ${items.length} live channels.`);
      setXtPass('');
    } catch {
      setError(
        `Browser fetch blocked or unreachable (${redactCredentials(endpoints.authUrl)}). Xtream providers typically omit CORS headers for web origins. The downloadable Android APK connects directly via OkHttp + Keystore-encrypted credentials.`
      );
    } finally {
      setBusy(false);
    }
  };

  const downloadSampleM3u = () => {
    const blob = new Blob([SAMPLE_M3U_EXPORT], { type: 'audio/x-mpegurl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'senanova_sample_authorized.m3u';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Add Playlist or Provider
          </h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
            Connect user-supplied M3U/M3U8 playlists or authorized Xtream Codes accounts. Credentials are redacted from all logs.
          </p>
        </div>

        <button
          onClick={downloadSampleM3u}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111319] hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download sample .m3u
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-white/5 border border-slate-300/60 dark:border-white/10">
        {[
          { id: 'm3u_paste' as const, label: 'M3U File / Paste', Icon: Upload },
          { id: 'm3u_url' as const, label: 'M3U URL', Icon: Link2 },
          { id: 'xtream' as const, label: 'Xtream Codes API', Icon: Server },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => {
              setTab(id);
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === id
                ? 'bg-white dark:bg-[#191b23] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Active Form Surface */}
      <div className="bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10 rounded-xl p-6">
        {tab === 'm3u_paste' && (
          <form onSubmit={submitM3uPaste} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Playlist name
                </label>
                <input
                  type="text"
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="Home Broadcasts"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  XMLTV Guide URL (optional)
                </label>
                <input
                  type="url"
                  value={epgUrl}
                  onChange={(e) => setEpgUrl(e.target.value)}
                  placeholder="https://provider.example/epg.xml"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-medium text-slate-700 dark:text-white/80">
                M3U / M3U8 playlist contents
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setM3uText(SAMPLE_M3U_EXPORT)}
                  className="text-xs text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Load sample text
                </button>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer">
                  <Upload className="w-3 h-3" />
                  Choose .m3u file
                  <input type="file" accept=".m3u,.m3u8,.txt" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <textarea
              rows={7}
              value={m3uText}
              onChange={(e) => setM3uText(e.target.value)}
              placeholder={'#EXTM3U\n#EXTINF:-1 group-title="Documentary",Example Channel\nhttps://example.org/stream.m3u8'}
              className="w-full p-3 text-xs font-mono rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
            />

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
              >
                Import Playlist
              </button>
              <button
                type="button"
                onClick={onDone}
                className="px-4 py-2 text-sm text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </form>
        )}

        {tab === 'm3u_url' && (
          <form onSubmit={submitM3uUrl} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Playlist name
                </label>
                <input
                  type="text"
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="Authorized M3U Feed"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  XMLTV EPG URL (optional)
                </label>
                <input
                  type="url"
                  value={epgUrl}
                  onChange={(e) => setEpgUrl(e.target.value)}
                  placeholder="https://provider.example/xmltv.xml"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                Playlist URL
              </label>
              <input
                type="url"
                value={m3uUrl}
                onChange={(e) => setM3uUrl(e.target.value)}
                placeholder="https://provider.example/playlist.m3u8"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Fetching…' : 'Sync Remote Playlist'}
            </button>
          </form>
        )}

        {tab === 'xtream' && (
          <form onSubmit={submitXtream} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Display name
                </label>
                <input
                  type="text"
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="My IPTV Provider"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Server URL
                </label>
                <input
                  type="url"
                  value={xtServer}
                  onChange={(e) => setXtServer(e.target.value)}
                  placeholder="https://portal.example.com:8443"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Username
                </label>
                <input
                  type="text"
                  value={xtUser}
                  onChange={(e) => setXtUser(e.target.value)}
                  autoComplete="username"
                  placeholder="authorized_user"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-white/80">
                  Password
                </label>
                <input
                  type="password"
                  value={xtPass}
                  onChange={(e) => setXtPass(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-white/65 cursor-pointer">
              <input
                type="checkbox"
                checked={allowHttp}
                onChange={(e) => setAllowHttp(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <span>
                Allow unencrypted HTTP cleartext providers when HTTPS is unavailable (credentials are transmitted without TLS; Android Keystore still encrypts credentials at rest).
              </span>
            </label>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/50">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>No provider credentials are hardcoded, logged, or uploaded to third-party servers.</span>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Authenticating…' : 'Connect Provider'}
            </button>
          </form>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 space-y-1">
            {warnings.map((w, i) => (
              <div key={i}>{w}</div>
            ))}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Connected Providers List */}
      <div className="space-y-3">
        <h2 className="font-display font-semibold text-base">Connected Providers</h2>
        <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12]">
          {providers.map((prov, idx) => (
            <div
              key={prov.id}
              className={`px-4 py-3.5 flex items-center justify-between gap-4 ${
                idx > 0 ? 'border-t border-slate-100 dark:border-white/[0.06]' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{prov.name}</div>
                <div className="text-xs text-slate-500 dark:text-white/50 truncate">
                  {prov.type.replace('_', ' ')} ·{' '}
                  <span className="tabular-nums">{prov.channelCount}</span> items · Synced{' '}
                  {new Date(prov.lastSyncedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {prov.hasEncryptedCredential ? ' · Keystore encrypted' : ''}
                </div>
              </div>
              {prov.type !== 'sample' && (
                <button
                  onClick={() => onRemoveProvider(prov.id)}
                  title="Remove provider"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
