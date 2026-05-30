import sharp from 'sharp';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

// ── Helpers ────────────────────────────────────────────────

// Normalize each channel independently (histogram equalization approximation)
function normalizeChannel(buf) {
  const min = Math.min(...buf);
  const max = Math.max(...buf);
  if (max === min) return buf;
  const scale = 255 / (max - min);
  return buf.map(v => Math.round((v - min) * scale));
}

// Unsharp mask using two sharp instances
async function unsharpMask(inputBuf, sigma, amount) {
  const blurred = await sharp(inputBuf).blur(sigma).raw().toBuffer({ resolveWithObject: true });
  const original = await sharp(inputBuf).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = original.info;
  const out = Buffer.allocUnsafe(width * height * channels);
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.max(0, Math.min(255, Math.round(original.data[i] + amount * (original.data[i] - blurred.data[i]))));
  }
  return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

// Simple CLAHE approximation: tile-based local histogram equalization
async function applyCLAHE(inputBuf) {
  try {
    return await sharp(inputBuf).clahe({ width: 32, height: 32, maxSlope: 3 }).toBuffer();
  } catch {
    // Fallback: just normalise if CLAHE not available
    return await sharp(inputBuf).normalise().toBuffer();
  }
}

// Dark channel prior dehazing (simplified, operates on raw pixels)
async function applyDehaze(inputBuf) {
  const { data, info } = await sharp(inputBuf).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const patchR = 7;
  const omega = 0.95;
  const t0 = 0.1;

  // Step 1: dark channel
  const dark = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minVal = 255;
      for (let py = Math.max(0, y - patchR); py <= Math.min(height - 1, y + patchR); py++) {
        for (let px = Math.max(0, x - patchR); px <= Math.min(width - 1, x + patchR); px++) {
          const idx = (py * width + px) * channels;
          minVal = Math.min(minVal, data[idx], data[idx + 1], data[idx + 2]);
        }
      }
      dark[y * width + x] = minVal / 255;
    }
  }

  // Step 2: atmospheric light (top 0.1% brightest dark channel pixels)
  const sorted = Float32Array.from(dark).sort();
  const threshold = sorted[Math.floor(0.999 * sorted.length)];
  let Ar = 0, Ag = 0, Ab = 0, cnt = 0;
  for (let i = 0; i < width * height; i++) {
    if (dark[i] >= threshold) {
      const idx = i * channels;
      Ar += data[idx]; Ag += data[idx + 1]; Ab += data[idx + 2]; cnt++;
    }
  }
  if (cnt === 0) cnt = 1;
  Ar /= cnt; Ag /= cnt; Ab /= cnt;

  // Step 3: dehaze
  const out = Buffer.allocUnsafe(width * height * channels);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const t = Math.max(t0, 1 - omega * dark[i]);
      const idx = i * channels;
      out[idx]     = Math.max(0, Math.min(255, Math.round((data[idx]     - Ar) / t + Ar)));
      out[idx + 1] = Math.max(0, Math.min(255, Math.round((data[idx + 1] - Ag) / t + Ag)));
      out[idx + 2] = Math.max(0, Math.min(255, Math.round((data[idx + 2] - Ab) / t + Ab)));
      if (channels === 4) out[idx + 3] = data[idx + 3];
    }
  }
  return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

// Ultra enhance: CLAHE + multi-scale unsharp + mild saturation boost
async function applyUltra(inputBuf) {
  let buf = await applyCLAHE(inputBuf);
  buf = await unsharpMask(buf, 0.8, 0.7);
  buf = await unsharpMask(buf, 2.0, 1.0);
  buf = await unsharpMask(buf, 4.5, 0.4);
  buf = await sharp(buf).modulate({ saturation: 1.25 }).toBuffer();
  buf = await sharp(buf).clahe({ width: 16, height: 16, maxSlope: 2 }).toBuffer();
  return buf;
}

