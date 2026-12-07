const INK = '#4A3728';
const SHIRT = '#93C5FD';
const TIE = '#EF4444';

function wrapSvg(bg, body, caption = '') {
  const captionBar = caption
    ? `<rect x="16" y="344" width="368" height="40" rx="10" fill="rgba(42,29,20,0.82)"/>
       <text x="200" y="369" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF" stroke="#1E140D" stroke-width="0.6">${caption}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${bg}"/>
    ${body}
    ${captionBar}
  </svg>`;
}

/**
 * Built-in 1:1 Japanese comic SVG fallback illustrations for all 7 endings + Title hero.
 * Automatically replaced if ./assets/endings/<id>.webp exists!
 */
export function getEndingFallbackSvg(endingId) {
  switch (endingId) {
    case 'meeting_madness':
      return wrapSvg('#FEF3C7', `
        <rect x="20" y="230" width="360" height="120" rx="12" fill="#EBDCCB" stroke="${INK}" stroke-width="5"/>
        <path d="M55 60 L90 50 L100 80 L65 90 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
        <path d="M300 50 L340 62 L330 92 L290 80 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
        <!-- Two white-coat staff carrying protagonist horizontally -->
        <rect x="64" y="168" width="66" height="120" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
        <circle cx="97" cy="142" r="28" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="270" y="168" width="66" height="120" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
        <circle cx="303" cy="142" r="28" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <!-- Protagonist in light-blue shirt & crooked red tie -->
        <rect x="135" y="176" width="130" height="62" rx="18" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <path d="M200 176 L216 205 L200 220 L184 205 Z" fill="${TIE}" stroke="${INK}" stroke-width="4"/>
        <circle cx="200" cy="134" r="34" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <path d="M180 128 L194 134 L180 140 M220 128 L206 134 L220 140" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M182 148 Q200 166 218 148 Z" fill="#FCA5A5" stroke="${INK}" stroke-width="4"/>
        <path d="M150 176 L132 108 M250 176 L268 108" stroke="${SHIRT}" stroke-width="18" stroke-linecap="round"/>
        <path d="M150 176 L132 108 M250 176 L268 108" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      `, '歹勢，我們這個三不五時就會跑出來');

    case 'last_watchman':
      return wrapSvg('#DBEAFE', `
        <rect x="40" y="70" width="320" height="240" rx="14" fill="#EFF6FF" stroke="${INK}" stroke-width="5"/>
        <rect x="130" y="110" width="140" height="54" rx="8" fill="#FEE2E2" stroke="${INK}" stroke-width="4" transform="rotate(-8 200 137)"/>
        <text x="200" y="146" text-anchor="middle" font-size="24" font-weight="900" fill="#DC2626" transform="rotate(-8 200 137)">查封停業</text>
        <circle cx="200" cy="215" r="32" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="166" y="248" width="68" height="66" rx="16" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <path d="M200 248 L210 282 L200 296 L190 282 Z" fill="${TIE}" stroke="${INK}" stroke-width="4"/>
        <circle cx="188" cy="215" r="4" fill="${INK}"/><circle cx="212" cy="215" r="4" fill="${INK}"/>
        <line x1="188" y1="230" x2="212" y2="230" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      `, '老闆帶著水晶洞連夜跑路了！');

    case 'legal_table_flip':
      return wrapSvg('#FEE2E2', `
        <path d="M40 240 L210 150 L235 190 L65 280 Z" fill="#D9C3AE" stroke="${INK}" stroke-width="5"/>
        <rect x="230" y="88" width="94" height="58" rx="8" fill="#FFFFFF" stroke="${INK}" stroke-width="4" transform="rotate(16 277 117)"/>
        <text x="277" y="124" text-anchor="middle" font-size="22" font-weight="900" fill="#DC2626" transform="rotate(16 277 117)">離職信</text>
        <circle cx="150" cy="146" r="34" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="114" y="182" width="72" height="90" rx="16" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <path d="M150 182 L162 218 L150 232 L138 218 Z" fill="${TIE}" stroke="${INK}" stroke-width="4"/>
        <path d="M134 136 L146 144 M166 136 L154 144" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="150" cy="160" r="9" fill="#FCA5A5" stroke="${INK}" stroke-width="4"/>
      `, '把鍵盤敲成兩半瀟灑走人！');

    case 'park_cardboard':
      return wrapSvg('#DCFCE7', `
        <circle cx="90" cy="90" r="46" fill="#86EFAC" stroke="${INK}" stroke-width="5"/>
        <circle cx="315" cy="96" r="52" fill="#86EFAC" stroke="${INK}" stroke-width="5"/>
        <rect x="92" y="186" width="216" height="130" rx="10" fill="#D9B382" stroke="${INK}" stroke-width="5"/>
        <text x="200" y="294" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">大安森林公園 VIP</text>
        <circle cx="200" cy="166" r="34" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <path d="M182 166 Q188 160 194 166 M206 166 Q212 160 218 166" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M188 182 Q200 176 212 182" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      `, '戶頭剩 3 塊錢，入住公園紙箱');

    case 'er_vip':
      return wrapSvg('#FFE4E6', `
        <rect x="52" y="186" width="296" height="96" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
        <path d="M186 78 H214 V106 H242 V134 H214 V162 H186 V134 H158 V106 H186 Z" fill="#EF4444" stroke="${INK}" stroke-width="4"/>
        <circle cx="132" cy="224" r="28" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="162" y="204" width="128" height="48" rx="14" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <rect x="234" y="176" width="54" height="36" rx="6" fill="#94A3B8" stroke="${INK}" stroke-width="4"/>
      `, '上救護車時手還死抓公司筆電');

    case 'body_wrecked':
      return wrapSvg('#F3E8FF', `
        <rect x="112" y="200" width="176" height="110" rx="16" fill="#DDD6FE" stroke="${INK}" stroke-width="5"/>
        <circle cx="200" cy="144" r="36" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="162" y="182" width="76" height="84" rx="16" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <rect x="172" y="114" width="56" height="16" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="3.5"/>
        <path d="M116 144 L138 134 L126 160 M284 144 L262 134 L274 160" fill="none" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>
      `, '脊椎側彎＋胃潰瘍復健大滿貫');

    case 'office_buddha':
      return wrapSvg('#FEF9C3', `
        <circle cx="200" cy="176" r="118" fill="#FDE047" opacity="0.55" stroke="#D97706" stroke-width="5" stroke-dasharray="10 8"/>
        <circle cx="200" cy="146" r="38" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <path d="M182 146 Q189 152 196 146 M204 146 Q211 152 218 146" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M188 164 Q200 172 212 164" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M138 286 Q200 186 262 286 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <path d="M200 194 L212 232 L200 248 L188 232 Z" fill="${TIE}" stroke="${INK}" stroke-width="4"/>
      `, '肉身成佛，任何畫餅皆無法動搖');

    default:
      // Title hero art
      return wrapSvg('#FFF3E0', `
        <rect x="52" y="256" width="296" height="96" rx="14" fill="#EBDCCB" stroke="${INK}" stroke-width="5"/>
        <rect x="232" y="196" width="84" height="60" rx="8" fill="#94A3B8" stroke="${INK}" stroke-width="5"/>
        <circle cx="150" cy="148" r="42" fill="#FDE6D2" stroke="${INK}" stroke-width="5"/>
        <rect x="104" y="192" width="92" height="84" rx="18" fill="${SHIRT}" stroke="${INK}" stroke-width="5"/>
        <path d="M150 192 L164 232 L150 248 L136 232 Z" fill="${TIE}" stroke="${INK}" stroke-width="4"/>
        <circle cx="134" cy="148" r="6" fill="${INK}"/><circle cx="166" cy="148" r="6" fill="${INK}"/>
        <path d="M126 158 Q134 164 142 158 M158 158 Q166 164 174 158" fill="none" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
        <path d="M138 170 Q150 164 162 170" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      `);
  }
}

export function svgToDataUrl(svgText) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

/**
 * Lazy-load ./assets/endings/<endingId>.webp if user uploaded custom AI art,
 * otherwise cleanly resolve to the built-in 1:1 SVG illustration (zero broken images / zero CORS taint).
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
