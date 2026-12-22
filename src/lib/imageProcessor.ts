import { FilterSettings, LayoutSettings, PaperSize } from '../types/print';

const MM_PER_INCH = 25.4;
const MAX_CANVAS_SIDE = 4096; // Safe mobile WebKit/Chromium ceiling
const MAX_CANVAS_PIXELS = 12_000_000; // ~12MP safe export cap

export interface ComputedDimensions {
  widthMm: number;
  heightMm: number;
  pixelWidth: number;
  pixelHeight: number;
  effectiveDpi: number;
  wasCapped: boolean;
}

export function getOrientedPaperMm(paper: PaperSize, orientation: LayoutSettings['orientation']) {
  const isNaturalLandscape = paper.widthMm > paper.heightMm;
  const shouldBeLandscape = orientation === 'landscape';
  if (isNaturalLandscape === shouldBeLandscape) {
    return { widthMm: paper.widthMm, heightMm: paper.heightMm };
  }
  return { widthMm: paper.heightMm, heightMm: paper.widthMm };
}

export function computeOutputDimensions(
  paper: PaperSize,
  layout: Pick<LayoutSettings, 'orientation' | 'dpi'>
): ComputedDimensions {
  const { widthMm, heightMm } = getOrientedPaperMm(paper, layout.orientation);
  const rawW = (widthMm / MM_PER_INCH) * layout.dpi;
  const rawH = (heightMm / MM_PER_INCH) * layout.dpi;

  let scale = 1;
  if (rawW > MAX_CANVAS_SIDE || rawH > MAX_CANVAS_SIDE) {
    scale = Math.min(scale, MAX_CANVAS_SIDE / Math.max(rawW, rawH));
  }
  if (rawW * scale * rawH * scale > MAX_CANVAS_PIXELS) {
    scale = Math.min(scale, Math.sqrt(MAX_CANVAS_PIXELS / (rawW * rawH)));
  }

  return {
    widthMm,
    heightMm,
    pixelWidth: Math.max(100, Math.round(rawW * scale)),
    pixelHeight: Math.max(100, Math.round(rawH * scale)),
    effectiveDpi: Math.round(layout.dpi * scale),
    wasCapped: scale < 0.99,
  };
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

/**
 * Applies true pixel-level Epson L805 tone curve, shadow lift, highlight recovery,
 * warmth, vibrance/saturation, midtone clarity, and luminance unsharp masking.
 */
export function applyPrintFilters(
  imageData: ImageData,
  filters: FilterSettings,
  softProofMatte = false
): ImageData {
  const { data, width, height } = imageData;
  const out = new Uint8ClampedArray(data.length);

  // Build 256-entry tone curve LUT for super-fast mobile processing
  const lut = new Uint8Array(256);
  const brightShift = filters.brightness * 1.45;
  const contrastFactor = Math.pow((100 + filters.contrast * 0.9) / 100, 1.35);
  const shadowStrength = filters.shadows / 100; // -0.3 to 0.6
  const highlightStrength = filters.highlights / 100; // -0.5 to 0.3

  for (let i = 0; i < 256; i++) {
    let v = i / 255;

    // Shadow lift (smooth toe curve affecting darker tones without washing black point)
    if (shadowStrength !== 0) {
      const shadowWeight = Math.pow(1 - v, 2.2) * (0.2 + 0.8 * Math.min(1, v * 4));
      v += shadowStrength * 0.36 * shadowWeight;
    }

    // Highlight recovery (protects bright sky/skin from blowing out or pooling ink)
    if (highlightStrength !== 0) {
      const highWeight = Math.pow(v, 2.1);
      v += highlightStrength * 0.28 * highWeight;
    }

    // Brightness shift
    v += brightShift / 255;

    // S-curve contrast around neutral midpoint
    v = (v - 0.5) * contrastFactor + 0.5;

    // Subtle matte soft-proof simulation (visualizes ink flattening on uncoated matte stock)
    if (softProofMatte) {
      v = v * 0.87 + 0.068;
    }

    lut[i] = clampByte(Math.round(v * 255));
  }

  const warmR = filters.warmth * 0.62;
  const warmB = -filters.warmth * 0.68;
  const warmG = filters.warmth * 0.08;
  const satFactor = 1 + filters.saturation / 100;
  const vibFactor = (filters.vibrance / 100) * 0.85;
  const proofSat = softProofMatte ? 0.86 : 1;

  for (let p = 0; p < data.length; p += 4) {
    let r = lut[data[p]];
    let g = lut[data[p + 1]];
    let b = lut[data[p + 2]];

    // Warmth shift
    if (filters.warmth !== 0) {
      r = clampByte(r + warmR);
      g = clampByte(g + warmG);
      b = clampByte(b + warmB);
    }

    // Saturation & skin-safe vibrance
    if (filters.saturation !== 0 || filters.vibrance !== 0 || softProofMatte) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const curSat = maxC > 0 ? (maxC - minC) / maxC : 0;
      const vibBoost = vibFactor * (1 - curSat);
      const totalSat = Math.max(0, (satFactor + vibBoost) * proofSat);

      r = clampByte(lum + (r - lum) * totalSat);
      g = clampByte(lum + (g - lum) * totalSat);
      b = clampByte(lum + (b - lum) * totalSat);
    }

    out[p] = r;
    out[p + 1] = g;
    out[p + 2] = b;
    out[p + 3] = data[p + 3];
  }

  // Luminance-based Unsharp Mask + Midtone Clarity (separable box blur -> crisp zero-color-noise detail)
  const sharpAmt = (filters.sharpness / 100) * (softProofMatte ? 0.5 : 1.15);
  const clarityAmt = (filters.clarity / 100) * (softProofMatte ? 0.4 : 0.72);

  if ((sharpAmt > 0.01 || clarityAmt > 0.01) && width > 4 && height > 4) {
    const lum = new Float32Array(width * height);
    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      lum[i] = 0.299 * out[p] + 0.587 * out[p + 1] + 0.114 * out[p + 2];
    }

    // Fine radius (1px) for Unsharp Mask sharpening
    const blurFine = sharpAmt > 0.01 ? boxBlur1DPass(lum, width, height, 1) : null;
    // Wider radius for midtone clarity
    const blurWide =
      clarityAmt > 0.01
        ? boxBlur1DPass(lum, width, height, Math.max(3, Math.min(8, Math.round(Math.min(width, height) / 140))))
        : null;

    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      let delta = 0;
      const baseL = lum[i];

      if (blurFine) {
        const hp = baseL - blurFine[i];
        // Soft threshold suppresses flat noise amplification
        const absHp = Math.abs(hp);
        if (absHp > 1.8) {
          delta += hp * sharpAmt;
        }
      }

      if (blurWide) {
        const midWeight = 1 - Math.abs(baseL / 127.5 - 1);
        delta += (baseL - blurWide[i]) * clarityAmt * (0.25 + 0.75 * midWeight);
      }

      if (delta !== 0) {
        const clampedDelta = Math.max(-42, Math.min(42, delta));
        out[p] = clampByte(out[p] + clampedDelta);
        out[p + 1] = clampByte(out[p + 1] + clampedDelta);
        out[p + 2] = clampByte(out[p + 2] + clampedDelta);
      }
    }
  }

  return new ImageData(out, width, height);
}

