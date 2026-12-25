import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Download,
  Copy,
  Check,
  Search,
  FolderCode,
  FileCode2,
} from 'lucide-react';
import { ANDROID_FILES_CORE, type ProjectFile } from '../data/androidProjectFilesA';
import { ANDROID_FILES_ENGINE_AND_FEATURES } from '../data/androidProjectFilesB';
import { ANDROID_FILES_GRADLE_AND_RES } from '../data/androidProjectGradleAndRes';
import { ANDROID_FILES_FEATURES } from '../data/androidProjectFeatures';

const ALL_ANDROID_FILES: ProjectFile[] = [
  ...ANDROID_FILES_CORE,
  ...ANDROID_FILES_GRADLE_AND_RES,
  ...ANDROID_FILES_ENGINE_AND_FEATURES,
  ...ANDROID_FILES_FEATURES,
];

const MODULE_LIST = [
  'All',
  ...Array.from(new Set(ALL_ANDROID_FILES.map((f) => f.module))),
];

export function AndroidProjectExplorer() {
  const [selectedModule, setSelectedModule] = useState('All');
  const [search, setSearch] = useState('');
  const [activePath, setActivePath] = useState(ALL_ANDROID_FILES[0].path);
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const visibleFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_ANDROID_FILES.filter((f) => {
      if (selectedModule !== 'All' && f.module !== selectedModule) return false;
      if (q && !`${f.path} ${f.description} ${f.phase}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedModule, search]);

  const activeFile =
    ALL_ANDROID_FILES.find((f) => f.path === activePath) || visibleFiles[0] || ALL_ANDROID_FILES[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeFile.content).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'file.kt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      ALL_ANDROID_FILES.forEach((f) => {
        zip.file(`SenaNova/${f.path}`, f.content);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SenaNova-Android-Project.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Android Kotlin Project
          </h1>
          <p className="text-sm text-slate-600 dark:text-white/60 mt-1">
            Complete 14-module Kotlin, Jetpack Compose, Compose for TV, Hilt, Room, and Media3 ExoPlayer project ({ALL_ANDROID_FILES.length} files across all modules, Gradle scripts, XML resources, and tests).
          </p>
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={zipping}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {zipping ? 'Packaging ZIP…' : 'Download Android Project (.zip)'}
        </button>
      </div>

      {/* Phase Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {[
          { p: 'Phase 1', t: 'Foundation' },
          { p: 'Phase 2', t: 'Providers' },
          { p: 'Phase 3', t: 'Mobile & TV UI' },
          { p: 'Phase 4', t: 'Media3 Player' },
          { p: 'Phase 5', t: 'EPG & Search' },
          { p: 'Phase 6', t: 'Multi-Screen' },
          { p: 'Phase 7', t: 'Tests & Build' },
        ].map(({ p, t }) => (
          <div
            key={p}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#0d0e12] border border-slate-200 dark:border-white/10"
          >
            <div className="text-[11px] font-mono-tabular text-[var(--accent)]">{p}</div>
            <div className="text-xs font-medium mt-0.5 truncate">{t}</div>
          </div>
        ))}
      </div>

      {/* Explorer Workspace */}
      <div className="grid lg:grid-cols-12 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#0d0e12] min-h-[560px]">
        {/* Left File Tree */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 flex flex-col max-h-[560px]">
          <div className="p-3 border-b border-slate-200 dark:border-white/10 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter Kotlin / Gradle files…"
                className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto stream-scroll pb-0.5">
              {MODULE_LIST.map((mod) => (
                <button
                  key={mod}
                  onClick={() => setSelectedModule(mod)}
                  className={`px-2 py-1 rounded text-[11px] font-mono whitespace-nowrap cursor-pointer ${
                    selectedModule === mod
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto stream-scroll p-2 space-y-1">
            {visibleFiles.map((f) => {
              const selected = f.path === activeFile.path;
              return (
                <button
                  key={f.path}
                  onClick={() => setActivePath(f.path)}
                  className={`w-full px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-white/[0.04] text-slate-700 dark:text-white/75'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                    <span className="text-xs font-mono truncate">{f.path.split('/').pop()}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-white/45 truncate mt-0.5 pl-5">
                    {f.module} · {f.phase}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Viewer */}
        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#090a0e]">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono font-medium truncate">
                <FolderCode className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span className="truncate">{activeFile.path}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">
                {activeFile.description}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs border border-slate-300 dark:border-white/15 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={handleDownloadSingle}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs border border-slate-300 dark:border-white/15 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                File
              </button>
            </div>
          </div>

          <pre className="flex-1 overflow-auto stream-scroll p-4 text-xs font-mono leading-relaxed bg-[#0a0b0f] text-[#e5e7eb] max-h-[500px]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
