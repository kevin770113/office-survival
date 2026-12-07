import { SAVE_KEY, PHASES } from './config/data.js';
import { platformAdapter } from './platform/platform-adapter.js';
import {
  createNewRun,
  drawNextDestinyCard,
  startMorningShop,
  buyMorningItem,
  beginWorkday,
  dismissDisasterPopup,
  resolveSlotAction,
  continueAfterSlotResult,
  usePaidRelief,
  executeResignGamble,
  buyPendingGear,
  dismissPendingGear,
  resolveCareerGamble,
  proceedToNextDay,
} from './engine/gameEngine.js';
import { renderApp } from './ui/render.js';
import {
  generateViralShareCardDataUrl,
  buildEndingShareText,
  copyText,
} from './ui/shareCard.js';
import { sfx } from './ui/sfx.js';

platformAdapter.init();

const appEl = document.getElementById('app');
const modalEl = document.getElementById('modal-root');
const toastEl = document.getElementById('toast-root');

function loadMeta() {
  try {
    const raw = platformAdapter.load(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bestDay: Number(parsed.bestDay || 0),
        unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings : [],
      };
    }
  } catch {
    // Ignore corrupt storage
  }
  return { bestDay: 0, unlockedEndings: [] };
}

function saveMeta(meta) {
  platformAdapter.save(SAVE_KEY, meta);
}

const ctx = {
  run: null,
  meta: loadMeta(),
  sfxEnabled: true,
  ui: {
    showPendingDetail: false,
    shareCardUrl: null,
  },
};

function showToast(msg, isBuffFx = false) {
  if (!toastEl) return;
  const div = document.createElement('div');
  div.className = `toast-item ${isBuffFx ? 'buff-fx' : ''}`;
  div.textContent = msg;
  toastEl.appendChild(div);
  setTimeout(() => div.remove(), 2400);
}

function render() {
  renderApp(appEl, modalEl, ctx);
}

async function onGameOverReached() {
  const run = ctx.run;
  if (!run || !run.ending) return;
  if (run.day > ctx.meta.bestDay) ctx.meta.bestDay = run.day;
  if (!ctx.meta.unlockedEndings.includes(run.ending.id)) {
    ctx.meta.unlockedEndings.push(run.ending.id);
  }
  saveMeta(ctx.meta);
  sfx.play(run.ending.id === 'office_buddha' ? 'win' : 'gameover');
  ctx.ui.shareCardUrl = null;
  render();
  const dataUrl = await generateViralShareCardDataUrl(run);
  if (ctx.run === run && run.phase === PHASES.GAME_OVER) {
    ctx.ui.shareCardUrl = dataUrl;
    render();
  }
}

