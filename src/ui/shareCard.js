import { computeRunBadges } from '../engine/gameEngine.js';
import { loadEndingImageElement } from './endingArt.js';

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const chars = Array.from(String(text || ''));
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < chars.length; i += 1) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = chars[i];
      lineCount += 1;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Synthesize 9:16 vertical viral ending card (720 x 1280 PNG DataURL)
 * Uses system CJK font stack (zero heavy font downloads) and decoded ending illustration.
 */
export async function generateViralShareCardDataUrl(run) {
  if (typeof document === 'undefined' || !run.ending) return null;
  const W = 720;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontStack = "'PingFang TC', 'Noto Sans TC', 'Microsoft JhengHei', sans-serif";
  const ending = run.ending;
  const badges = computeRunBadges(run);

  // 1. Warm paper background + outer comic frame
  ctx.fillStyle = '#FFF9F2';
  ctx.fillRect(0, 0, W, H);

  drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#4A3728';
  ctx.stroke();

  // 2. Top stamp header
  drawRoundedRect(ctx, 56, 56, W - 112, 82, 18);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#4A3728';
  ctx.stroke();

  ctx.fillStyle = '#4A3728';
  ctx.font = `900 32px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText('📋 台灣社畜職場鑑定書', W / 2, 109);

  // 3. Survival Day + Identity strip
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillStyle = '#7C6656';
  const idLine = `撐過 ${run.day} 天｜${run.background?.name || ''} × ${run.company?.name || ''}`;
  ctx.fillText(idLine, W / 2, 180);

  // 4. 1:1 Ending Illustration box (440x440 centered)
  const artSize = 440;
  const artX = (W - artSize) / 2;
  const artY = 205;
  const img = await loadEndingImageElement(ending.id);

  ctx.save();
  drawRoundedRect(ctx, artX, artY, artSize, artSize, 26);
  ctx.clip();
  if (img) {
    ctx.drawImage(img, artX, artY, artSize, artSize);
  } else {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(artX, artY, artSize, artSize);
  }
  ctx.restore();

  drawRoundedRect(ctx, artX, artY, artSize, artSize, 26);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#4A3728';
  ctx.stroke();

  // 5. Ending Title & Subtitle
  ctx.textAlign = 'center';
  ctx.fillStyle = ending.accent || '#DC2626';
  ctx.font = `900 44px ${fontStack}`;
  ctx.fillText(`${ending.emoji} ${ending.title}`, W / 2, 708);

  ctx.fillStyle = '#7C6656';
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText(ending.subtitle, W / 2, 748);

  // 6. Sarcastic quote box
  drawRoundedRect(ctx, 56, 774, W - 112, 152, 20);
  ctx.fillStyle = '#FFF8EE';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#E5D4C0';
  ctx.stroke();

  ctx.fillStyle = '#4A3728';
  ctx.font = `800 26px ${fontStack}`;
  ctx.textAlign = 'left';
  wrapCanvasText(ctx, ending.quote, 82, 824, W - 164, 38, 3);

  // 7. 3 Auto-selected absurd achievement badges
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A3728';
  ctx.font = `900 22px ${fontStack}`;
  ctx.fillText('🏆 本局荒謬成就徽章', W / 2, 974);

  badges.forEach((b, idx) => {
    const by = 994 + idx * 58;
    drawRoundedRect(ctx, 84, by, W - 168, 46, 23);
    ctx.fillStyle = idx === 0 ? '#FEF3C7' : idx === 1 ? '#EFF6FF' : '#F3E8FF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4A3728';
    ctx.stroke();
    ctx.fillStyle = '#4A3728';
    ctx.font = `800 22px ${fontStack}`;
    ctx.fillText(b, W / 2, by + 31);
  });

  // 8. Footer watermark
  ctx.fillStyle = '#856B57';
  ctx.font = `800 20px ${fontStack}`;
  ctx.fillText('Kintovale Studio｜台灣社畜求生模擬器', W / 2, 1212);

  return canvas.toDataURL('image/png');
}

export function buildEndingShareText(run) {
  const ending = run.ending;
  const badges = computeRunBadges(run);
  return [
    `📋【台灣社畜職場鑑定書】`,
    `我以「${run.background?.name} × ${run.company?.name}（${run.trait?.name}）」身分撐了 ${run.day} 天！`,
    `最終結局：${ending.emoji}《${ending.title}》`,
    ending.quote,
    `🏆 本局成就：${badges.join(' / ')}`,
    `#台灣社畜求生模擬器 #KintovaleStudio`,
  ].join('\n');
}

export async function copyText(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback
  }
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
