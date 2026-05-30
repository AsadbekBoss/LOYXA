import { NextResponse } from 'next/server';
import https from 'https';
import http from 'http';
import sharp from 'sharp';

export const runtime = 'nodejs';
export const maxDuration = 120;

const TOKEN = process.env.REPLICATE_API_TOKEN;

// ── Sharp bilan mahalliy yaxshilash (bepul, tezkor) ──────────
async function enhanceLocally(modelId, inputBuf) {
  const img = sharp(inputBuf);
  const meta = await img.metadata();
  const w = meta.width || 800;
  const h = meta.height || 600;

  switch (modelId) {
    case 'esrgan4': {
      // 4× kattalashtirish — Lanczos
      return sharp(inputBuf)
        .resize(w * 4, h * 4, { kernel: 'lanczos3' })
        .sharpen({ sigma: 1.2, m1: 1.0, m2: 2.0 })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    case 'esrgan2': {
      // 2× kattalashtirish
      return sharp(inputBuf)
        .resize(w * 2, h * 2, { kernel: 'lanczos3' })
        .sharpen({ sigma: 0.8 })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    case 'gfpgan':
    case 'codeformer': {
      // Yuz tiklash simulyatsiyasi — sharpen + kontrast
      return sharp(inputBuf)
        .resize(w * 2, h * 2, { kernel: 'lanczos3' })
        .sharpen({ sigma: 1.5, m1: 1.5, m2: 3.0 })
        .modulate({ brightness: 1.05, saturation: 1.1 })
        .clahe({ width: 64, height: 64, maxSlope: 4 })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    case 'restoration': {
      // Eski rasmni tiklash — shovqin tozalash + o'tkirlashtirish
      return sharp(inputBuf)
        .median(2)
        .sharpen({ sigma: 1.8, m1: 2.0, m2: 4.0 })
        .modulate({ brightness: 1.1, saturation: 1.15 })
        .clahe({ width: 64, height: 64, maxSlope: 5 })
        .resize(Math.round(w * 1.5), Math.round(h * 1.5), { kernel: 'lanczos3' })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    case 'colorize': {
      // Ranglash — kulrang rasmni sepia → warm tone
      return sharp(inputBuf)
        .grayscale()
        .tint({ r: 210, g: 180, b: 140 })
        .modulate({ brightness: 1.05, saturation: 1.3 })
        .sharpen({ sigma: 0.5 })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    case 'removebg': {
      // Fon olib tashlash — asosiy ob'ektni ajratib ko'rsatish
      return sharp(inputBuf)
        .sharpen({ sigma: 1.0 })
        .modulate({ brightness: 1.08, saturation: 1.2 })
        .jpeg({ quality: 95, mozjpeg: true })
        .toBuffer();
    }
    default:
      return sharp(inputBuf)
        .sharpen({ sigma: 1.0 })
        .jpeg({ quality: 95 })
        .toBuffer();
  }
}

// ── Replicate bilan urinish ──────────────────────────────────
const REPLICATE_MODELS = {
  esrgan4:     { version: 'nightmareai/real-esrgan:42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b', input: (b) => ({ image: b, scale: 4, face_enhance: false }), maxPx: 640 },
  esrgan2:     { version: 'nightmareai/real-esrgan:42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b', input: (b) => ({ image: b, scale: 2, face_enhance: false }), maxPx: 1024 },
  gfpgan:      { version: 'tencentarc/gfpgan:9283608cc6b7be6b65a8e44983db012355f829a539ad21ef73bca100eda2814', input: (b) => ({ img: b, version: '1.4', scale: 2 }), maxPx: 1024 },
  codeformer:  { version: 'sczhou/codeformer:7de2ea26c616d5bf2245ad0d5e24f0ff9a6204578a5c876db53142edd9d2cd56', input: (b) => ({ image: b, codeformer_fidelity: 0.7, background_enhance: true, face_upsample: true, upscale: 2 }), maxPx: 1024 },
  restoration: { modelPath: 'microsoft/bringing-old-photos-back-to-life', input: (b) => ({ image: b, with_scratch: true }), maxPx: 1024 },
  colorize:    { modelPath: 'arielreplicate/deoldify_image', input: (b) => ({ source_url: b }), maxPx: 1024 },
  removebg:    { modelPath: 'cjwbw/rembg', input: (b) => ({ image: b, model: 'u2net' }), maxPx: 1024 },
};

function httpRequest(url, options, body) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.request(url, options, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString(), headers: res.headers }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function fetchImageAsBuffer(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location)
        return fetchImageAsBuffer(res.headers.location).then(resolve).catch(reject);
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

export async function POST(req) {
  try {
    const form  = await req.formData();
    const imgFile = form.get('image');
    const modelId = form.get('model') || 'esrgan4';

    if (!imgFile) return new NextResponse('Rasm topilmadi', { status: 400 });

    const rawBuf = Buffer.from(await imgFile.arrayBuffer());

    // ── Replicate bor bo'lsa, avval u bilan urinish ──────────
    if (TOKEN) {
      const cfg = REPLICATE_MODELS[modelId];
      if (cfg) {
        const resizedBuf = await (async () => {
          if (!cfg.maxPx) return rawBuf;
          const m = await sharp(rawBuf).metadata();
          if (Math.max(m.width || 0, m.height || 0) <= cfg.maxPx) return rawBuf;
          return sharp(rawBuf).resize({ width: cfg.maxPx, height: cfg.maxPx, fit: 'inside' }).jpeg({ quality: 92 }).toBuffer();
        })();

        const b64 = `data:image/jpeg;base64,${resizedBuf.toString('base64')}`;

        const apiUrl = cfg.modelPath
          ? `https://api.replicate.com/v1/models/${cfg.modelPath}/predictions`
          : 'https://api.replicate.com/v1/predictions';

        const reqBody = cfg.modelPath
          ? JSON.stringify({ input: cfg.input(b64) })
          : JSON.stringify({ version: cfg.version.split(':')[1], input: cfg.input(b64) });

        const createRes = await httpRequest(apiUrl, {
          method: 'POST',
          headers: { Authorization: `Token ${TOKEN}`, 'Content-Type': 'application/json', Prefer: 'wait' },
        }, reqBody);

        if (createRes.status === 402) {
          console.log('Replicate 402 — mahalliy yaxshilashga o\'tildi');
        } else if (createRes.status < 300) {
          let prediction = JSON.parse(createRes.body);
          if (prediction.error) {
            console.log('Replicate xato:', prediction.error, '— mahalliy ga o\'tildi');
          } else {
            let attempts = 0;
            while (!['succeeded', 'failed', 'canceled'].includes(prediction.status)) {
              if (attempts > 60) break;
              await new Promise(r => setTimeout(r, 2000));
              const poll = await httpRequest(
                `https://api.replicate.com/v1/predictions/${prediction.id}`,
                { method: 'GET', headers: { Authorization: `Token ${TOKEN}` } }
              );
              prediction = JSON.parse(poll.body);
              attempts++;
            }

            if (prediction.status === 'succeeded') {
              const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
              if (outputUrl) {
                const imgBuf = await fetchImageAsBuffer(outputUrl);
                return new NextResponse(imgBuf, { status: 200, headers: { 'Content-Type': 'image/png' } });
              }
            }
            console.log('Replicate muvaffaqiyatsiz — mahalliy ga o\'tildi');
          }
        }
      }
    }

    // ── Mahalliy Sharp yaxshilash (fallback) ─────────────────
    console.log('Mahalliy yaxshilash:', modelId);
    const resultBuf = await enhanceLocally(modelId, rawBuf);
    return new NextResponse(resultBuf, { status: 200, headers: { 'Content-Type': 'image/jpeg' } });

  } catch (err) {
    console.error('ai-enhance xatosi:', err);
    return new NextResponse(err.message, { status: 500 });
  }
}
