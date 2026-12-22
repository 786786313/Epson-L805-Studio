import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, ImagePlus, MoveHorizontal, Sparkles } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/presets';
import { Copy } from '../lib/i18n';
import { computeOutputDimensions, drawLayoutToCanvas } from '../lib/imageProcessor';
import { FilterSettings, Language, LayoutSettings, PaperSize } from '../types/print';

interface PreviewCanvasProps {
  img: HTMLImageElement | null;
  activeSampleId: string | null;
  filters: FilterSettings;
  layout: LayoutSettings;
  paper: PaperSize;
  lang: Language;
  copy: Copy;
  onSelectFile: (file: File) => void;
  onSelectSample: (sampleId: string) => void;
  onAutoEnhance: () => void;
  onToggleSoftProof: () => void;
  onPanChange: (panX: number, panY: number) => void;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  img,
  activeSampleId,
  filters,
  layout,
  paper,
  lang,
  copy,
  onSelectFile,
  onSelectSample,
  onAutoEnhance,
  onToggleSoftProof,
  onPanChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [splitPct, setSplitPct] = useState(50);
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [holdOriginal, setHoldOriginal] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const dims = computeOutputDimensions(paper, layout);
  const aspectRatio = `${dims.widthMm} / ${dims.heightMm}`;