function boxBlur1DPass(src: Float32Array, width: number, height: number, radius: number): Float32Array {
  const temp = new Float32Array(src.length);
  const dst = new Float32Array(src.length);
  const win = radius * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = 0;
    for (let x = -radius; x <= radius; x++) {
      const cx = x < 0 ? 0 : x >= width ? width - 1 : x;
      sum += src[row + cx];
    }
    for (let x = 0; x < width; x++) {
      temp[row + x] = sum / win;
      const remX = x - radius < 0 ? 0 : x - radius;
      const addX = x + radius + 1 >= width ? width - 1 : x + radius + 1;
      sum += src[row + addX] - src[row + remX];
    }
  }

  // Vertical pass
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = -radius; y <= radius; y++) {
      const cy = y < 0 ? 0 : y >= height ? height - 1 : y;
      sum += temp[cy * width + x];
    }
    for (let y = 0; y < height; y++) {
      dst[y * width + x] = sum / win;
      const remY = y - radius < 0 ? 0 : y - radius;
      const addY = y + radius + 1 >= height ? height - 1 : y + radius + 1;
      sum += temp[addY * width + x] - temp[remY * width + x];
    }
  }

  return dst;
}

/**
 * Analyzes image histogram to compute optimal Matte paper compensation automatically.
 */
