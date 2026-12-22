import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Globe, Image as ImageIcon, Printer, SlidersHorizontal, WifiOff } from 'lucide-react';
import { GuidePanel } from './components/GuidePanel';
import { PaperExportPanel } from './components/PaperExportPanel';
import { PreviewCanvas } from './components/PreviewCanvas';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TunePanel } from './components/TunePanel';
import {
  BUILT_IN_PRESETS,
  DEFAULT_FILTERS,
  PAPER_SIZES,
  SAMPLE_PHOTOS,
} from './data/presets';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { COPY } from './lib/i18n';
import {
  buildSinglePagePdf,
  computeAutoMatteFilters,
  computeOutputDimensions,
  drawLayoutToCanvas,
  injectJpegDpi,
  injectPngDpi,
} from './lib/imageProcessor';
import {
  ExportFormat,
  FilterSettings,
  Language,
  LayoutSettings,
  PrintPreset,
  TabId,
} from './types/print';

const STORAGE_PRESETS_KEY = 'l805_custom_presets_v1';
const STORAGE_LANG_KEY = 'l805_lang_v1';

const DEFAULT_LAYOUT: LayoutSettings = {
  paperId: '4x6',
  orientation: 'portrait',
  dpi: 360,
  fitMode: 'cover',
  marginMm: 5,
  zoom: 1,
  panX: 0,
  panY: 0,
  cutGuides: true,
  softProofMatte: false,
};

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode canvas'));
      },
      mime,
      quality
    );
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' || saved === 'ur' ? saved : 'ur';
    } catch {
      return 'ur';
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('studio');
  const [desktopPanelTab, setDesktopPanelTab] = useState<'tune' | 'paper' | 'guide'>('tune');

  const [activeSampleId, setActiveSampleId] = useState<string | null>(SAMPLE_PHOTOS[0].id);
  const [sourceUrl, setSourceUrl] = useState<string>(SAMPLE_PHOTOS[0].src);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const userBlobUrlRef = useRef<string | null>(null);

  const [filters, setFilters] = useState<FilterSettings>({ ...BUILT_IN_PRESETS[0].filters });
  const [activePresetId, setActivePresetId] = useState<string | null>(BUILT_IN_PRESETS[0].id);
  const [customPresets, setCustomPresets] = useState<PrintPreset[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [layout, setLayout] = useState<LayoutSettings>(DEFAULT_LAYOUT);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportNotice, setExportNotice] = useState<{
    type: 'ok' | 'info' | 'error';
    text: string;
  } | null>(null);

  const printCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const copy = COPY[lang];
  const paper = useMemo(
    () => PAPER_SIZES.find((p) => p.id === layout.paperId) ?? PAPER_SIZES[0],
    [layout.paperId]
  );

  // Sync HTML lang/dir attributes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage quota issues
    }
  }, [lang]);

  // Persist custom recipes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // Ignore storage quota issues
    }
  }, [customPresets]);

  // Load selected image into HTMLImageElement
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        setLoadedImg(img);
      }
    };
    img.onerror = () => {
      if (!cancelled) setLoadedImg(null);
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Cleanup user object URL on unmount
  useEffect(() => {
    return () => {
      if (userBlobUrlRef.current) URL.revokeObjectURL(userBlobUrlRef.current);
    };
  }, []);

  const handleSelectFile = useCallback((file: File) => {
    if (userBlobUrlRef.current) {
      URL.revokeObjectURL(userBlobUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    userBlobUrlRef.current = url;
    setActiveSampleId(null);
    setSourceUrl(url);
    setExportNotice(null);
    setLayout((prev) => ({ ...prev, panX: 0, panY: 0, zoom: 1 }));
  }, []);

  const handleSelectSample = useCallback((sampleId: string) => {
    const sample = SAMPLE_PHOTOS.find((s) => s.id === sampleId);
    if (!sample) return;
    if (userBlobUrlRef.current) {
      URL.revokeObjectURL(userBlobUrlRef.current);
      userBlobUrlRef.current = null;
    }
    setActiveSampleId(sample.id);
    setSourceUrl(sample.src);
    setExportNotice(null);
    setLayout((prev) => ({
      ...prev,
      orientation: sample.aspect,
      panX: 0,
      panY: 0,
      zoom: 1,
    }));
  }, []);

  const handleApplyPreset = useCallback((preset: PrintPreset) => {
    setFilters({ ...preset.filters });
    setActivePresetId(preset.id);
    setExportNotice(null);
  }, []);

  const handleChangeFilter = useCallback(
    <K extends keyof FilterSettings>(key: K, value: FilterSettings[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setActivePresetId(null);
      setExportNotice(null);
    },
    []
  );

  const handleAutoEnhance = useCallback(() => {
    if (!loadedImg) return;
    const auto = computeAutoMatteFilters(loadedImg);
    setFilters(auto);
    setActivePresetId(null);
    setExportNotice(null);
  }, [loadedImg]);

  const handleResetFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
    setActivePresetId('original');
    setExportNotice(null);
  }, []);

  const handleSaveCustomPreset = useCallback(
    (name: string) => {
      const id = `custom-${Date.now()}`;
      const newPreset: PrintPreset = {
        id,
        labelUr: name,
        labelEn: name,
        descUr: '',
        descEn: '',
        filters: { ...filters },
        isCustom: true,
      };
      setCustomPresets((prev) => [newPreset, ...prev]);
      setActivePresetId(id);
    },
    [filters]
  );

  const handleDeleteCustomPreset = useCallback((id: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
    setActivePresetId((curr) => (curr === id ? null : curr));
  }, []);

  const handleChangeLayout = useCallback(
    <K extends keyof LayoutSettings>(key: K, value: LayoutSettings[K]) => {
      setLayout((prev) => ({ ...prev, [key]: value }));
      setExportNotice(null);
    },
    []
  );

  const handlePanChange = useCallback((panX: number, panY: number) => {
    setLayout((prev) => ({ ...prev, panX, panY }));
  }, []);

  const handleResetCrop = useCallback(() => {
    setLayout((prev) => ({ ...prev, panX: 0, panY: 0, zoom: 1 }));
  }, []);

  const handleExport = useCallback(
    async (format: ExportFormat, share = false) => {
      if (!loadedImg || exportBusy) return;
      setExportBusy(true);
      setExportNotice(null);

      try {
        // Yield a frame so button state updates cleanly before heavy pixel work
        await new Promise((r) => setTimeout(r, 30));

        const dims = computeOutputDimensions(paper, layout);
        const offscreen = document.createElement('canvas');
        drawLayoutToCanvas(offscreen, loadedImg, paper, layout, filters, {
          applyFilters: true,
          softProofMatte: false, // Never bake soft-proof simulation into print output!
        });

        const baseName = `L805_${paper.id}_${dims.effectiveDpi}DPI`;
        let finalBlob: Blob;
        let filename: string;
        let mime: string;

        if (format === 'png') {
          const raw = await canvasToBlob(offscreen, 'image/png');
          finalBlob = await injectPngDpi(raw, dims.effectiveDpi);
          filename = `${baseName}.png`;
          mime = 'image/png';
        } else if (format === 'jpeg') {
          const raw = await canvasToBlob(offscreen, 'image/jpeg', 0.98);
          finalBlob = await injectJpegDpi(raw, dims.effectiveDpi);
          filename = `${baseName}.jpg`;
          mime = 'image/jpeg';
        } else {
          const rawJpeg = await canvasToBlob(offscreen, 'image/jpeg', 0.97);
          finalBlob = await buildSinglePagePdf(
            rawJpeg,
            offscreen.width,
            offscreen.height,
            dims.widthMm,
            dims.heightMm
          );
          filename = `${baseName}.pdf`;
          mime = 'application/pdf';
        }

        if (share) {
          const file = new File([finalBlob], filename, { type: mime });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: filename,
            });
            setExportNotice({ type: 'ok', text: copy.exportReady });
          } else {
            triggerDownload(finalBlob, filename);
            setExportNotice({ type: 'info', text: copy.shareUnsupported });
          }
        } else {
          triggerDownload(finalBlob, filename);
          setExportNotice({ type: 'ok', text: copy.exportReady });
        }
      } catch (err) {
        if ((err as DOMException)?.name !== 'AbortError') {
          setExportNotice({ type: 'error', text: copy.exportError });
        }
      } finally {
        setExportBusy(false);
      }
    },
    [loadedImg, exportBusy, paper, layout, filters, copy]
  );

  const handleSystemPrint = useCallback(async () => {
    if (!loadedImg || !printCanvasRef.current) return;
    setExportBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 20));
      drawLayoutToCanvas(printCanvasRef.current, loadedImg, paper, layout, filters, {
        applyFilters: true,
        softProofMatte: false,
      });
      setTimeout(() => {
        window.print();
      }, 80);
    } finally {
      setExportBusy(false);
    }
  }, [loadedImg, paper, layout, filters]);

  const panelTabs: Array<{ id: 'tune' | 'paper' | 'guide'; label: string }> = [
    { id: 'tune', label: copy.tabs.tune },
    { id: 'paper', label: copy.tabs.paper },
    { id: 'guide', label: copy.tabs.guide },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F7] text-[#11161D] pb-20 lg:pb-10">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[54px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <span className="truncate whitespace-nowrap text-base font-bold tracking-tight text-[#11161D]">
            {copy.appName}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'ur' ? 'en' : 'ur'))}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D5DCE0] bg-white px-3 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#F4F6F7]"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5 text-[#0D6E6E]" aria-hidden="true" />
              <span>{lang === 'ur' ? 'EN' : 'اردو'}</span>
            </button>
            <PWAInstallButton copy={copy} />
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Preview Column (always visible on desktop, visible on Studio/Tune/Paper tabs on mobile) */}
          <div
            className={`lg:col-span-7 xl:col-span-8 lg:sticky lg:top-[76px] ${
              activeTab === 'guide' ? 'hidden lg:block' : 'block'
            }`}
          >
            <PreviewCanvas
              img={loadedImg}
              activeSampleId={activeSampleId}
              filters={filters}
              layout={layout}
              paper={paper}
              lang={lang}
              copy={copy}
              onSelectFile={handleSelectFile}
              onSelectSample={handleSelectSample}
              onAutoEnhance={handleAutoEnhance}
              onToggleSoftProof={() =>
                handleChangeLayout('softProofMatte', !layout.softProofMatte)
              }
              onPanChange={handlePanChange}
            />
          </div>

          {/* Controls / Guide Column */}
          <div className="lg:col-span-5 xl:col-span-4">
            {/* Desktop Inline Segmented Tab Strip */}
            <div className="mb-4 hidden grid-cols-3 gap-1 rounded-xl bg-[#E7ECEF] p-1 lg:grid">
              {panelTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDesktopPanelTab(t.id)}
                  className={`min-h-[40px] whitespace-nowrap rounded-lg text-xs font-semibold transition-colors ${
                    desktopPanelTab === t.id
                      ? 'bg-white text-[#11161D] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#11161D]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Desktop Panel Content */}
            <div className="hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 lg:block">
              {desktopPanelTab === 'tune' && (
                <TunePanel
                  lang={lang}
                  copy={copy}
                  filters={filters}
                  activePresetId={activePresetId}
                  customPresets={customPresets}
                  onApplyPreset={handleApplyPreset}
                  onChangeFilter={handleChangeFilter}
                  onResetFilters={handleResetFilters}
                  onSaveCustomPreset={handleSaveCustomPreset}
                  onDeleteCustomPreset={handleDeleteCustomPreset}
                />
              )}
              {desktopPanelTab === 'paper' && (
                <PaperExportPanel
                  lang={lang}
                  copy={copy}
                  layout={layout}
                  paper={paper}
                  exportBusy={exportBusy}
                  exportNotice={exportNotice}
                  onChangeLayout={handleChangeLayout}
                  onResetCrop={handleResetCrop}
                  onExport={handleExport}
                  onSystemPrint={handleSystemPrint}
                />
              )}
              {desktopPanelTab === 'guide' && <GuidePanel copy={copy} />}
            </div>

            {/* Mobile Tab Content */}
            <div className="lg:hidden">
              {activeTab === 'studio' && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#11161D]">{copy.presetsTitle}</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('paper')}
                      className="min-h-[36px] whitespace-nowrap text-xs font-semibold text-[#0D6E6E]"
                    >
                      {copy.tabs.paper}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {BUILT_IN_PRESETS.slice(0, 4).map((preset) => {
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          className={`min-h-[48px] rounded-xl border px-3 py-2 text-start transition-colors ${
                            active
                              ? 'border-[#0D6E6E] bg-[#0D6E6E]/8 text-[#084D4D]'
                              : 'border-[#E2E8F0] bg-white text-[#11161D]'
                          }`}
                        >
                          <div className="text-xs font-semibold">
                            {lang === 'ur' ? preset.labelUr : preset.labelEn}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'tune' && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                  <TunePanel
                    lang={lang}
                    copy={copy}
                    filters={filters}
                    activePresetId={activePresetId}
                    customPresets={customPresets}
                    onApplyPreset={handleApplyPreset}
                    onChangeFilter={handleChangeFilter}
                    onResetFilters={handleResetFilters}
                    onSaveCustomPreset={handleSaveCustomPreset}
                    onDeleteCustomPreset={handleDeleteCustomPreset}
                  />
                </div>
              )}

              {activeTab === 'paper' && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                  <PaperExportPanel
                    lang={lang}
                    copy={copy}
                    layout={layout}
                    paper={paper}
                    exportBusy={exportBusy}
                    exportNotice={exportNotice}
                    onChangeLayout={handleChangeLayout}
                    onResetCrop={handleResetCrop}
                    onExport={handleExport}
                    onSystemPrint={handleSystemPrint}
                  />
                </div>
              )}

              {activeTab === 'guide' && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                  <GuidePanel copy={copy} />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E2E8F0] bg-white/94 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-[58px] grid-cols-4 items-center">
          {(
            [
              { id: 'studio', label: copy.tabs.studio, Icon: ImageIcon },
              { id: 'tune', label: copy.tabs.tune, Icon: SlidersHorizontal },
              { id: 'paper', label: copy.tabs.paper, Icon: Printer },
              { id: 'guide', label: copy.tabs.guide, Icon: BookOpen },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-[#0D6E6E]' : 'text-[#64748B]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Real Offline Mode Indicator */}
      {!isOnline && (
        <div className="fixed bottom-[72px] left-4 right-4 z-50 mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl bg-[#92400E] px-3 py-2 text-xs font-medium text-white shadow-lg lg:bottom-4">
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.offlineBanner}</span>
        </div>
      )}

      {/* Hidden High-DPI Surface for System Print */}
      <canvas id="print-output-surface" ref={printCanvasRef} className="pointer-events-none fixed -left-[9999px] top-0" />
    </div>
  );
}
