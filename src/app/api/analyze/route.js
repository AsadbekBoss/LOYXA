import { NextResponse } from 'next/server';
import https from 'https';
import sharp from 'sharp';

export const runtime = 'nodejs';
export const maxDuration = 30;

const OPENROUTER_KEY = process.env.OPENROUTER_KEY;

// OpenRouter orqali vision model
const VISION_MODELS = [
  'nvidia/nemotron-nano-12b-v2-vl:free',
  'google/gemma-4-26b-a4b-it:free',
  'moonshotai/kimi-k2.6:free',
];

function openRouterRequest(model, imageB64, mimeType) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model,
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageB64}` } },
          { type: 'text', text: 'Describe what you see in this image in 1-2 sentences. Be specific about people, objects, colors, and setting.' },
        ],
      }],
      max_tokens: 120,
    });

    const req = https.request({
      hostname: 'openrouter.ai',
      path: '/api/v1/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://loyxa.app',
        'X-Title': 'LOYXA Image Analyzer',
      },
      timeout: 25000,
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.write(body);
    req.end();
  });
}

// MyMemory API orqali inglizchadan o'zbekchaga tarjima (bepul, API key kerak emas)
function translateToUzbek(englishText) {
  return new Promise((resolve) => {
    const encoded = encodeURIComponent(englishText);
    https.get(
      `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|uz`,
      { timeout: 8000 },
      (res) => {
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          try {
            const json = JSON.parse(Buffer.concat(chunks).toString());
            const translated = json.responseData?.translatedText;
            resolve(translated && translated !== englishText ? translated : englishText);
          } catch { resolve(englishText); }
        });
      }
    ).on('error', () => resolve(englishText))
     .on('timeout', function() { this.destroy(); resolve(englishText); });
  });
}

// Sharp bilan bepul tahlil (fallback)
async function analyzeWithSharp(imageBuffer) {
  const img = sharp(imageBuffer);
  const [meta, stats] = await Promise.all([img.metadata(), img.stats()]);
  const { width, height } = meta;
  const ch = stats.channels;

  const brightness = Math.round((ch[0].mean / 255) * 100);
  const isGray = ch.length >= 3
    ? Math.max(Math.abs(ch[0].mean - ch[1].mean), Math.abs(ch[1].mean - ch[2].mean), Math.abs(ch[0].mean - ch[2].mean)) < 10
    : true;

  const dominant = (() => {
    if (isGray) return 'kulrang';
    const [r, g, b] = [ch[0].mean, ch[1].mean, ch[2].mean];
    const max = Math.max(r, g, b);
    if (max === r && r > g + 25 && r > b + 25) return 'qizil';
    if (max === g && g > r + 25 && g > b + 25) return 'yashil';
    if (max === b && b > r + 25 && b > g + 25) return "ko'k";
    if (r > 180 && g > 150 && b < 80) return 'sariq';
    if (r > 150 && g < 100 && b > 150) return 'binafsha';
    return 'aralash';
  })();

  const orient = width > height ? 'gorizontal' : width < height ? 'vertikal' : 'kvadrat';
  const bright = brightness > 65 ? 'yorqin' : brightness > 38 ? "o'rta yorug'" : "qorong'u";

  return `${width}×${height} px · ${isGray ? 'qora-oq' : 'rangli'} ${orient} · ${bright} · asosiy rang: ${dominant}`;
}

export async function POST(req) {
  try {
    const form = await req.formData();
    const imgFile = form.get('image');
    if (!imgFile) return new NextResponse('Rasm topilmadi', { status: 400 });

    const rawBuf = Buffer.from(await imgFile.arrayBuffer());

    // OpenRouter bilan AI tahlil
    if (OPENROUTER_KEY) {
      try {
        const small = await sharp(rawBuf)
          .resize({ width: 768, height: 768, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 85 })
          .toBuffer();

        const b64 = small.toString('base64');

        // Modellarni navbat bilan sinash
        for (const model of VISION_MODELS) {
          try {
            const res = await openRouterRequest(model, b64, 'image/jpeg');

            if (res.status === 200) {
              const json = JSON.parse(res.body);
              const englishCaption = json.choices?.[0]?.message?.content?.trim();
              if (englishCaption) {
                console.log('OpenRouter vision success:', model);
                // O'zbekchaga tarjima
                const caption = await translateToUzbek(englishCaption);
                return NextResponse.json({ caption, source: 'ai', model });
              }
            }

            if (res.status === 429) {
              console.log(model, '- rate limited, keyingisi...');
              continue;
            }

            console.log(model, '- xato:', res.status);
          } catch (e) {
            console.log(model, '- network xato:', e.message);
          }
        }
      } catch (e) {
        console.log('OpenRouter xato:', e.message);
      }
    }

    // Fallback: Sharp
    const caption = await analyzeWithSharp(rawBuf);
    return NextResponse.json({ caption, source: 'local' });

  } catch (err) {
    console.error('analyze xatosi:', err);
    return new NextResponse(err.message, { status: 500 });
  }
}
