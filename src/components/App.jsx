'use client';
import { useState, useCallback } from 'react';

import { Icons } from './icons';
import Panel from './Panel';
import FilterCard from './FilterCard';
import Slider from './Slider';
import UploadZone from './UploadZone';
import CompareView from './CompareView';
import LoadingOverlay from './LoadingOverlay';
import ToastStack from './ToastStack';

// ── Filter data with unique gradients ──────────────────────
const FILTERS = {
  basic: [
    { id: 'none',    name: 'Asl nusxa',         css: '', grad: 'linear-gradient(145deg,#1e1b4b,#3730a3,#818cf8)', desc: 'Filtrsiz' },
    { id: 'hist',    name: 'Avto daraja',        css: 'contrast(1.1) saturate(1.05)', grad: 'linear-gradient(145deg,#0c4a6e,#0284c7,#38bdf8)', desc: 'Gistogramma tenglashtirish' },
    { id: 'clahe',   name: 'CLAHE',              css: 'contrast(1.25) brightness(1.05)', grad: 'linear-gradient(145deg,#134e4a,#0f766e,#2dd4bf)', desc: 'Moslashuvchi kontrast' },
    { id: 'sharpen', name: "O'tkirlashtirish",   css: 'contrast(1.3) brightness(1.02)', grad: 'linear-gradient(145deg,#3b0764,#7c3aed,#c4b5fd)', desc: "Chetlarni o'tkirlashtirish" },
    { id: 'denoise', name: 'Shovqin tozalash',   css: 'blur(0.4px) brightness(1.03)', grad: 'linear-gradient(145deg,#1e1a4e,#4338ca,#a5b4fc)', desc: "Gauss shovqinini yo'qotish" },
    { id: 'median',  name: 'Median',             css: 'contrast(1.05)', grad: 'linear-gradient(145deg,#1e293b,#334155,#94a3b8)', desc: 'Tuz-qalampir shovqini' },
  ],
  enhance: [
    { id: 'dehaze',  name: 'Tuman tozalash',     css: 'contrast(1.4) saturate(1.3) brightness(1.1)', grad: 'linear-gradient(145deg,#431407,#ea580c,#fdba74)', desc: "Qorong'u kanal usuli" },
    { id: 'deblur',  name: 'Xiralikni tozalash', css: 'contrast(1.5) brightness(1.02)', grad: 'linear-gradient(145deg,#052e16,#16a34a,#86efac)', desc: "Harakat xiraligini yo'qotish" },
    { id: 'clarity', name: 'Aniqlik',            css: 'contrast(1.2) saturate(1.1)', grad: 'linear-gradient(145deg,#083344,#0891b2,#67e8f9)', desc: 'Mikro-kontrast kuchaytirish' },
    { id: 'ultra',   name: 'Ultra yaxshilash',   css: 'contrast(1.35) saturate(1.2) brightness(1.08)', grad: 'linear-gradient(145deg,#4c0519,#e11d48,#f97316,#fbbf24)', desc: 'CLAHE + Unsharp + Rang' },
    { id: 'super',   name: "Super o'tkir",       css: 'contrast(1.45) brightness(1.04)', grad: 'linear-gradient(145deg,#500724,#be185d,#f472b6)', desc: 'Maksimal LAB o\'tkirlashtirish' },
    { id: 'retinex', name: 'Retinex',            css: 'contrast(1.3) saturate(1.15) brightness(1.12)', grad: 'linear-gradient(145deg,#431407,#b45309,#fcd34d)', desc: "Retinex yorug'lik tiklash" },
  ],
  artistic: [
    { id: 'gray',    name: 'Kulrang',            css: 'grayscale(1)', grad: 'linear-gradient(145deg,#111827,#374151,#9ca3af)', desc: 'Qora-oq' },
    { id: 'sepia',   name: 'Sepiya',             css: 'sepia(1)', grad: 'linear-gradient(145deg,#292524,#78350f,#d97706)', desc: 'Vintaj iliq ton' },
    { id: 'invert',  name: 'Teskari',            css: 'invert(1)', grad: 'linear-gradient(145deg,#ecfdf5,#86efac,#166534)', desc: 'Negatif ranglar' },
    { id: 'vintage', name: 'Vintaj',             css: 'sepia(0.5) contrast(1.1) brightness(0.95)', grad: 'linear-gradient(145deg,#1c0a00,#92400e,#d97706)', desc: "Iliq so'ngan ko'rinish" },
    { id: 'cool',    name: 'Salqin',             css: 'hue-rotate(200deg) saturate(1.2)', grad: 'linear-gradient(145deg,#172554,#1d4ed8,#93c5fd)', desc: "Sovuq ko'k tonlar" },
    { id: 'warm',    name: 'Issiq',              css: 'hue-rotate(-20deg) saturate(1.2) brightness(1.05)', grad: 'linear-gradient(145deg,#431407,#c2410c,#fdba74)', desc: 'Iliq oltin tonlar' },
  ],
};