export function computeAutoMatteFilters(img: HTMLImageElement): FilterSettings {
  const sample = document.createElement('canvas');
  const maxS = 180;
  const ratio = Math.min(1, maxS / Math.max(img.naturalWidth, img.naturalHeight));
  sample.width = Math.max(16, Math.round(img.naturalWidth * ratio));
  sample.height = Math.max(16, Math.round(img.naturalHeight * ratio));
  const ctx = sample.getContext('2d');
  if (!ctx) {
    return {
      brightness: 6,
      contrast: 12,
      shadows: 24,
      highlights: -10,
      saturation: 8,
      vibrance: 18,
      warmth: 2,
      sharpness: 58,
      clarity: 22,
    };
  }

  ctx.drawImage(img, 0, 0, sample.width, sample.height);
  const { data } = ctx.getImageData(0, 0, sample.width, sample.height);

  const hist = new Uint32Array(256);
  let satSum = 0;
  const pxCount = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = Math.min(255, Math.round(0.299 * r + 0.587 * g + 0.114 * b));
    hist[lum]++;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    satSum += maxC > 0 ? (maxC - minC) / maxC : 0;
  }

  const percentile = (p: number) => {
    const target = pxCount * p;
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i;
    }
    return 255;
  };

  const p10 = percentile(0.1);
  const p50 = percentile(0.5);
  const p95 = percentile(0.95);
  const avgSat = satSum / pxCount;

  const shadows = Math.max(14, Math.min(44, Math.round(32 - p10 * 0.25)));
  const highlights = Math.max(-28, Math.min(6, Math.round((245 - p95) * 0.35 - 12)));
  const brightness = Math.max(-4, Math.min(18, Math.round((136 - p50) * 0.18 + 3)));
  const contrast = Math.max(6, Math.min(22, Math.round(14 - (p95 - p10) * 0.02)));
  const vibrance = Math.max(8, Math.min(30, Math.round((0.46 - avgSat) * 55 + 10)));

  return {
    brightness,
    contrast,
    shadows,
    highlights,
    saturation: 6,
    vibrance,
    warmth: 2,
    sharpness: 58,
    clarity: 22,
  };
}

/**
 * Draws the user's photo (or passport grid sheet) onto a target canvas
 * with exact aspect framing, margins, zoom, pan, and dashed cut guides.
 */
