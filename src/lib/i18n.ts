import { Language } from '../types/print';

export interface Copy {
  appName: string;
  installApp: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  close: string;
  offlineBanner: string;
  tabs: {
    studio: string;
    tune: string;
    paper: string;
    guide: string;
  };
  uploadPhoto: string;
  changePhoto: string;
  samplesLabel: string;
  beforeLabel: string;
  afterLabel: string;
  holdOriginal: string;
  softProof: string;
  autoEnhance: string;
  resetAll: string;
  presetsTitle: string;
  savePreset: string;
  presetNamePlaceholder: string;
  save: string;
  cancel: string;
  customPresetsTitle: string;
  deletePreset: string;
  exportTitle: string;
  shareToPrint: string;
  downloadPng: string;
  downloadJpeg: string;
  downloadPdf: string;
  browserPrint: string;
  exporting: string;
  exportReady: string;
  exportError: string;
  shareUnsupported: string;
  sliders: {
    brightness: string;
    contrast: string;
    shadows: string;
    highlights: string;
    saturation: string;
    vibrance: string;
    warmth: string;
    sharpness: string;
    clarity: string;
  };
  paperTitle: string;
  orientationTitle: string;
  portrait: string;
  landscape: string;
  dpiTitle: string;
  dpiHint: string;
  framingTitle: string;
  fillBorderless: string;
  fitMargin: string;
  marginLabel: string;
  zoomLabel: string;
  resetCrop: string;
  cutGuides: string;
  panHint: string;
  outputSpecs: string;
  guideTitle: string;
  guideIntro: string;
  guidePoints: Array<{ title: string; body: string }>;
  guideHonestTitle: string;
  guideHonestBody: string;
  guideAppsTitle: string;
  guideApps: Array<{ name: string; tip: string }>;
  canvasCappedNote: string;
}