const AI_MODELS = [
  // Kattalashtirish
  { id: 'esrgan4',     name: 'Ultra Aniqlik 4×',      desc: "4× o'ta yuqori aniqlikda kattalashtirish",           badge: '4×', group: 'Kattalashtirish' },
  { id: 'esrgan2',     name: 'Tez Kattalashtirish',   desc: '2× kattalashtirish, tez va sifatli',                 badge: '2×', group: 'Kattalashtirish' },
  // Yuz tiklash
  { id: 'gfpgan',      name: 'Portret Tiklash',        desc: 'Yuz aniqligini tiklash va yaxshilash',               badge: 'PT', group: 'Yuz Tiklash' },
  { id: 'codeformer',  name: "To'liq Tiklash",         desc: "Yuz va fon sifatini to'liq tiklash",                 badge: 'TT', group: 'Yuz Tiklash' },
  // Eski rasm
  { id: 'restoration', name: 'Eski Rasmni Tiklash',   desc: "Yirtiq, dog'li, eskirgan rasmlarni zamonaviy qiladi", badge: 'ER', group: 'Eski Rasm' },
  { id: 'colorize',    name: 'Ranglash',               desc: "Qora-oq rasmni to'liq rangli qiladi",                badge: '🎨', group: 'Eski Rasm' },
  // Boshqa
  { id: 'removebg',    name: 'Fonni Olib Tashlash',   desc: "Rasmdan faqat asosiy ob'ektni qoldiradi",             badge: 'FO', group: 'Boshqa' },
];

// ── Small components ──────────────────────────────────────
function TabBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, padding: '6px 4px',
      fontSize: 11, fontWeight: active ? 700 : 500,
      borderRadius: 8, border: 'none', cursor: 'pointer',
      transition: 'all 0.18s ease',
      background: active ? 'var(--color-primary)' : 'transparent',
      color: active ? '#fff' : 'var(--color-dim)',
      boxShadow: active ? '0 2px 12px rgba(139,92,246,0.4)' : 'none',
    }}>
      {label}
    </button>
  );
}

function ToggleBtn({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      padding: '9px 6px', borderRadius: 10, cursor: 'pointer',
      border: `1.5px solid ${active ? 'var(--color-primary)' : 'var(--color-line-2)'}`,
      background: active ? 'var(--color-primary-dim)' : 'var(--color-surface-3)',
      color: active ? 'var(--color-primary-soft)' : 'var(--color-dim)',
      fontSize: 11, fontWeight: 500, transition: 'all 0.15s ease',
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor='rgba(139,92,246,0.45)'; e.currentTarget.style.color='var(--color-fg)'; }}}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor='var(--color-line-2)'; e.currentTarget.style.color='var(--color-dim)'; }}}>
      {icon} {label}
    </button>
  );
}

function FormatBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, padding: '8px 4px', fontSize: 11, fontWeight: 700,
      borderRadius: 9, cursor: 'pointer', letterSpacing: '0.05em',
      border: `1.5px solid ${active ? 'var(--color-primary)' : 'var(--color-line-2)'}`,
      background: active ? 'var(--color-primary-dim)' : 'var(--color-surface-3)',
      color: active ? 'var(--color-primary-soft)' : 'var(--color-dim)',
      transition: 'all 0.15s ease',
    }}>
      {label}
    </button>
  );
}