export function drawLayoutToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  paper: PaperSize,
  layout: LayoutSettings,
  filters: FilterSettings,
  options: { applyFilters: boolean; softProofMatte?: boolean; maxSide?: number }
) {
  const target = computeOutputDimensions(paper, layout);
  let cw = target.pixelWidth;
  let ch = target.pixelHeight;

  if (options.maxSide && Math.max(cw, ch) > options.maxSide) {
    const s = options.maxSide / Math.max(cw, ch);
    cw = Math.max(1, Math.round(cw * s));
    ch = Math.max(1, Math.round(ch * s));
  }

  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Crisp paper white canvas background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, cw, ch);

  const pxPerMmX = cw / target.widthMm;
  const pxPerMmY = ch / target.heightMm;

  const drawPhotoIntoRect = (rx: number, ry: number, rw: number, rh: number, forceCover = false) => {
    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const imgRatio = imgW / imgH;
    const boxRatio = rw / rh;
    const useCover = forceCover || layout.fitMode === 'cover';

    let drawW: number;
    let drawH: number;
    if (useCover) {
      if (imgRatio > boxRatio) {
        drawH = rh * layout.zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = rw * layout.zoom;
        drawH = drawW / imgRatio;
      }
    } else {
      if (imgRatio > boxRatio) {
        drawW = rw * layout.zoom;
        drawH = drawW / imgRatio;
      } else {
        drawH = rh * layout.zoom;
        drawW = drawH * imgRatio;
      }
    }

    const maxPanX = Math.max(0, (drawW - rw) / 2);
    const maxPanY = Math.max(0, (drawH - rh) / 2);
    const dx = rx + (rw - drawW) / 2 + layout.panX * maxPanX;
    const dy = ry + (rh - drawH) / 2 + layout.panY * maxPanY;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  };

  if (paper.isPassportGrid && paper.passportCols && paper.passportRows) {
    const isOrientedLandscape = target.widthMm > target.heightMm;
    const isNaturalLandscape = paper.widthMm > paper.heightMm;
    const swapGrid = isOrientedLandscape !== isNaturalLandscape;

    const cols = swapGrid ? paper.passportRows : paper.passportCols;
    const rows = swapGrid ? paper.passportCols : paper.passportRows;
    const photoW = (paper.passportPhotoWidthMm ?? 35) * pxPerMmX;
    const photoH = (paper.passportPhotoHeightMm ?? 45) * pxPerMmY;
    const gapMm = 2.5;
    const gapX = gapMm * pxPerMmX;
    const gapY = gapMm * pxPerMmY;

    const totalW = cols * photoW + (cols - 1) * gapX;
    const totalH = rows * photoH + (rows - 1) * gapY;
    const scaleFit = Math.min(1, (cw * 0.94) / totalW, (ch * 0.94) / totalH);

    const cellW = photoW * scaleFit;
    const cellH = photoH * scaleFit;
    const gX = gapX * scaleFit;
    const gY = gapY * scaleFit;
    const startX = (cw - (cols * cellW + (cols - 1) * gX)) / 2;
    const startY = (ch - (rows * cellH + (rows - 1) * gY)) / 2;

    // Render one filtered tile first for huge mobile speed gain
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = Math.max(8, Math.round(cellW));
    tileCanvas.height = Math.max(8, Math.round(cellH));
    const tCtx = tileCanvas.getContext('2d', { willReadFrequently: true });
    if (tCtx) {
      tCtx.imageSmoothingEnabled = true;
      tCtx.imageSmoothingQuality = 'high';
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = tileCanvas.width / tileCanvas.height;
      let drawW: number;
      let drawH: number;
      if (imgRatio > boxRatio) {
        drawH = tileCanvas.height * layout.zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = tileCanvas.width * layout.zoom;
        drawH = drawW / imgRatio;
      }
      const maxPanX = Math.max(0, (drawW - tileCanvas.width) / 2);
      const maxPanY = Math.max(0, (drawH - tileCanvas.height) / 2);
      const dx = (tileCanvas.width - drawW) / 2 + layout.panX * maxPanX;
      const dy = (tileCanvas.height - drawH) / 2 + layout.panY * maxPanY;
      tCtx.drawImage(img, dx, dy, drawW, drawH);

      if (options.applyFilters) {
        const filtered = applyPrintFilters(
          tCtx.getImageData(0, 0, tileCanvas.width, tileCanvas.height),
          filters,
          options.softProofMatte
        );
        tCtx.putImageData(filtered, 0, 0);
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (cellW + gX);
          const y = startY + r * (cellH + gY);
          ctx.drawImage(tileCanvas, x, y, cellW, cellH);

          if (layout.cutGuides) {
            ctx.save();
            ctx.strokeStyle = 'rgba(17, 22, 29, 0.35)';
            ctx.lineWidth = Math.max(1, Math.round(cw / 900));
            ctx.setLineDash([Math.max(4, cw / 180), Math.max(4, cw / 180)]);
            ctx.strokeRect(x, y, cellW, cellH);
            ctx.restore();
          }
        }
      }
    }
    return;
  }

  // Standard single photo print
  const mx = layout.fitMode === 'cover' ? 0 : layout.marginMm * pxPerMmX;
  const my = layout.fitMode === 'cover' ? 0 : layout.marginMm * pxPerMmY;
  const rw = Math.max(10, cw - mx * 2);
  const rh = Math.max(10, ch - my * 2);

  drawPhotoIntoRect(mx, my, rw, rh);

  if (options.applyFilters) {
    const imgData = ctx.getImageData(0, 0, cw, ch);
    const filtered = applyPrintFilters(imgData, filters, options.softProofMatte);
    ctx.putImageData(filtered, 0, 0);
  }
}

