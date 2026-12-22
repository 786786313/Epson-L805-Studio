import { DpiPreset, FilterSettings, PaperSize, PrintPreset, SamplePhoto } from '../types/print';

export const DEFAULT_FILTERS: FilterSettings = {
  brightness: 0,
  contrast: 0,
  shadows: 0,
  highlights: 0,
  saturation: 0,
  vibrance: 0,
  warmth: 0,
  sharpness: 0,
  clarity: 0,
};

export const BUILT_IN_PRESETS: PrintPreset[] = [
  {
    id: 'matte-max',
    labelUr: 'میٹ میکسیمم',
    labelEn: 'Matte Maximum',
    descUr: 'میٹ پیپر پر گہرے شیڈوز کھلتا ہے اور باریک شارپنس بڑھاتا ہے',
    descEn: 'Lifts shadows, boosts midtone clarity, and sharpens for porous matte paper',
    filters: {
      brightness: 6,
      contrast: 12,
      shadows: 24,
      highlights: -10,
      saturation: 8,
      vibrance: 18,
      warmth: 2,
      sharpness: 58,
      clarity: 22,
    },
  },
  {
    id: 'matte-portrait',
    labelUr: 'میٹ پورٹریٹ',
    labelEn: 'Matte Portrait',
    descUr: 'چہرے کے قدرتی رنگ اور نرم کنٹراسٹ کے ساتھ صاف پرنٹ',
    descEn: 'Natural skin warmth, gentle shadow lift, and refined detail',
    filters: {
      brightness: 7,
      contrast: 6,
      shadows: 20,
      highlights: -8,
      saturation: 3,
      vibrance: 10,
      warmth: 6,
      sharpness: 38,
      clarity: 10,
    },
  },
  {
    id: 'photo-vivid',
    labelUr: 'فوٹو ویوڈ',
    labelEn: 'Photo Vivid',
    descUr: 'گلاسی اور سیمی گلاسی پیپر کے لیے تیز رنگ اور گہرا بلیک',
    descEn: 'Rich contrast and lively color for glossy or luster photo paper',
    filters: {
      brightness: 2,
      contrast: 16,
      shadows: 8,
      highlights: -6,
      saturation: 12,
      vibrance: 22,
      warmth: 0,
      sharpness: 44,
      clarity: 16,
    },
  },
  {
    id: 'hd-document',
    labelUr: 'ایچ ڈی ڈاکومنٹ',
    labelEn: 'HD Document',
    descUr: 'سفید بیک گراؤنڈ صاف اور ٹیکسٹ یا باریک لائنز گہری کرتا ہے',
    descEn: 'Brightens paper whites and sharpens text, cards, and fine lines',
    filters: {
      brightness: 14,
      contrast: 28,
      shadows: -6,
      highlights: 16,
      saturation: -12,
      vibrance: 0,
      warmth: -2,
      sharpness: 76,
      clarity: 30,
    },
  },
  {
    id: 'original',
    labelUr: 'اصل تصویر',
    labelEn: 'Original',
    descUr: 'بغیر کسی فلٹر کے اصل فائل کا موازنہ کریں',
    descEn: 'Unedited original photo for quick comparison',
    filters: { ...DEFAULT_FILTERS },
  },
];

export const PAPER_SIZES: PaperSize[] = [
  {
    id: '4x6',
    labelUr: '4×6 انچ',
    labelEn: '4×6 in',
    subLabel: '102 × 152 mm',
    widthMm: 101.6,
    heightMm: 152.4,
  },
  {
    id: '5x7',
    labelUr: '5×7 انچ',
    labelEn: '5×7 in',
    subLabel: '127 × 178 mm',
    widthMm: 127,
    heightMm: 177.8,
  },
  {
    id: 'a4',
    labelUr: 'A4 فل پیج',
    labelEn: 'A4 Full Page',
    subLabel: '210 × 297 mm',
    widthMm: 210,
    heightMm: 297,
  },
  {
    id: 'a5',
    labelUr: 'A5 ہاف پیج',
    labelEn: 'A5 Half Page',
    subLabel: '148 × 210 mm',
    widthMm: 148,
    heightMm: 210,
  },
  {
    id: '8x10',
    labelUr: '8×10 انچ',
    labelEn: '8×10 in',
    subLabel: '203 × 254 mm',
    widthMm: 203.2,
    heightMm: 254,
  },
  {
    id: 'passport-4x6-8',
    labelUr: 'پاسپورٹ شیٹ (8)',
    labelEn: 'Passport Sheet (8)',
    subLabel: '4×6" · 35×45 mm',
    widthMm: 152.4,
    heightMm: 101.6,
    isPassportGrid: true,
    passportCols: 4,
    passportRows: 2,
    passportPhotoWidthMm: 35,
    passportPhotoHeightMm: 45,
  },
  {
    id: 'passport-a4-25',
    labelUr: 'پاسپورٹ شیٹ (25)',
    labelEn: 'Passport Sheet (25)',
    subLabel: 'A4 · 35×45 mm',
    widthMm: 210,
    heightMm: 297,
    isPassportGrid: true,
    passportCols: 5,
    passportRows: 5,
    passportPhotoWidthMm: 35,
    passportPhotoHeightMm: 45,
  },
];

export interface DpiOption {
  value: DpiPreset;
  labelUr: string;
  labelEn: string;
  noteUr: string;
  noteEn: string;
}

export const DPI_OPTIONS: DpiOption[] = [
  {
    value: 300,
    labelUr: '300 DPI',
    labelEn: '300 DPI',
    noteUr: 'معیاری فوٹو پرنٹ',
    noteEn: 'Standard photo print',
  },
  {
    value: 360,
    labelUr: '360 DPI',
    labelEn: '360 DPI',
    noteUr: 'Epson کے لیے بہترین تناسب',
    noteEn: 'Optimal Epson head ratio',
  },
  {
    value: 600,
    labelUr: '600 DPI',
    labelEn: '600 DPI',
    noteUr: 'انتہائی باریک ڈیٹیل',
    noteEn: 'Ultra-fine detail export',
  },
];

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'roses-studio',
    labelUr: 'اسٹوڈیو فوٹو',
    labelEn: 'Studio Sample',
    src: '/src/assets/images/sample_portrait_photo_1797942636927.jpg',
    aspect: 'portrait',
  },
  {
    id: 'mountain-lake',
    labelUr: 'لینڈاسکیپ فوٹو',
    labelEn: 'Landscape Sample',
    src: '/src/assets/images/sample_landscape_photo_1797942638043.jpg',
    aspect: 'landscape',
  },
];