function HeaderBtn({ icon, label, onClick, accent, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 14px', borderRadius: 9, cursor: disabled ? 'not-allowed' : 'pointer',
      border: accent ? 'none' : '1px solid var(--color-line-2)',
      background: accent ? 'linear-gradient(135deg,#8b5cf6,#6d28d9)' : 'var(--color-surface-3)',
      color: accent ? '#fff' : 'var(--color-dim)',
      fontSize: 12, fontWeight: 500, opacity: disabled ? 0.4 : 1, whiteSpace: 'nowrap',
      boxShadow: accent ? '0 2px 14px rgba(139,92,246,0.35)' : 'none',
      transition: 'all 0.15s ease',
    }}
    onMouseEnter={e => { if (!disabled && !accent) { e.currentTarget.style.borderColor='rgba(139,92,246,0.5)'; e.currentTarget.style.color='var(--color-fg)'; }}}
    onMouseLeave={e => { if (!disabled && !accent) { e.currentTarget.style.borderColor='var(--color-line-2)'; e.currentTarget.style.color='var(--color-dim)'; }}}>
      {icon} {label}
    </button>
  );
}

// ── App ─────────────────────────────────────────────────────
export default function App() {
  const [file, setFile]             = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [beforeUrl, setBeforeUrl]   = useState(null);
  const [afterUrl, setAfterUrl]     = useState(null);
  const [filterTab, setFilterTab]   = useState('basic');
  const [selFilter, setSelFilter]   = useState('none');
  const [comparePos, setComparePos] = useState(50);
  const [compareMode, setCompareMode] = useState('slider');
  const [loading, setLoading]       = useState(false);
  const [loadInfo, setLoadInfo]     = useState({ title: '', sub: '', ai: false });
  const [toasts, setToasts]         = useState([]);
  const [aiModel, setAiModel]       = useState('esrgan4');
  const [format, setFormat]         = useState('jpeg');
  const [quality, setQuality]       = useState(92);
  const [transforms, setTransforms] = useState({ flipH: false, flipV: false, rotate: 0 });
  const [adjs, setAdjs]             = useState({ brightness: 100, contrast: 100, saturation: 100, sharpness: 0 });
  const [imageDesc, setImageDesc]   = useState('');
  const [analyzing, setAnalyzing]   = useState(false);

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  const handleFile = useCallback((f) => {
    if (!f || !f.type.startsWith('image/')) { toast("Iltimos, to'g'ri rasm faylini tanlang.", 'error'); return; }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (beforeUrl)  URL.revokeObjectURL(beforeUrl);
    if (afterUrl)   URL.revokeObjectURL(afterUrl);
    const url = URL.createObjectURL(f);
    setFile(f); setPreviewUrl(url); setBeforeUrl(url);
    setAfterUrl(null); setSelFilter('none'); setComparePos(50);
    setImageDesc(''); setCompareMode('slider');
  }, [previewUrl, beforeUrl, afterUrl, toast]);

  const analyzeImage = useCallback(async () => {
    if (!file) return;
    setAnalyzing(true);
    setImageDesc('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/analyze', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const prefix = data.source === 'ai' ? '🤖 ' : '📊 ';
      setImageDesc(prefix + (data.caption || 'Tavsif topilmadi'));
    } catch (err) {
      toast('Tahlil xatosi: ' + err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  }, [file, toast]);

  const process = async () => {
    if (!file) { toast('Avval rasm yuklang.', 'error'); return; }
    setLoading(true);
    setLoadInfo({ title: 'Qayta ishlanmoqda…', sub: "Filtrlar va sozlamalar qo'llanmoqda", ai: false });
    try {
      const fd = new FormData();
      fd.append('image', file); fd.append('filter', selFilter);
      fd.append('brightness', adjs.brightness); fd.append('contrast', adjs.contrast);
      fd.append('saturation', adjs.saturation); fd.append('sharpness', adjs.sharpness);
      fd.append('flipH', transforms.flipH); fd.append('flipV', transforms.flipV);
      fd.append('rotate', transforms.rotate); fd.append('format', format); fd.append('quality', quality);
      const res = await fetch('/api/process', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await res.text());
      if (afterUrl) URL.revokeObjectURL(afterUrl);
      setAfterUrl(URL.createObjectURL(await res.blob())); setComparePos(50);
      toast('Tayyor! Taqqoslash uchun slayderni torting.', 'success');
    } catch (err) { toast('Xato: ' + err.message, 'error'); }
    finally { setLoading(false); }
  };

  const aiProcess = async () => {
    if (!file) { toast('Avval rasm yuklang.', 'error'); return; }
    setLoading(true);
    setLoadInfo({ title: 'Yaxshilanmoqda…', sub: 'Rasm qayta ishlanmoqda, biroz kuting', ai: false });
    try {
      const fd = new FormData();
      fd.append('image', file); fd.append('model', aiModel);
      const res = await fetch('/api/ai-enhance', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await res.text());
      if (afterUrl) URL.revokeObjectURL(afterUrl);
      setAfterUrl(URL.createObjectURL(await res.blob())); setComparePos(50);
      toast('Yaxshilash muvaffaqiyatli tugadi!', 'success');
    } catch (err) { toast('Xato yuz berdi: ' + err.message, 'error'); }
    finally { setLoading(false); }
  };

  const download = () => {
    if (!afterUrl) { toast('Avval rasmni qayta ishlang.', 'error'); return; }
    const a = document.createElement('a');
    a.href = afterUrl; a.download = `loyxa_output.${format}`; a.click();
  };

  const reset = () => {
    if (afterUrl) URL.revokeObjectURL(afterUrl);
    setAfterUrl(null); setComparePos(50); setSelFilter('none');
    setAdjs({ brightness: 100, contrast: 100, saturation: 100, sharpness: 0 });
    setTransforms({ flipH: false, flipV: false, rotate: 0 });
  };

  const hasImage  = !!file;
  const hasResult = !!afterUrl;
  const qualityPct = ((quality - 60) / 40) * 100;

  // ── Render ─────────────────────────────────────────────
  return (
    <>
      <div style={{ display:'flex', flexDirection:'column', height:'100vh', background:'var(--color-surface)', color:'var(--color-fg)', overflow:'hidden' }}>

        {/* ═══ Header ═══ */}
        <header style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'0 20px', height:52, flexShrink:0,
          background:'var(--color-surface-2)',
          borderBottom:'1px solid var(--color-line)',
          position:'relative',
        }}>
          {/* Subtle top accent line */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)' }} />

          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
            <div style={{
              width:30, height:30, borderRadius:8,
              background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 2px 12px rgba(139,92,246,0.5)',
            }}>
              <span style={{ color:'#fff' }}>{Icons.logo}</span>
            </div>
            <span style={{ fontWeight:800, fontSize:15, letterSpacing:'0.1em', color:'var(--color-fg)' }}>LOYXA</span>
            <span style={{
              fontSize:8, fontWeight:800, padding:'2px 7px', borderRadius:999,
              background:'linear-gradient(135deg,#8b5cf6,#06d6a0)',
              color:'#fff', letterSpacing:'0.1em',
            }}>PRO</span>
          </div>

          <div style={{ width:1, height:18, background:'var(--color-line-2)', margin:'0 4px' }} />

          {/* File info */}
          <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, overflow:'hidden' }}>
            {hasImage ? (
              <>
                <div style={{
                  width:6, height:6, borderRadius:'50%',
                  background:'var(--color-success)',
                  boxShadow:'0 0 6px var(--color-success)',
                  flexShrink:0,
                }} />
                <span style={{ fontSize:12, color:'var(--color-dim)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {file.name}
                </span>
              </>
            ) : (
              <span style={{ fontSize:12, color:'var(--color-muted)' }}>Fayl tanlanmagan</span>
            )}
          </div>

          {/* Actions */}
          {hasResult && (
            <div style={{ display:'flex', gap:8, flexShrink:0 }}>
              <HeaderBtn icon={Icons.reset}    label="Qayta o'rnatish" onClick={reset} />
              <HeaderBtn icon={Icons.download} label="Yuklab olish"    onClick={download} accent />
            </div>
          )}
        </header>

        {/* ═══ Body ═══ */}
        <div style={{ display:'flex', flex:1, overflow:'hidden' }}>

          {/* ═══ Sidebar ═══ */}
          <aside style={{
            width:308, flexShrink:0, display:'flex', flexDirection:'column',
            background:'var(--color-surface-2)',
            borderRight:'1px solid var(--color-line)',
            overflow:'hidden',
          }}>
            <div style={{ flex:1, overflowY:'auto', overflowX:'hidden', paddingBottom:20 }}>

              {/* ── Upload ── */}
              <Panel title="Rasm yuklash" icon={Icons.image} defaultOpen>
                <UploadZone file={file} onFile={handleFile} />
              </Panel>

              {/* ── Filters ── */}
              <Panel title="Filtrlar" icon={Icons.filter} defaultOpen>
                {/* Segmented tabs */}
                <div style={{
                  display:'flex', gap:2, marginBottom:10,
                  background:'var(--color-surface-3)',
                  borderRadius:10, padding:3,
                  border:'1px solid var(--color-line-2)',
                }}>
                  {[['basic','Asosiy'],['enhance','Yaxshilash'],['artistic','Badiiy']].map(([k,l]) => (
                    <TabBtn key={k} label={l} active={filterTab===k} onClick={() => setFilterTab(k)} />
                  ))}
                </div>

                {/* Filter grid */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                  {FILTERS[filterTab].map(f => (
                    <FilterCard key={f.id} filter={f} selected={selFilter===f.id} previewUrl={previewUrl} onSelect={setSelFilter} />
                  ))}
                </div>
              </Panel>

              {/* ── Adjustments ── */}
              <Panel title="Sozlamalar" icon={Icons.sliders}>
                <div style={{ paddingTop:6 }}>
                  <Slider label="Yorqinlik"    min={50}  max={150} value={adjs.brightness} onChange={v => setAdjs(a=>({...a,brightness:v}))} />
                  <Slider label="Kontrast"     min={50}  max={150} value={adjs.contrast}   onChange={v => setAdjs(a=>({...a,contrast:v}))} />
                  <Slider label="To'yinganlik" min={0}   max={200} value={adjs.saturation} onChange={v => setAdjs(a=>({...a,saturation:v}))} />
                  <Slider label="O'tkirlik"    min={0}   max={100} value={adjs.sharpness}  onChange={v => setAdjs(a=>({...a,sharpness:v}))} />
                </div>
              </Panel>

              {/* ── Transform ── */}
              <Panel title="O'zgartirish" icon={Icons.transform}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, paddingTop:6 }}>
                  <ToggleBtn icon={Icons.flipH}     label="Gor. ag'dar"  active={transforms.flipH} onClick={() => setTransforms(t=>({...t,flipH:!t.flipH}))} />
                  <ToggleBtn icon={Icons.flipV}     label="Vert. ag'dar" active={transforms.flipV} onClick={() => setTransforms(t=>({...t,flipV:!t.flipV}))} />
                  <ToggleBtn icon={Icons.rotateCW}  label="O'ng 90°"     active={false} onClick={() => setTransforms(t=>({...t,rotate:((t.rotate+90)%360+360)%360}))} />
                  <ToggleBtn icon={Icons.rotateCCW} label="Chap 90°"     active={false} onClick={() => setTransforms(t=>({...t,rotate:((t.rotate-90)%360+360)%360}))} />
                </div>
                {transforms.rotate !== 0 && (
                  <div style={{
                    marginTop:10, padding:'6px 12px', borderRadius:8,
                    background:'var(--color-accent-dim)',
                    border:'1px solid rgba(6,214,160,0.2)',
                    fontSize:11, color:'var(--color-accent-soft)', fontWeight:500,
                  }}>
                    Aylantirish: {transforms.rotate}°
                  </div>
                )}
              </Panel>

              {/* ── Output Format ── */}
              <Panel title="Chiqish formati" icon={Icons.format}>
                <div style={{ display:'flex', gap:8, marginBottom:14 }}>
                  {['jpeg','png','webp'].map(f => (
                    <FormatBtn key={f} label={f.toUpperCase()} active={format===f} onClick={() => setFormat(f)} />
                  ))}
                </div>
                {format !== 'png' && (
                  <>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <span style={{ fontSize:11, color:'var(--color-dim)', fontWeight:500 }}>Sifat</span>
                      <span style={{ fontSize:11, fontWeight:700, color:'var(--color-primary-soft)', background:'var(--color-primary-dim)', padding:'1px 8px', borderRadius:6 }}>
                        {quality}%
                      </span>
                    </div>
                    <input type="range" className="styled-slider" min={60} max={100} value={quality}
                      onChange={e => setQuality(Number(e.target.value))}
                      style={{ background:`linear-gradient(to right,var(--color-primary) 0%,var(--color-primary) ${qualityPct}%,var(--color-surface-4) ${qualityPct}%,var(--color-surface-4) 100%)` }} />
                  </>
                )}
              </Panel>

              {/* ── Process + Analyze buttons ── */}
              <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--color-line)', display:'flex', flexDirection:'column', gap:8 }}>
                <button className="btn-primary" onClick={process} disabled={!hasImage || loading}>
                  {Icons.wand} Rasmni qayta ishlash
                </button>

                {/* Tahlil tugmasi — har doim ko'rinadi */}
                <button
                  onClick={analyzeImage}
                  disabled={!hasImage || analyzing}
                  style={{
                    width:'100%', padding:'10px', borderRadius:12,
                    border:'1.5px solid rgba(6,214,160,0.3)',
                    background: (!hasImage || analyzing) ? 'var(--color-surface-3)' : 'rgba(6,214,160,0.08)',
                    color: (!hasImage || analyzing) ? 'var(--color-muted)' : 'var(--color-accent-soft)',
                    fontSize:12, fontWeight:600, cursor: (!hasImage || analyzing) ? 'not-allowed' : 'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                    transition:'all 0.15s ease',
                    opacity: !hasImage ? 0.45 : 1,
                  }}
                >
                  {analyzing ? (
                    <>
                      <span style={{ display:'inline-block', width:10, height:10, borderRadius:'50%', border:'2px solid var(--color-muted)', borderTopColor:'var(--color-accent)', animation:'spin 0.8s linear infinite' }} />
                      Tahlil qilinmoqda…
                    </>
                  ) : (
                    <>✦ Rasmni tahlil qil</>
                  )}
                </button>

                {!hasImage && (
                  <p style={{ textAlign:'center', fontSize:10, color:'var(--color-muted)', marginTop:2 }}>
                    Boshlash uchun rasm yuklang
                  </p>
                )}
              </div>

              {/* ── AI Enhancement ── */}
              <Panel title="Super Yaxshilash" icon={Icons.ai} accentColor>
                {/* Description */}
                <div style={{
                  padding:'10px 12px', borderRadius:12, marginBottom:12,
                  background:'linear-gradient(135deg,rgba(6,214,160,0.07),rgba(6,214,160,0.03))',
                  border:'1px solid rgba(6,214,160,0.15)',
                }}>
                  <p style={{ fontSize:11, color:'var(--color-accent-soft)', lineHeight:1.6, fontWeight:500 }}>
                    ✦ Yuqori aniqlikda kattalashtirish va yuz tiklash texnologiyasi.
                    Odatda 30–90 soniya davom etadi.
                  </p>
                </div>

                {/* Model list — guruhlar bilan */}
                <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:14 }}>
                  {(() => {
                    const groups = [...new Set(AI_MODELS.map(m => m.group))];
                    return groups.map(group => (
                      <div key={group}>
                        {/* Guruh sarlavhasi */}
                        <div style={{
                          fontSize:9.5, fontWeight:700, textTransform:'uppercase',
                          letterSpacing:'0.09em', color:'var(--color-muted)',
                          padding:'8px 2px 5px',
                        }}>
                          {group}
                        </div>
                        {/* Guruh modellari */}
                        <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                          {AI_MODELS.filter(m => m.group === group).map(m => {
                            const active = aiModel === m.id;
                            return (
                              <button key={m.id} onClick={() => setAiModel(m.id)} style={{
                                display:'flex', alignItems:'center', gap:10, padding:'9px 11px',
                                borderRadius:11, cursor:'pointer', textAlign:'left',
                                border:`1.5px solid ${active ? 'var(--color-accent)' : 'var(--color-line-2)'}`,
                                background: active
                                  ? 'linear-gradient(135deg,rgba(6,214,160,0.1),rgba(6,214,160,0.04))'
                                  : 'var(--color-surface-3)',
                                transition:'all 0.15s ease',
                              }}>
                                <div style={{
                                  width:28, height:28, borderRadius:7, flexShrink:0,
                                  background: active ? 'rgba(6,214,160,0.2)' : 'var(--color-surface-4)',
                                  border:`1px solid ${active ? 'rgba(6,214,160,0.35)' : 'var(--color-line-2)'}`,
                                  display:'flex', alignItems:'center', justifyContent:'center',
                                  fontSize:m.badge.length > 2 ? 14 : 10, fontWeight:800,
                                  color: active ? 'var(--color-accent-soft)' : 'var(--color-dim)',
                                  transition:'all 0.15s ease',
                                }}>
                                  {m.badge}
                                </div>
                                <div style={{ flex:1, overflow:'hidden' }}>
                                  <div style={{ fontSize:11.5, fontWeight:700, color:'var(--color-fg)', marginBottom:1 }}>{m.name}</div>
                                  <div style={{ fontSize:10, color:'var(--color-dim)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{m.desc}</div>
                                </div>
                                <div style={{
                                  width:13, height:13, borderRadius:'50%', flexShrink:0,
                                  border:`2px solid ${active ? 'var(--color-accent)' : 'var(--color-line-2)'}`,
                                  display:'flex', alignItems:'center', justifyContent:'center',
                                  transition:'all 0.15s ease',
                                }}>
                                  {active && <div style={{ width:5, height:5, borderRadius:'50%', background:'var(--color-accent)' }} />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ));
                  })()}
                </div>

                <button className="btn-accent" onClick={aiProcess} disabled={!hasImage || loading}>
                  {Icons.wand} Super Yaxshilashni boshlash
                </button>
              </Panel>

            </div>
          </aside>

          {/* ═══ Canvas ═══ */}
          <main className="canvas-bg" style={{
            flex:1, display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center',
            overflow:'hidden', padding:32, position:'relative',
          }}>

            {/* ── Canvas toolbar ── */}
            {hasImage && (
              <div style={{
                position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)',
                display: 'flex', gap: 8, zIndex: 10, alignItems: 'center',
              }}>
                {/* Solishtirish rejimi (faqat natija bo'lganda) */}
                {hasResult && (
                  <div style={{
                    display: 'flex', background: 'rgba(15,15,20,0.85)',
                    backdropFilter: 'blur(12px)', borderRadius: 10, padding: 3,
                    border: '1px solid var(--color-line-2)',
                    gap: 2,
                  }}>
                    {[
                      { id: 'slider',     label: '⇔ Slayder' },
                      { id: 'sidebyside', label: '⊟ Yon-yon' },
                    ].map(m => (
                      <button key={m.id} onClick={() => setCompareMode(m.id)} style={{
                        padding: '5px 12px', borderRadius: 7, border: 'none', cursor: 'pointer',
                        fontSize: 11, fontWeight: 600, transition: 'all 0.15s',
                        background: compareMode === m.id ? 'var(--color-primary)' : 'transparent',
                        color: compareMode === m.id ? '#fff' : 'var(--color-dim)',
                        boxShadow: compareMode === m.id ? '0 2px 8px rgba(139,92,246,0.4)' : 'none',
                      }}>
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}

              </div>
            )}

          {!hasImage ? (
              /* Empty state */
              <div style={{ textAlign:'center', animation:'fadeIn 0.5s ease', position:'relative' }}>
                {/* Background glow blob */}
                <div style={{
                  position:'absolute', left:'50%', top:'50%',
                  transform:'translate(-50%,-60%)',
                  width:320, height:320,
                  background:'radial-gradient(circle,rgba(139,92,246,0.12) 0%,transparent 70%)',
                  borderRadius:'50%', pointerEvents:'none',
                }} />

                {/* Animated ring */}
                <div style={{ position:'relative', width:120, height:120, margin:'0 auto 28px' }}>
                  {/* Outer ring */}
                  <div style={{
                    position:'absolute', inset:-16,
                    borderRadius:'50%',
                    border:'1px solid rgba(139,92,246,0.15)',
                    animation:'ring-expand 3s ease-out infinite',
                  }} />
                  {/* Middle ring */}
                  <div style={{
                    position:'absolute', inset:-8,
                    borderRadius:'50%',
                    border:'1px solid rgba(139,92,246,0.2)',
                    animation:'ring-expand 3s ease-out 0.5s infinite',
                  }} />
                  {/* Icon box */}
                  <div style={{
                    position:'relative',
                    width:120, height:120, borderRadius:28,
                    background:'linear-gradient(135deg,rgba(139,92,246,0.18),rgba(139,92,246,0.06))',
                    border:'1.5px solid rgba(139,92,246,0.25)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    animation:'float 3.5s ease-in-out infinite',
                    boxShadow:'0 0 60px rgba(139,92,246,0.2), 0 24px 48px rgba(0,0,0,0.4)',
                    backdropFilter:'blur(8px)',
                  }}>
                    <span style={{ color:'var(--color-primary-soft)', transform:'scale(2.2)' }}>
                      {Icons.upload}
                    </span>
                  </div>
                </div>

                <h2 style={{ fontSize:24, fontWeight:800, color:'var(--color-fg)', marginBottom:12, letterSpacing:'-0.02em', position:'relative', zIndex:1 }}>
                  Boshlash uchun rasm yuklang
                </h2>
                <p style={{ fontSize:13, color:'var(--color-dim)', lineHeight:1.7, maxWidth:290, margin:'0 auto 32px', position:'relative', zIndex:1 }}>
                  Yon paneldan rasm tanlang, so'ngra filtr,<br />sozlama yoki AI yaxshilash qo'llang.
                </p>

                {/* Feature pills */}
                <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', position:'relative', zIndex:1 }}>
                  {[
                    { label:'18 Filtr',            color:'rgba(139,92,246,0.15)', border:'rgba(139,92,246,0.25)', text:'var(--color-primary-soft)' },
                    { label:'Sozlamalar',           color:'rgba(6,214,160,0.08)',  border:'rgba(6,214,160,0.2)',   text:'var(--color-accent-soft)' },
                    { label:"O'zgartirish",         color:'rgba(59,130,246,0.1)',  border:'rgba(59,130,246,0.2)',  text:'#93c5fd' },
                    { label:'Kattalashtirish',      color:'rgba(249,115,22,0.1)', border:'rgba(249,115,22,0.2)',  text:'#fdba74' },
                    { label:'Yuz Tiklash',          color:'rgba(236,72,153,0.1)', border:'rgba(236,72,153,0.2)',  text:'#f9a8d4' },
                  ].map(p => (
                    <span key={p.label} style={{
                      fontSize:11, fontWeight:600, padding:'5px 14px', borderRadius:999,
                      background:p.color, border:`1px solid ${p.border}`, color:p.text,
                    }}>
                      {p.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <CompareView
                beforeUrl={beforeUrl}
                afterUrl={afterUrl}
                pos={comparePos}
                onPosChange={setComparePos}
                mode={compareMode}
              />
            )}

            {/* Rasm tavsifi paneli */}
            {imageDesc && (
              <div style={{
                position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
                maxWidth: 520, width: 'calc(100% - 48px)',
                background: 'rgba(12,12,16,0.92)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(6,214,160,0.2)',
                borderRadius: 14, padding: '10px 16px',
                display: 'flex', alignItems: 'flex-start', gap: 10,
                animation: 'fadeIn 0.3s ease',
                zIndex: 5,
              }}>
                <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>✦</span>
                <div>
                  <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-accent-soft)', letterSpacing: '0.08em', marginBottom: 3 }}>
                    RASM TAVSIFI
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--color-dim)', lineHeight: 1.5 }}>
                    {imageDesc}
                  </p>
                </div>
                <button
                  onClick={() => setImageDesc('')}
                  style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: 14, flexShrink: 0, padding: 2 }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* Watermark */}
            {hasImage && (
              <div style={{
                position:'absolute', bottom:14, right:16,
                fontSize:9.5, fontWeight:700, letterSpacing:'0.12em',
                color:'var(--color-muted)', opacity:0.5,
              }}>
                LOYXA PRO
              </div>
            )}
          </main>

        </div>
      </div>

      <LoadingOverlay visible={loading} title={loadInfo.title} subtitle={loadInfo.sub} isAi={loadInfo.ai} />
      <ToastStack toasts={toasts} />
    </>
  );
}