// CRC32 for PNG pHYs chunk
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = -1;
  for (let i = 0; i < bytes.length; i++) {
    c = (c >>> 8) ^ CRC_TABLE[(c ^ bytes[i]) & 0xff];
  }
  return (c ^ -1) >>> 0;
}

/**
 * Embeds a real PNG pHYs chunk specifying pixels-per-meter so print drivers
 * read the exact 300 / 360 / 600 DPI physical dimensions.
 */
export async function injectPngDpi(blob: Blob, dpi: number): Promise<Blob> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const ppm = Math.round(dpi / 0.0254);

  // Build pHYs chunk (length=9, type="pHYs", ppuX, ppuY, unit=1 meter, crc)
  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9, false);
  chunk[4] = 0x70; // p
  chunk[5] = 0x48; // H
  chunk[6] = 0x59; // Y
  chunk[7] = 0x73; // s
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  chunk[16] = 1; // meters
  view.setUint32(17, crc32(chunk.subarray(4, 17)), false);

  // Insert right after IHDR chunk (signature 8 bytes + IHDR length/type/data/crc 25 bytes = 33)
  const insertAt = 33;
  const out = new Uint8Array(buf.length + chunk.length);
  out.set(buf.subarray(0, insertAt), 0);
  out.set(chunk, insertAt);
  out.set(buf.subarray(insertAt), insertAt + chunk.length);

  return new Blob([out], { type: 'image/png' });
}

/**
 * Patches JPEG JFIF APP0 header density bytes so print tools detect 300 / 360 / 600 DPI.
 */
export async function injectJpegDpi(blob: Blob, dpi: number): Promise<Blob> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  // Check SOI (FF D8) and APP0 JFIF (FF E0 ... 'JFIF\0')
  if (
    buf.length > 20 &&
    buf[0] === 0xff &&
    buf[1] === 0xd8 &&
    buf[2] === 0xff &&
    buf[3] === 0xe0 &&
    buf[6] === 0x4a &&
    buf[7] === 0x46 &&
    buf[8] === 0x49 &&
    buf[9] === 0x46 &&
    buf[10] === 0x00
  ) {
    const out = new Uint8Array(buf);
    out[13] = 1; // units = dots per inch
    out[14] = (dpi >> 8) & 0xff;
    out[15] = dpi & 0xff;
    out[16] = (dpi >> 8) & 0xff;
    out[17] = dpi & 0xff;
    return new Blob([out], { type: 'image/jpeg' });
  }
  return blob;
}

/**
 * Zero-dependency single-page exact-physical-dimension PDF builder embedding JPEG stream directly.
 */
export async function buildSinglePagePdf(
  jpegBlob: Blob,
  imgWidthPx: number,
  imgHeightPx: number,
  paperWidthMm: number,
  paperHeightMm: number
): Promise<Blob> {
  const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
  const mmToPt = (mm: number) => ((mm / 25.4) * 72).toFixed(2);
  const wPt = mmToPt(paperWidthMm);
  const hPt = mmToPt(paperHeightMm);

  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let cursor = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    parts.push(b);
    cursor += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    parts.push(b);
    cursor += b.length;
  };
  const startObj = (n: number) => {
    offsets[n] = cursor;
    pushStr(`${n} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  startObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  startObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
  startObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  const xrefStart = cursor;
  pushStr('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

  const totalLen = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.length;
  }

  return new Blob([out], { type: 'application/pdf' });
}