export const COPY: Record<Language, Copy> = {
  ur: {
    appName: 'L805 پرنٹ اسٹوڈیو',
    installApp: 'انسٹال کریں',
    iosInstallTitle: 'آئی فون / آئی پیڈ پر انسٹال کریں',
    iosInstallStep1: 'Safari میں نیچے Share بٹن پر ٹیپ کریں۔',
    iosInstallStep2: 'اسکرول کر کے Add to Home Screen منتخب کریں۔',
    close: 'بند کریں',
    offlineBanner: 'آف لائن موڈ — تمام فلٹرز اور ایکسپورٹ فون پر کام کر رہے ہیں',
    tabs: {
      studio: 'اسٹوڈیو',
      tune: 'فلٹرز',
      paper: 'سائز / DPI',
      guide: 'پرنٹ گائیڈ',
    },
    uploadPhoto: 'تصویر منتخب کریں',
    changePhoto: 'نئی تصویر',
    samplesLabel: 'ٹیسٹ تصاویر:',
    beforeLabel: 'اصل',
    afterLabel: 'بہتر',
    holdOriginal: 'اصل دیکھیں',
    softProof: 'میٹ پیپر پری ویو',
    autoEnhance: 'آٹو میٹ انہینس',
    resetAll: 'ری سیٹ',
    presetsTitle: 'Epson L805 پرنٹ پروفائلز',
    savePreset: 'موجودہ سیٹنگ محفوظ کریں',
    presetNamePlaceholder: 'مثلاً: میری شاپ میٹ کارڈ',
    save: 'محفوظ کریں',
    cancel: 'منسوخ',
    customPresetsTitle: 'آپ کی محفوظ سیٹنگز',
    deletePreset: 'حذف کریں',
    exportTitle: 'ہائی DPI پرنٹ ایکسپورٹ',
    shareToPrint: 'پرنٹ ایپ میں شیئر کریں',
    downloadPng: 'PNG (بغیر کمی)',
    downloadJpeg: 'JPEG (98%)',
    downloadPdf: 'PDF (درست سائز)',
    browserPrint: 'براہِ راست پرنٹ',
    exporting: 'تیار ہو رہا ہے...',
    exportReady: 'ہائی DPI فائل تیار ہو گئی!',
    exportError: 'فائل بنانے میں مسئلہ پیش آیا۔ براہِ کرم دوبارہ کوشش کریں۔',
    shareUnsupported: 'آپ کے براؤزر میں ڈائریکٹ شیئر دستیاب نہیں، فائل ڈاؤنلوڈ کر دی گئی ہے تاکہ آپ پرنٹ ایپ میں کھول سکیں۔',
    sliders: {
      brightness: 'روشنی (Brightness)',
      contrast: 'کنٹراسٹ (Contrast)',
      shadows: 'سائے روشن کریں (Shadow Lift)',
      highlights: 'تیز روشنی کنٹرول (Highlights)',
      saturation: 'رنگوں کی گہرائی (Saturation)',
      vibrance: 'قدرتی نکھار (Vibrance)',
      warmth: 'گرمائش (Warmth)',
      sharpness: 'باریک شارپنس (Unsharp Mask)',
      clarity: 'مڈٹون ڈیٹیل (Clarity)',
    },
    paperTitle: 'پیپر سائز اور پاسپورٹ شیٹ',
    orientationTitle: 'رخ (Orientation)',
    portrait: 'عمودی (Portrait)',
    landscape: 'افقی (Landscape)',
    dpiTitle: 'پرنٹ ریزولوشن (DPI)',
    dpiHint: '360 DPI Epson L805 کے پرنٹ ہیڈ کے ساتھ بہترین میل کھاتا ہے اور 600 DPI میں زیادہ باریک ڈیٹیل محفوظ ہوتی ہے۔',
    framingTitle: 'کروپ اور مارجن',
    fillBorderless: 'فل (بارڈر لیس)',
    fitMargin: 'پوری تصویر',
    marginLabel: 'سفید مارجن',
    zoomLabel: 'زوم',
    resetCrop: 'کروپ ری سیٹ',
    cutGuides: 'قینچی کی کٹ لائنز',
    panHint: 'تصویر کو آگے پیچھے کرنے کے لیے ڈریگ کریں',
    outputSpecs: 'آؤٹ پٹ فائل کی تفصیل',
    guideTitle: 'بغیر کمپیوٹر بہترین میٹ پرنٹ گائیڈ',
    guideIntro: 'میٹ پیپر پر پرنٹ دھندلا یا پھیکا اس لیے لگتا ہے کیونکہ کاغذ سیاہی جذب کر لیتا ہے اور موبائل ایپس عام ڈرائیور لگاتی ہیں۔ ان آسان قدموں سے بہترین نتیجہ حاصل کریں:',
    guideHonestTitle: 'ضروری تکنیکی وضاحت',
    guideHonestBody: 'کوئی بھی تصویر یا فلٹر Epson iPrint ایپ کے اندر موجود ہارڈویئر ڈرائیور بٹن کو زبردستی تبدیل نہیں کر سکتا۔ البتہ یہ ایپ تصویر کو اصل 360/600 DPI ریزولوشن، درست DPI میٹاڈیٹا، میٹ شیڈو لفٹ اور ان شارپ ماسک شارپنس کے ساتھ تیار کرتی ہے، جس سے دھندلا پن اور پھیکے رنگ تقریباً مکمل ختم ہو جاتے ہیں۔',
    guidePoints: [
      {
        title: '1. میٹ میکسیمم پروفائل لگائیں',
        body: 'میٹ پیپر کے لیے "میٹ میکسیمم" پروفائل منتخب کریں اور "میٹ پیپر پری ویو" آن کر کے فرق دیکھیں۔ اگر چہرہ زیادہ روشن لگے تو Highlights تھوڑا کم کر دیں۔',
      },
      {
        title: '2. 360 یا 600 DPI اور PNG / PDF ایکسپورٹ',
        body: 'اسٹینڈرڈ فوٹو کے لیے 360 DPI (Epson کا اصل ہیڈ گرڈ) اور باریک ٹیکسٹ یا پاسپورٹ فوٹو کے لیے 600 DPI چنیں۔ بہترین شارپنس کے لیے PNG یا درست سائز PDF استعمال کریں۔',
      },
      {
        title: '3. موبائل پرنٹ ایپ میں صحیح سیٹنگ چنیں',
        body: 'فائل کو "پرنٹ ایپ میں شیئر کریں" کے ذریعے کھولیں۔ اگر دستیاب ہو تو NokoPrint یا PrintHand آزمائیں اور Paper Type میں Photo Quality Inkjet / Matte اور Quality میں High / Best منتخب کریں۔',
      },
      {
        title: '4. پرنٹر کی دیکھ بھال',
        body: 'اگر باریک لکیریں (banding) آئیں تو پرنٹر میں Nozzle Check اور Head Cleaning کریں، اور اصل یا معیاری 6-کلر انک استعمال کریں۔',
      },
    ],
    guideAppsTitle: 'اینڈرائیڈ پرنٹ ایپس کا موازنہ',
    guideApps: [
      {
        name: 'Epson iPrint',
        tip: 'مفت اور آفیشل، مگر میٹ پیپر اور میکسیمم موڈ محدود ہیں۔ یہاں سے 360/600 DPI "میٹ میکسیمم" فائل بھیجنے سے معیار نمایاں طور پر بہتر ہوتا ہے۔',
      },
      {
        name: 'NokoPrint',
        tip: 'اکثر Epson ماڈلز پر زیادہ پیپر ٹائپس اور ہائی کوالٹی ریزولوشن آپشنز فراہم کرتی ہے۔ PDF یا PNG ڈائریکٹ شیئر کر کے آزمائیں۔',
      },
      {
        name: 'PrintHand',
        tip: 'تفصیلی میڈیا ٹائپ اور پیپر سائز کنٹرول کے لیے مقبول موبائل پرنٹ ایپ (Wi-Fi / USB دونوں پر کام کرتی ہے)۔',
      },
    ],
    canvasCappedNote: 'موبائل میموری کی حفاظت کے لیے بڑے پیجز کو زیادہ سے زیادہ محفوظ ریزولوشن پر رینڈر کیا جاتا ہے۔',
  },
  en: {
    appName: 'L805 Print Studio',
    installApp: 'Install App',
    iosInstallTitle: 'Install on iPhone / iPad',
    iosInstallStep1: 'Tap the Share button in Safari.',
    iosInstallStep2: 'Scroll down and choose Add to Home Screen.',
    close: 'Close',
    offlineBanner: 'Offline mode — all filters and high-DPI exports work locally',
    tabs: {
      studio: 'Studio',
      tune: 'Filters',
      paper: 'Paper / DPI',
      guide: 'Print Guide',
    },
    uploadPhoto: 'Select Photo',
    changePhoto: 'New Photo',
    samplesLabel: 'Test photos:',
    beforeLabel: 'Before',
    afterLabel: 'Enhanced',
    holdOriginal: 'Hold Original',
    softProof: 'Matte Soft-Proof',
    autoEnhance: 'Auto Matte Boost',
    resetAll: 'Reset',
    presetsTitle: 'Epson L805 Print Profiles',
    savePreset: 'Save current recipe',
    presetNamePlaceholder: 'e.g. Shop Matte Card',
    save: 'Save',
    cancel: 'Cancel',
    customPresetsTitle: 'Saved Recipes',
    deletePreset: 'Delete',
    exportTitle: 'High-DPI Print Export',
    shareToPrint: 'Share to Print App',
    downloadPng: 'PNG (Lossless)',
    downloadJpeg: 'JPEG (98%)',
    downloadPdf: 'PDF (Exact Size)',
    browserPrint: 'System Print',
    exporting: 'Processing...',
    exportReady: 'High-DPI print file ready!',
    exportError: 'Could not generate print file. Please try again.',
    shareUnsupported: 'Direct file sharing is not supported in this browser, so the file was downloaded to open in your print app.',
    sliders: {
      brightness: 'Brightness',
      contrast: 'Contrast',
      shadows: 'Shadow Lift',
      highlights: 'Highlight Recovery',
      saturation: 'Saturation',
      vibrance: 'Vibrance',
      warmth: 'Warmth',
      sharpness: 'Unsharp Mask',
      clarity: 'Midtone Clarity',
    },
    paperTitle: 'Paper Size & Passport Sheet',
    orientationTitle: 'Orientation',
    portrait: 'Portrait',
    landscape: 'Landscape',
    dpiTitle: 'Output Resolution (DPI)',
    dpiHint: '360 DPI aligns with the Epson L805 Micro Piezo head ratio. 600 DPI keeps maximum fine-edge detail for text and portraits.',
    framingTitle: 'Framing & Margins',
    fillBorderless: 'Fill (Borderless)',
    fitMargin: 'Fit Whole Photo',
    marginLabel: 'White Margin',
    zoomLabel: 'Zoom',
    resetCrop: 'Reset Crop',
    cutGuides: 'Scissor Cut Guides',
    panHint: 'Drag on preview to reposition photo',
    outputSpecs: 'Output Specification',
    guideTitle: 'Mobile Matte Printing Guide (No PC)',
    guideIntro: 'Matte paper absorbs more ink than glossy stock, which can make mobile prints look flat, dark in shadows, or slightly soft. Follow these steps for visibly sharper prints:',
    guideHonestTitle: 'Honest Technical Note',
    guideHonestBody: 'No photo filter can override the hardware DPI dropdown inside Epson iPrint. What this studio does is bake proper 360/600 DPI pixel scaling, embedded DPI metadata (pHYs/JFIF), matte shadow lift, and luminance unsharp masking directly into your file—solving most of the flat, soft look.',
    guidePoints: [
      {
        title: '1. Start with Matte Maximum',
        body: 'Apply the Matte Maximum preset and toggle Matte Soft-Proof to check contrast before printing. Pull Highlights down slightly if bright areas look clipped.',
      },
      {
        title: '2. Export at 360 or 600 DPI',
        body: 'Use 360 DPI for photos (matches Epson’s native grid) and 600 DPI for fine detail, documents, or passport sheets. PNG or exact-size PDF preserves crisp edges.',
      },
      {
        title: '3. Share Directly to Your Print App',
        body: 'Tap Share to Print App and select Epson iPrint, NokoPrint, or PrintHand. Whenever offered, choose Photo Quality Inkjet / Matte and High / Best quality.',
      },
      {
        title: '4. Keep the Printhead Clean',
        body: 'If faint banding appears on matte stock, run a Nozzle Check and Head Cleaning directly from the printer or mobile utility.',
      },
    ],
    guideAppsTitle: 'Android Print App Comparison',
    guideApps: [
      {
        name: 'Epson iPrint',
        tip: 'Official and free, but limits matte paper and maximum quality toggles. Sending a pre-sharpened 360/600 DPI file greatly improves output.',
      },
      {
        name: 'NokoPrint',
        tip: 'Often exposes broader paper-type and high-resolution driver options on Epson printers over Wi-Fi or USB OTG.',
      },
      {
        name: 'PrintHand',
        tip: 'Provides detailed media and paper-size controls for Android users printing directly without a PC.',
      },
    ],
    canvasCappedNote: 'Large sheets are safely capped for mobile browser memory stability while keeping maximum sharp detail.',
  },
};
