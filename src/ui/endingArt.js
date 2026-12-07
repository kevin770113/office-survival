const INK = '#4A3728';
const SHIRT = '#93C5FD';
const TIE = '#EF4444';

/**
 * Dynamic comic protagonist portrait whose expression & aura evolve with stress (0-100%)
 */
export function renderProtagonistPortrait(stress = 15) {
  if (stress >= 70) {
    // 70-99%: Dead eyes, red vein, soul floating out!
    return `
      <svg viewBox="0 0 80 80" class="portrait-svg portrait-panic" aria-label="快崩潰的社畜">
        <rect width="80" height="80" rx="16" fill="#FEE2E2"/>
        <!-- Little floating soul -->
        <path class="soul-float" d="M62 12 Q68 12 68 20 Q68 26 62 28 Q56 26 56 20 Q56 12 62 12 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2" opacity="0.9"/>
        <!-- Body -->
        <path d="M16 80 Q18 58 40 58 Q62 58 64 80 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="3"/>
        <path d="M40 58 L46 72 L40 78 L34 72 Z" fill="${TIE}" stroke="${INK}" stroke-width="2.2"/>
        <!-- Head -->
        <circle cx="40" cy="36" r="20" fill="#FDE6D2" stroke="${INK}" stroke-width="3"/>
        <path d="M20 34 Q22 14 40 16 Q58 14 60 34 Q50 22 40 24 Q30 22 20 34 Z" fill="#3F3F46" stroke="${INK}" stroke-width="2.6"/>
        <!-- Red stress vein -->
        <path d="M51 22 L54 25 M57 22 L54 25 M51 28 L54 25 M57 28 L54 25" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Heavy dark circles & spiral/wide crazy eyes -->
        <ellipse cx="32" cy="40" rx="6" ry="3" fill="#94A3B8" opacity="0.65"/>
        <ellipse cx="48" cy="40" rx="6" ry="3" fill="#94A3B8" opacity="0.65"/>
        <circle cx="32" cy="36" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <circle cx="32" cy="36" r="1.5" fill="${INK}"/>
        <circle cx="48" cy="36" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <circle cx="48" cy="36" r="1.5" fill="${INK}"/>
        <path d="M32 48 Q40 43 48 48" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
  }

  if (stress >= 40) {
    // 40-69%: Dark circles + sweat drop
    return `
      <svg viewBox="0 0 80 80" class="portrait-svg" aria-label="焦慮社畜">
        <rect width="80" height="80" rx="16" fill="#FEF3C7"/>
        <path d="M16 80 Q18 58 40 58 Q62 58 64 80 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="3"/>
        <path d="M40 58 L46 72 L40 78 L34 72 Z" fill="${TIE}" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="40" cy="36" r="20" fill="#FDE6D2" stroke="${INK}" stroke-width="3"/>
        <path d="M20 34 Q22 14 40 16 Q58 14 60 34 Q50 22 40 24 Q30 22 20 34 Z" fill="#3F3F46" stroke="${INK}" stroke-width="2.6"/>
        <!-- Sweat drop -->
        <path d="M58 26 Q62 32 58 35 Q54 32 58 26 Z" fill="#38BDF8" stroke="${INK}" stroke-width="1.8"/>
        <path d="M28 40 Q32 42 36 40 M44 40 Q48 42 52 40" stroke="#94A3B8" stroke-width="2.2" fill="none"/>
        <circle cx="32" cy="36" r="2.6" fill="${INK}"/>
        <circle cx="48" cy="36" r="2.6" fill="${INK}"/>
        <line x1="34" y1="47" x2="46" y2="47" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
  }

  // 0-39%: Calm polite corporate smile
  return `
    <svg viewBox="0 0 80 80" class="portrait-svg" aria-label="淡定社畜">
      <rect width="80" height="80" rx="16" fill="#EFF6FF"/>
      <path d="M16 80 Q18 58 40 58 Q62 58 64 80 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="3"/>
      <path d="M40 58 L45 72 L40 78 L35 72 Z" fill="${TIE}" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="40" cy="36" r="20" fill="#FDE6D2" stroke="${INK}" stroke-width="3"/>
      <path d="M20 34 Q22 14 40 16 Q58 14 60 34 Q50 22 40 24 Q30 22 20 34 Z" fill="#3F3F46" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="32" cy="36" r="2.8" fill="${INK}"/>
      <circle cx="48" cy="36" r="2.8" fill="${INK}"/>
      <path d="M33 46 Q40 51 47 46" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
}

export function getEndingFallbackSvg(endingId) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="#FEF3C7"/>
    <text x="200" y="210" text-anchor="middle" font-size="28" font-weight="900" fill="${INK}">${endingId}</text>
  </svg>`;
}

export function svgToDataUrl(svgText) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

/**
 * Load bundled 512x512 WebP ending illustration from ./assets/endings/<endingId>.webp
 */
export function loadEndingImageElement(endingId) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      try {
        if (img.decode) await img.decode();
      } catch {
        // Ignore decode warning
      }
      resolve(img);
    };
    img.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => resolve(fallback);
      fallback.onerror = () => resolve(null);
      fallback.src = svgToDataUrl(getEndingFallbackSvg(endingId));
    };
    img.src = `./assets/endings/${endingId}.webp`;
  });
}
