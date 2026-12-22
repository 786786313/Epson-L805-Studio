import React from 'react';
import {
  Download,
  FileText,
  Printer,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { DPI_OPTIONS, PAPER_SIZES } from '../data/presets';
import { Copy } from '../lib/i18n';
import { computeOutputDimensions } from '../lib/imageProcessor';
import { ExportFormat, Language, LayoutSettings, PaperSize } from '../types/print';

interface PaperExportPanelProps {
  lang: Language;
  copy: Copy;
  layout: LayoutSettings;
  paper: PaperSize;
  exportBusy: boolean;
  exportNotice: { type: 'ok' | 'info' | 'error'; text: string } | null;
  onChangeLayout: <K extends keyof LayoutSettings>(key: K, value: LayoutSettings[K]) => void;
  onResetCrop: () => void;
  onExport: (format: ExportFormat, share?: boolean) => void;
  onSystemPrint: () => void;
}

export const PaperExportPanel: React.FC<PaperExportPanelProps> = ({
  lang,
  copy,
  layout,
  paper,
  exportBusy,
  exportNotice,
  onChangeLayout,
  onResetCrop,
  onExport,
  onSystemPrint,
}) => {
  const dims = computeOutputDimensions(paper, layout);

  return (
    <div className="flex flex-col gap-6">
      {/* Paper Size Selection */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#11161D]">{copy.paperTitle}</h2>
        <div className="grid grid-cols-2 gap-2">
          {PAPER_SIZES.map((p) => {
            const active = p.id === layout.paperId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onChangeLayout('paperId', p.id);
                  if (p.isPassportGrid) {
                    onChangeLayout(
                      'orientation',
                      p.widthMm > p.heightMm ? 'landscape' : 'portrait'
                    );
                  }
                }}
                className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-start transition-colors ${
                  active
                    ? 'border-[#0D6E6E] bg-[#0D6E6E]/8 text-[#084D4D]'
                    : 'border-[#E2E8F0] bg-white text-[#11161D] hover:border-[#CBD5E1]'
                }`}
              >
                <span className="text-sm font-semibold">
                  {lang === 'ur' ? p.labelUr : p.labelEn}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#64748B]" dir="ltr">
                  {p.subLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Orientation */}
      <section className="border-t border-[#E2E8F0] pt-5">
        <h2 className="mb-2.5 text-sm font-semibold text-[#11161D]">{copy.orientationTitle}</h2>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#E7ECEF] p-1">
          <button
            type="button"
            onClick={() => onChangeLayout('orientation', 'portrait')}
            className={`min-h-[42px] whitespace-nowrap rounded-lg text-xs font-semibold transition-colors ${
              layout.orientation === 'portrait'
                ? 'bg-white text-[#11161D] shadow-xs'
                : 'text-[#4B5563] hover:text-[#11161D]'
            }`}
          >
            {copy.portrait}
          </button>
          <button
            type="button"
            onClick={() => onChangeLayout('orientation', 'landscape')}
            className={`min-h-[42px] whitespace-nowrap rounded-lg text-xs font-semibold transition-colors ${
              layout.orientation === 'landscape'
                ? 'bg-white text-[#11161D] shadow-xs'
                : 'text-[#4B5563] hover:text-[#11161D]'
            }`}
          >
            {copy.landscape}
          </button>
        </div>
      </section>

      {/* DPI Selector */}
      <section className="border-t border-[#E2E8F0] pt-5">
        <h2 className="mb-2.5 text-sm font-semibold text-[#11161D]">{copy.dpiTitle}</h2>
        <div className="grid grid-cols-3 gap-2">
          {DPI_OPTIONS.map((opt) => {
            const active = layout.dpi === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeLayout('dpi', opt.value)}
                className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                  active
                    ? 'border-[#0D6E6E] bg-[#0D6E6E]/8 text-[#084D4D]'
                    : 'border-[#E2E8F0] bg-white text-[#11161D] hover:border-[#CBD5E1]'
                }`}
              >
                <span className="font-mono text-sm font-bold tabular-nums" dir="ltr">
                  {opt.value}
                </span>
                <span className="mt-0.5 text-[11px] leading-tight text-[#4B5563]">
                  {lang === 'ur' ? opt.noteUr : opt.noteEn}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">
          {copy.dpiHint}
        </p>
        {dims.wasCapped && (
          <p className="mt-1.5 text-xs leading-relaxed text-[#9A3412]">
            {copy.canvasCappedNote} ({dims.pixelWidth} × {dims.pixelHeight} px · {dims.effectiveDpi} DPI)
          </p>
        )}
      </section>

      {/* Framing & Margins */}
      <section className="border-t border-[#E2E8F0] pt-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#11161D]">{copy.framingTitle}</h2>
          <button
            type="button"
            onClick={onResetCrop}
            className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-[#4B5563] hover:bg-[#ECEFF1] hover:text-[#11161D]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.resetCrop}</span>
          </button>
        </div>

        {!paper.isPassportGrid && (
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#E7ECEF] p-1">
            <button
              type="button"
              onClick={() => onChangeLayout('fitMode', 'cover')}
              className={`min-h-[40px] whitespace-nowrap rounded-lg text-xs font-semibold transition-colors ${
                layout.fitMode === 'cover'
                  ? 'bg-white text-[#11161D] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#11161D]'
              }`}
            >
              {copy.fillBorderless}
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('fitMode', 'contain')}
              className={`min-h-[40px] whitespace-nowrap rounded-lg text-xs font-semibold transition-colors ${
                layout.fitMode === 'contain'
                  ? 'bg-white text-[#11161D] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#11161D]'
              }`}
            >
              {copy.fitMargin}
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {!paper.isPassportGrid && layout.fitMode === 'contain' && (
            <label className="block">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-[#11161D]">{copy.marginLabel}</span>
                <span className="font-mono font-semibold tabular-nums text-[#0D6E6E]" dir="ltr">
                  {layout.marginMm} mm
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                min={0}
                max={15}
                step={1}
                value={layout.marginMm}
                onChange={(e) => onChangeLayout('marginMm', Number(e.target.value))}
                className="studio-slider"
              />
            </label>
          )}

          <label className="block">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-[#11161D]">{copy.zoomLabel}</span>
              <span className="font-mono font-semibold tabular-nums text-[#0D6E6E]" dir="ltr">
                {layout.zoom.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              dir="ltr"
              min={1}
              max={2.4}
              step={0.05}
              value={layout.zoom}
              onChange={(e) => onChangeLayout('zoom', Number(e.target.value))}
              className="studio-slider"
            />
          </label>

          {paper.isPassportGrid && (
            <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5">
              <span className="text-sm font-medium text-[#11161D]">{copy.cutGuides}</span>
              <input
                type="checkbox"
                checked={layout.cutGuides}
                onChange={(e) => onChangeLayout('cutGuides', e.target.checked)}
                className="h-5 w-5 accent-[#0D6E6E]"
              />
            </label>
          )}
        </div>
      </section>

      {/* Export & Share Actions */}
      <section className="border-t border-[#E2E8F0] pt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#11161D]">{copy.exportTitle}</h2>
          <span className="font-mono text-xs tabular-nums text-[#4B5563]" dir="ltr">
            {dims.pixelWidth}×{dims.pixelHeight}
          </span>
        </div>

        <button
          type="button"
          disabled={exportBusy}
          onClick={() => onExport('png', true)}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D6E6E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#084D4D] disabled:opacity-60 active:scale-[0.98]"
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{exportBusy ? copy.exporting : copy.shareToPrint}</span>
        </button>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={exportBusy}
            onClick={() => onExport('png', false)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D5DCE0] bg-white px-3 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#F4F6F7] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.downloadPng}</span>
          </button>

          <button
            type="button"
            disabled={exportBusy}
            onClick={() => onExport('jpeg', false)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D5DCE0] bg-white px-3 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#F4F6F7] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.downloadJpeg}</span>
          </button>

          <button
            type="button"
            disabled={exportBusy}
            onClick={() => onExport('pdf', false)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D5DCE0] bg-white px-3 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#F4F6F7] disabled:opacity-60"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.downloadPdf}</span>
          </button>

          <button
            type="button"
            disabled={exportBusy}
            onClick={onSystemPrint}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D5DCE0] bg-white px-3 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#F4F6F7] disabled:opacity-60"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.browserPrint}</span>
          </button>
        </div>

        {exportNotice && (
          <p
            role="status"
            className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
              exportNotice.type === 'ok'
                ? 'bg-[#0D6E6E]/10 text-[#084D4D]'
                : exportNotice.type === 'error'
                ? 'bg-red-50 text-red-700'
                : 'bg-[#ECEFF1] text-[#11161D]'
            }`}
          >
            {exportNotice.text}
          </p>
        )}
      </section>
    </div>
  );
};
