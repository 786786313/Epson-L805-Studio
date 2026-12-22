export type Language = 'ur' | 'en';

export type TabId = 'studio' | 'tune' | 'paper' | 'guide';

export type Orientation = 'portrait' | 'landscape';

export type FitMode = 'cover' | 'contain';

export type DpiPreset = 300 | 360 | 600;

export type ExportFormat = 'png' | 'jpeg' | 'pdf';

export interface FilterSettings {
  brightness: number; // -50 to 50
  contrast: number; // -50 to 50
  shadows: number; // -30 to 60 (positive lifts crushed matte blacks)
  highlights: number; // -50 to 30 (negative recovers bright sky/ink)
  saturation: number; // -100 to 60
  vibrance: number; // -40 to 60
  warmth: number; // -40 to 40
  sharpness: number; // 0 to 100 (luminance unsharp mask)
  clarity: number; // 0 to 60 (midtone micro-contrast)
}

export interface PrintPreset {
  id: string;
  labelUr: string;
  labelEn: string;
  descUr: string;
  descEn: string;
  filters: FilterSettings;
  isCustom?: boolean;
}

export interface PaperSize {
  id: string;
  labelUr: string;
  labelEn: string;
  subLabel: string;
  widthMm: number;
  heightMm: number;
  isPassportGrid?: boolean;
  passportCols?: number;
  passportRows?: number;
  passportPhotoWidthMm?: number;
  passportPhotoHeightMm?: number;
}

export interface LayoutSettings {
  paperId: string;
  orientation: Orientation;
  dpi: DpiPreset;
  fitMode: FitMode;
  marginMm: number;
  zoom: number;
  panX: number; // -1 to 1
  panY: number; // -1 to 1
  cutGuides: boolean;
  softProofMatte: boolean;
}

export interface SamplePhoto {
  id: string;
  labelUr: string;
  labelEn: string;
  src: string;
  aspect: 'portrait' | 'landscape';
}