// Retinex: single-scale (log normalization per channel)
async function applyRetinex(inputBuf) {
  const { data, info } = await sharp(inputBuf).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const blurBuf = await sharp(inputBuf).blur(30).raw().toBuffer();
  const out = Buffer.allocUnsafe(width * height * channels);
  const eps = 1;
  for (let c = 0; c < 3; c++) {
    const vals = [];
    for (let i = 0; i < width * height; i++) {
      const idx = i * channels + c;
      vals.push(Math.log(data[idx] + eps) - Math.log(blurBuf[idx] + eps));
    }
    const min = Math.min(...vals), max = Math.max(...vals);
    const range = max - min || 1;
    for (let i = 0; i < width * height; i++) {
      out[i * channels + c] = Math.round(((vals[i] - min) / range) * 255);
    }
  }
  if (channels === 4) {
    for (let i = 0; i < width * height; i++) out[i * channels + 3] = data[i * channels + 3];
  }
  return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

// ── Route handler ──────────────────────────────────────────
export async function POST(req) {
  try {
    const form = await req.formData();
    const imgFile = form.get('image');
    if (!imgFile) return new NextResponse('No image', { status: 400 });

    const filter    = form.get('filter') || 'none';
    const brightness = Number(form.get('brightness') || 100);
    const contrast   = Number(form.get('contrast')   || 100);
    const saturation = Number(form.get('saturation') || 100);
    const sharpness  = Number(form.get('sharpness')  || 0);
    const flipH     = form.get('flipH') === 'true';
    const flipV     = form.get('flipV') === 'true';
    const rotate    = Number(form.get('rotate') || 0);
    const fmt       = form.get('format') || 'jpeg';
    const quality   = Number(form.get('quality') || 92);

    const bytes = await imgFile.arrayBuffer();
    let buf = Buffer.from(bytes);

    // Apply selected filter
    switch (filter) {
      case 'hist':
        buf = await sharp(buf).normalise().toBuffer();
        break;
      case 'clahe':
        buf = await applyCLAHE(buf);
        break;
      case 'sharpen':
        buf = await sharp(buf).sharpen({ sigma: 1.5, m1: 1, m2: 2 }).toBuffer();
        break;
      case 'denoise':
        buf = await sharp(buf).blur(1.2).toBuffer();
        break;
      case 'median':
        buf = await sharp(buf).median(3).toBuffer();
        break;
      case 'dehaze':
        buf = await applyDehaze(buf);
        break;
      case 'deblur':
        buf = await unsharpMask(buf, 1.5, 2.5);
        buf = await sharp(buf).sharpen({ sigma: 2, m1: 2, m2: 3 }).toBuffer();
        break;
      case 'clarity':
        buf = await sharp(buf).normalise().clahe({ width: 32, height: 32, maxSlope: 2 }).toBuffer();
        break;
      case 'ultra':
        buf = await applyUltra(buf);
        break;
      case 'super':
        buf = await sharp(buf).normalise().toBuffer();
        buf = await unsharpMask(buf, 0.5, 1.0);
        buf = await unsharpMask(buf, 1.5, 1.5);
        buf = await unsharpMask(buf, 3.0, 0.8);
        break;
      case 'retinex':
        buf = await applyRetinex(buf);
        break;
      case 'gray':
        buf = await sharp(buf).grayscale().toBuffer();
        break;
      case 'sepia':
        buf = await sharp(buf).recomb([
          [0.393, 0.769, 0.189],
          [0.349, 0.686, 0.168],
          [0.272, 0.534, 0.131],
        ]).toBuffer();
        break;
      case 'invert':
        buf = await sharp(buf).negate().toBuffer();
        break;
      case 'vintage':
        buf = await sharp(buf).recomb([
          [0.393, 0.769, 0.189],
          [0.349, 0.686, 0.168],
          [0.272, 0.534, 0.131],
        ]).modulate({ brightness: 0.95 }).toBuffer();
        break;
      case 'cool':
        buf = await sharp(buf).modulate({ hue: 200, saturation: 1.2 }).toBuffer();
        break;
      case 'warm':
        buf = await sharp(buf).modulate({ hue: -20, saturation: 1.2, brightness: 1.05 }).toBuffer();
        break;
      default:
        break;
    }

    // Adjustments
    const bMod = brightness / 100;
    const cMod = contrast   / 100;
    const sMod = saturation / 100;

    if (bMod !== 1 || sMod !== 1) {
      buf = await sharp(buf).modulate({
        brightness: bMod,
        saturation: sMod,
      }).toBuffer();
    }
    if (cMod !== 1) {
      // linear: slope = contrast, intercept shifts to keep midpoint
      buf = await sharp(buf).linear(cMod, -(128 * cMod - 128)).toBuffer();
    }
    if (sharpness > 0) {
      const sigma = 0.5 + (sharpness / 100) * 1.5;
      const m1    = sharpness / 100 * 2;
      buf = await sharp(buf).sharpen({ sigma, m1, m2: m1 * 1.5 }).toBuffer();
    }

    // Transforms
    if (flipH) buf = await sharp(buf).flop().toBuffer();
    if (flipV) buf = await sharp(buf).flip().toBuffer();
    if (rotate !== 0) buf = await sharp(buf).rotate(rotate).toBuffer();

    // Output format
    let finalBuf;
    if (fmt === 'png') {
      finalBuf = await sharp(buf).png({ compressionLevel: 6 }).toBuffer();
    } else if (fmt === 'webp') {
      finalBuf = await sharp(buf).webp({ quality }).toBuffer();
    } else {
      finalBuf = await sharp(buf).jpeg({ quality, mozjpeg: true }).toBuffer();
    }

    const mimeMap = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
    return new NextResponse(finalBuf, {
      status: 200,
      headers: { 'Content-Type': mimeMap[fmt] || 'image/jpeg' },
    });
  } catch (err) {
    console.error('process error:', err);
    return new NextResponse(err.message || 'Processing failed', { status: 500 });
  }
}
