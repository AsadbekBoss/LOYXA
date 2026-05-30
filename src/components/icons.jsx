const s = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Icons = {
  logo: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  upload: (
    <svg width="28" height="28" viewBox="0 0 24 24" {...s} strokeWidth="1.5">
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
    </svg>
  ),
  image: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  filter: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  ),
  sliders: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  ),
  transform: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
    </svg>
  ),
  format: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  ai: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <path d="M12 2a10 10 0 110 20 10 10 0 010-20z" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
  chevron: (
    <svg width="12" height="12" viewBox="0 0 24 24" {...s} strokeWidth="2.5">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  check: (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  download: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  reset: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
    </svg>
  ),
  wand: (
    <svg width="14" height="14" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M12.2 6.2L11 5M12.2 11.8L11 13" />
      <path d="M3 21l9-9" /><path d="M12.2 6.2l5.6 5.6" />
    </svg>
  ),
  flipH: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="7 16 12 21 17 16" /><polyline points="7 8 12 3 17 8" />
      <line x1="12" y1="21" x2="12" y2="3" />
    </svg>
  ),
  flipV: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="16 17 21 12 16 7" /><polyline points="8 17 3 12 8 7" />
      <line x1="21" y1="12" x2="3" y2="12" />
    </svg>
  ),
  rotateCW: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
    </svg>
  ),
  rotateCCW: (
    <svg width="13" height="13" viewBox="0 0 24 24" {...s} strokeWidth="2">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
    </svg>
  ),
  star: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
};