async function handleAction(target) {
  sfx.unlock();
  const action = target.dataset.action;

  switch (action) {
    case 'toggle-sfx':
      ctx.sfxEnabled = sfx.toggle();
      render();
      break;

    case 'toggle-pending-detail':
      ctx.ui.showPendingDetail = !ctx.ui.showPendingDetail;
      sfx.play('tap');
      render();
      break;

    case 'start-run':
    case 'restart-run':
      ctx.run = createNewRun();
      ctx.ui.showPendingDetail = false;
      ctx.ui.shareCardUrl = null;
      sfx.play('tap');
      render();
      break;

    case 'draw-destiny':
      drawNextDestinyCard(ctx.run);
      sfx.play('coin');
      render();
      break;

    case 'finish-destiny':
      startMorningShop(ctx.run);
      sfx.play('tap');
      render();
      break;

    case 'buy-morning': {
      const res = buyMorningItem(ctx.run, target.dataset.item);
      if (!res.ok) {
        showToast(res.reason);
        sfx.play('stress');
      } else {
        showToast(res.fxText, true);
        sfx.play('win');
        render();
      }
      break;
    }

    case 'begin-workday': {
      const res = beginWorkday(ctx.run);
      if (res.companyCollapsed) {
        await onGameOverReached();
        return;
      }
      sfx.play(res.triggeredDisaster ? 'disaster' : 'tap');
      render();
      break;
    }

    case 'dismiss-disaster':
      dismissDisasterPopup(ctx.run);
      if (ctx.run.phase === PHASES.GAME_OVER) {
        await onGameOverReached();
        return;
      }
      sfx.play('tap');
      render();
      break;

    case 'slot-choice': {
      const prevStress = ctx.run.stress;
      const { result } = resolveSlotAction(ctx.run, target.dataset.choice);
      sfx.play(result.tone === 'bad' || ctx.run.stress > prevStress ? 'stress' : 'relief');
      render();
      break;
    }

    case 'continue-after-result': {
      continueAfterSlotResult(ctx.run);
      if (ctx.run.phase === PHASES.GAME_OVER) {
        await onGameOverReached();
        return;
      }
      sfx.play('tap');
      render();
      break;
    }

    case 'paid-relief': {
      const res = usePaidRelief(ctx.run, target.dataset.kind);
      if (!res.ok) {
        showToast(res.reason);
        sfx.play('stress');
      } else {
        showToast(res.fxText || res.msg, true);
        sfx.play('relief');
        render();
      }
      break;
    }

    case 'resign-gamble': {
      const res = executeResignGamble(ctx.run);
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      if (res.won) {
        showToast('🔥 離職信逼宮成功！日薪 +$150、壓力 -35%！', true);
        sfx.play('win');
        render();
      } else {
        await onGameOverReached();
      }
      break;
    }

    case 'buy-gear': {
      const res = buyPendingGear(ctx.run);
      if (!res.ok) {
        showToast(res.reason);
        sfx.play('stress');
      } else {
        showToast(`🎉 入手神裝：${res.gear.name}！`, true);
        sfx.play('win');
        render();
      }
      break;
    }

    case 'dismiss-gear':
      dismissPendingGear(ctx.run);
      sfx.play('tap');
      render();
      break;

    case 'career-gamble':
      resolveCareerGamble(ctx.run, target.dataset.choice);
      if (ctx.run.phase === PHASES.GAME_OVER) {
        await onGameOverReached();
        return;
      }
      sfx.play('coin');
      render();
      break;

    case 'next-day':
      proceedToNextDay(ctx.run);
      sfx.play('tap');
      render();
      break;

    case 'copy-share-text': {
      const txt = buildEndingShareText(ctx.run);
      const ok = await copyText(txt);
      showToast(ok ? '📋 戰報文字已複製！快去貼 Threads / LINE' : '複製失敗，請直接長按上方圖片');
      break;
    }

    case 'download-share-card': {
      if (!ctx.ui.shareCardUrl) return;
      try {
        if (navigator.canShare && navigator.share) {
          const resp = await fetch(ctx.ui.shareCardUrl);
          const blob = await resp.blob();
          const file = new File([blob], `office-survival-day${ctx.run.day}.png`, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: '台灣社畜職場鑑定書' });
            return;
          }
        }
      } catch {
        // Fallback to <a download>
      }
      const a = document.createElement('a');
      a.href = ctx.ui.shareCardUrl;
      a.download = `office-survival-day${ctx.run.day}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('💾 已觸發下載（若內建瀏覽器不支援，請長按圖片存相簿）');
      break;
    }

    default:
      break;
  }
}

function onClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  handleAction(btn);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    ctx.sfxEnabled = sfx.toggle();
    render();
    return;
  }
  if (ctx.run && ctx.run.phase === PHASES.SLOT_RESULT && (e.key === 'Enter' || e.key === ' ')) {
    const nextBtn = appEl.querySelector('[data-action="continue-after-result"]');
    if (nextBtn) handleAction(nextBtn);
    return;
  }
  if (ctx.run && ctx.run.phase === PHASES.WORK_SLOT && !modalEl.classList.contains('open')) {
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx <= 3) {
      const btns = appEl.querySelectorAll('.choice-btn:not(:disabled)');
      if (btns[idx]) handleAction(btns[idx]);
    }
  }
});

appEl.addEventListener('click', onClick);
modalEl.addEventListener('click', onClick);

render();