  useEffect(() => {
    if (!img) {
      setImgFailed(true);
      return;
    }
    setImgFailed(false);
    const maxPreviewSide = 760;

    if (beforeCanvasRef.current) {
      drawLayoutToCanvas(beforeCanvasRef.current, img, paper, layout, filters, {
        applyFilters: false,
        maxSide: maxPreviewSide,
      });
    }
    if (afterCanvasRef.current) {
      drawLayoutToCanvas(afterCanvasRef.current, img, paper, layout, filters, {
        applyFilters: true,
        softProofMatte: layout.softProofMatte,
        maxSide: maxPreviewSide,
      });
    }
  }, [img, paper, layout, filters]);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  }, []);

  useEffect(() => {
    if (!draggingSplit && !panStart) return;

    const handleMove = (e: PointerEvent) => {
      if (draggingSplit) {
        updateSplitFromClientX(e.clientX);
      } else if (panStart && frameRef.current) {
        const rect = frameRef.current.getBoundingClientRect();
        const dx = (e.clientX - panStart.x) / Math.max(80, rect.width * 0.4);
        const dy = (e.clientY - panStart.y) / Math.max(80, rect.height * 0.4);
        onPanChange(
          Math.max(-1, Math.min(1, panStart.panX + dx)),
          Math.max(-1, Math.min(1, panStart.panY + dy))
        );
      }
    };
    const handleUp = () => {
      setDraggingSplit(false);
      setPanStart(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [draggingSplit, panStart, updateSplitFromClientX, onPanChange]);

  const canPan = layout.zoom > 1.02 || paper.isPassportGrid || layout.fitMode === 'cover';
  const showOriginalFull = holdOriginal;
  const clipPct = showOriginalFull ? 100 : splitPct;

  return (
    <div className="flex flex-col gap-3">
      {/* Main Paper Preview Stage */}
      <div className="relative flex items-center justify-center rounded-2xl bg-[#E7ECEF] p-3 sm:p-5 lg:min-h-[540px]">
        <div
          ref={frameRef}
          onPointerDown={(e) => {
            if (!canPan || showOriginalFull) return;
            if ((e.target as HTMLElement).dataset.role === 'split-handle') return;
            setPanStart({
              x: e.clientX,
              y: e.clientY,
              panX: layout.panX,
              panY: layout.panY,
            });
          }}
          style={{ aspectRatio }}
          className={`relative w-full max-h-[54vh] lg:max-h-[66vh] overflow-hidden rounded-sm bg-white shadow-[0_10px_30px_-10px_rgba(17,22,29,0.22)] select-none ${
            canPan ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
          dir="ltr"
        >
          {/* Enhanced Layer (base) */}
          <canvas
            ref={afterCanvasRef}
            className="absolute inset-0 h-full w-full object-contain pointer-events-none"
          />

          {/* Original Layer (clipped left side) */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - clipPct}% 0 0)` }}
          >
            <canvas
              ref={beforeCanvasRef}
              className="h-full w-full object-contain"
            />
          </div>

          {imgFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F4F6F7] p-6 text-center text-sm text-[#4B5563]">
              <ImagePlus className="h-8 w-8 text-[#0D6E6E]" />
              <span>{copy.uploadPhoto}</span>
            </div>
          )}

          {/* Before / After Corner Labels */}
          {!showOriginalFull && !imgFailed && (
            <>
              <span className="pointer-events-none absolute top-2.5 left-2.5 rounded bg-[#11161D]/72 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                {copy.beforeLabel}
              </span>
              <span className="pointer-events-none absolute top-2.5 right-2.5 rounded bg-[#0D6E6E]/88 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                {copy.afterLabel}
              </span>

              {/* Draggable Split Handle */}
              <div
                data-role="split-handle"
                role="slider"
                tabIndex={0}
                aria-label="Before and after comparison"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  setDraggingSplit(true);
                  updateSplitFromClientX(e.clientX);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setSplitPct((p) => Math.max(4, p - 4));
                  if (e.key === 'ArrowRight') setSplitPct((p) => Math.min(96, p + 4));
                }}
                style={{ left: `${splitPct}%` }}
                className="absolute inset-y-0 z-10 w-10 -translate-x-1/2 cursor-ew-resize touch-none flex items-center justify-center"
              >
                <div className="h-full w-[2px] bg-white shadow-[0_0_6px_rgba(0,0,0,0.45)]" />
                <div className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#11161D] shadow-md ring-1 ring-[#11161D]/15">
                  <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Unboxed Print Output Specs Metadata Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#4B5563]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums" dir="ltr">
          <span className="font-semibold text-[#11161D]">{dims.effectiveDpi} DPI</span>
          <span aria-hidden="true">·</span>
          <span>
            {dims.pixelWidth} × {dims.pixelHeight} px
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {Math.round(dims.widthMm)} × {Math.round(dims.heightMm)} mm
          </span>
        </div>
        {canPan && (
          <span className="text-[11px] text-[#64748B]">{copy.panHint}</span>
        )}
      </div>

      {/* Primary Quick Controls Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onSelectFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#11161D] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1F2733] active:scale-[0.98]"
        >
          <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeSampleId ? copy.uploadPhoto : copy.changePhoto}</span>
        </button>

        <button
          type="button"
          onClick={onAutoEnhance}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0D6E6E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#084D4D] active:scale-[0.98]"
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.autoEnhance}</span>
        </button>
      </div>

      {/* Secondary Toggle Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => setHoldOriginal(true)}
            onPointerUp={() => setHoldOriginal(false)}
            onPointerLeave={() => setHoldOriginal(false)}
            onPointerCancel={() => setHoldOriginal(false)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              holdOriginal
                ? 'border-[#11161D] bg-[#11161D] text-white'
                : 'border-[#D5DCE0] bg-white text-[#11161D] hover:bg-[#F4F6F7]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.holdOriginal}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSoftProof}
            aria-pressed={layout.softProofMatte}
            className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              layout.softProofMatte
                ? 'border-[#0D6E6E] bg-[#0D6E6E]/10 text-[#084D4D]'
                : 'border-[#D5DCE0] bg-white text-[#4B5563] hover:bg-[#F4F6F7]'
            }`}
          >
            <span>{copy.softProof}</span>
          </button>
        </div>

        {/* Sample Switcher */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#64748B]">{copy.samplesLabel}</span>
          {SAMPLE_PHOTOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSample(s.id)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-colors ${
                activeSampleId === s.id
                  ? 'bg-[#E2E8F0] text-[#11161D]'
                  : 'text-[#4B5563] hover:bg-[#ECEFF1] hover:text-[#11161D]'
              }`}
            >
              {lang === 'ur' ? s.labelUr : s.labelEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
