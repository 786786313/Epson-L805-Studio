import React, { useState } from 'react';
import { BookmarkPlus, RotateCcw, Trash2 } from 'lucide-react';
import { BUILT_IN_PRESETS } from '../data/presets';
import { Copy } from '../lib/i18n';
import { FilterSettings, Language, PrintPreset } from '../types/print';

interface TunePanelProps {
  lang: Language;
  copy: Copy;
  filters: FilterSettings;
  activePresetId: string | null;
  customPresets: PrintPreset[];
  onApplyPreset: (preset: PrintPreset) => void;
  onChangeFilter: <K extends keyof FilterSettings>(key: K, value: FilterSettings[K]) => void;
  onResetFilters: () => void;
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (id: string) => void;
}

const SLIDER_CONFIG: Array<{
  key: keyof FilterSettings;
  min: number;
  max: number;
}> = [
  { key: 'sharpness', min: 0, max: 100 },
  { key: 'shadows', min: -30, max: 60 },
  { key: 'clarity', min: 0, max: 60 },
  { key: 'contrast', min: -50, max: 50 },
  { key: 'brightness', min: -50, max: 50 },
  { key: 'highlights', min: -50, max: 30 },
  { key: 'vibrance', min: -40, max: 60 },
  { key: 'saturation', min: -100, max: 60 },
  { key: 'warmth', min: -40, max: 40 },
];

export const TunePanel: React.FC<TunePanelProps> = ({
  lang,
  copy,
  filters,
  activePresetId,
  customPresets,
  onApplyPreset,
  onChangeFilter,
  onResetFilters,
  onSaveCustomPreset,
  onDeleteCustomPreset,
}) => {
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [presetName, setPresetName] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed);
    setPresetName('');
    setShowSaveForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Presets Section */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#11161D]">{copy.presetsTitle}</h2>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#ECEFF1] hover:text-[#11161D]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.resetAll}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {BUILT_IN_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                  isActive
                    ? 'border-[#0D6E6E] bg-[#0D6E6E]/8 text-[#084D4D]'
                    : 'border-[#E2E8F0] bg-white text-[#11161D] hover:border-[#CBD5E1] hover:bg-[#F9FAFB]'
                }`}
              >
                <span className="text-sm font-semibold">
                  {lang === 'ur' ? preset.labelUr : preset.labelEn}
                </span>
                <span className="mt-0.5 text-xs leading-snug text-[#4B5563]">
                  {lang === 'ur' ? preset.descUr : preset.descEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Saved Recipes */}
        {customPresets.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-xs font-semibold text-[#4B5563]">
              {copy.customPresetsTitle}
            </h3>
            <div className="flex flex-col gap-1.5">
              {customPresets.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 ${
                      isActive
                        ? 'border-[#0D6E6E] bg-[#0D6E6E]/8'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className="min-h-[40px] flex-1 truncate text-start text-sm font-medium text-[#11161D]"
                    >
                      {lang === 'ur' ? preset.labelUr : preset.labelEn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomPreset(preset.id)}
                      aria-label={copy.deletePreset}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Save Recipe Control */}
        <div className="mt-3">
          {!showSaveForm ? (
            <button
              type="button"
              onClick={() => setShowSaveForm(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-dashed border-[#CBD5E1] px-3 text-xs font-medium text-[#0D6E6E] transition-colors hover:bg-[#0D6E6E]/6"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.savePreset}</span>
            </button>
          ) : (
            <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5 border border-[#E2E8F0]">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder={copy.presetNamePlaceholder}
                autoFocus
                className="min-h-[40px] flex-1 min-w-[160px] rounded-lg border border-[#D5DCE0] px-3 text-sm text-[#11161D] focus:border-[#0D6E6E] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] whitespace-nowrap rounded-lg bg-[#0D6E6E] px-4 text-xs font-semibold text-white hover:bg-[#084D4D]"
              >
                {copy.save}
              </button>
              <button
                type="button"
                onClick={() => setShowSaveForm(false)}
                className="min-h-[40px] whitespace-nowrap rounded-lg px-3 text-xs font-medium text-[#4B5563] hover:bg-[#F4F6F7]"
              >
                {copy.cancel}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Sliders Section */}
      <section className="border-t border-[#E2E8F0] pt-5">
        <div className="flex flex-col gap-3.5">
          {SLIDER_CONFIG.map(({ key, min, max }) => {
            const val = filters[key];
            return (
              <label key={key} className="block">
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#11161D]">{copy.sliders[key]}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0D6E6E]" dir="ltr">
                    {val > 0 ? `+${val}` : val}
                  </span>
                </div>
                <input
                  type="range"
                  dir="ltr"
                  min={min}
                  max={max}
                  step={1}
                  value={val}
                  onChange={(e) => onChangeFilter(key, Number(e.target.value))}
                  className="studio-slider"
                />
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
};
