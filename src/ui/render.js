import {
  PHASES,
  TIME_SLOTS,
  MORNING_ITEMS,
  BOSS_DISASTERS,
  LEGENDARY_GEARS,
  ENDINGS,
} from '../config/data.js';
import {
  getTotalPendingSalary,
  getNextPendingPayoutDay,
  getResignGambleChance,
  canTriggerResignGamble,
  getGhostBlameSuccessChance,
  getEffectiveDailyExpense,
  getEffectiveBaseDailySalary,
  computeRunBadges,
} from '../engine/gameEngine.js';
import { renderProtagonistPortrait } from './endingArt.js';

function getTimeTheme(run) {
  if (!run || run.phase === PHASES.TITLE || run.phase === PHASES.DESTINY_DRAW) return 'day';
  if (run.phase === PHASES.MORNING_SHOP) return 'morning';
  if (run.phase === PHASES.DAY_SUMMARY || run.phase === PHASES.CAREER_GAMBLE) return 'night';
  if (run.phase === PHASES.WORK_SLOT || run.phase === PHASES.SLOT_RESULT) {
    return TIME_SLOTS[run.slotIndex]?.theme || 'day';
  }
  return 'day';
}

function renderActiveBuffsStrip(run) {
  const pills = [];
  if (run.dailyBoughtItems && run.dailyBoughtItems.length > 0) {
    for (const id of run.dailyBoughtItems) {
      const item = MORNING_ITEMS.find((i) => i.id === id);
      if (!item) continue;
      const isSpent =
        (id === 'iced_americano' && run.slotIndex > 0) ||
        (id === 'breakfast_milk_tea' && (run.dailyMilkTeaTriggered || run.slotIndex > 1));
      pills.push(`<span class="buff-pill-live ${isSpent ? 'spent' : ''}">⚡ ${item.emoji} ${item.shortBuff}</span>`);
    }
  }
  if (run.dailyFreeShield) {
    pills.push(`<span class="buff-pill-live">⚡ 🛡️ 同事擋鍋護盾</span>`);
  }
  if (pills.length === 0) return '';
  return `<div class="active-buffs-row">${pills.join('')}</div>`;
}

function renderTopHud(run, ui, sfxEnabled) {
  const stressColor = run.stress >= 80 ? '#EF4444' : run.stress >= 55 ? '#F59E0B' : '#22C55E';
  const healthColor = run.companyHealth <= 30 ? '#EF4444' : run.companyHealth <= 60 ? '#F59E0B' : '#3B82F6';
  const pendingTotal = getTotalPendingSalary(run);
  const nextPayDay = getNextPendingPayoutDay(run);

  const disasterPins = run.disasters.map((id) => {
    const d = BOSS_DISASTERS.find((x) => x.id === id);
    return d ? `<span class="disaster-pin" title="${d.debuffText}">${d.icon}${d.shortName}</span>` : '';
  }).join('');

  const gearPins = run.gears.map((id) => {
    const g = LEGENDARY_GEARS[id];
    return g ? `<span class="gear-pin" title="${g.desc}">${g.emoji}${g.name}</span>` : '';
  }).join('');

  const pendingHtml = pendingTotal > 0
    ? `<button class="pending-salary-pill" data-action="toggle-pending-detail">
         <span>⏳ 待領薪水：$${pendingTotal}（Day ${nextPayDay} 入帳）</span>
         <span>${ui.showPendingDetail ? '▲' : '▼'}</span>
       </button>
       ${ui.showPendingDetail ? `
         <div class="pending-salary-detail">
           ${run.pendingSalaries.map((p) => `<div>• Day ${p.sourceDay} 欠薪 $${p.amount} → 預計 Day ${p.payoutDay} 18:00 入帳</div>`).join('')}
         </div>` : ''}`
    : '';

  return `
    <header class="top-zone">
      <div class="hud-row">
        <div class="day-badge">Day ${run.day}</div>
        <div class="hud-meters">
          <div class="meter-box">
            <div class="meter-top">
              <span>💰 現金</span>
              <span class="meter-val ${run.cash <= 0 ? 'neg' : 'pos'}">$${run.cash}</span>
            </div>
            <div style="font-size:10px;color:#7C6656;font-weight:700;">日薪 $${getEffectiveBaseDailySalary(run)} / 支 $${getEffectiveDailyExpense(run)}</div>
          </div>
          <div class="meter-box">
            <div class="meter-top">
              <span>🤯 壓力</span>
              <span class="meter-val ${run.stress >= 80 ? 'neg' : ''}">${run.stress}%</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${run.stress}%;background:${stressColor};"></div>
            </div>
          </div>
        </div>
        <button class="sfx-btn" data-action="toggle-sfx" aria-label="切換音效">${sfxEnabled ? '🔊' : '🔇'}</button>
      </div>
      ${renderActiveBuffsStrip(run)}
      ${pendingHtml}
      <div class="company-wall">
        <div class="company-wall-top">
          <span>🏢 ${run.company ? run.company.name : '公司'}財務健康度</span>
          <span style="color:${healthColor};font-weight:900;">${run.companyHealth}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${run.companyHealth}%;background:${healthColor};"></div>
        </div>
        ${(disasterPins || gearPins) ? `<div class="showcase-strip">${disasterPins}${gearPins}</div>` : ''}
      </div>
    </header>`;
}

function renderTitle(meta) {
  const unlockedCount = meta.unlockedEndings.length;
  const totalEndings = Object.keys(ENDINGS).length;
  return `
    <main class="center-screen">
      <div class="brand-kicker">Kintovale Studio｜台灣職場生存 Roguelite</div>
      <h1 class="hero-title">台灣社畜求生模擬器</h1>
      <p class="hero-sub">開局命運三連抽 × 老闆敗家實況牆 × 離職信反殺賭局<br>看看你在這家一路崩壞的爛公司能活到第幾天！</p>
      <div class="hero-art-box">
        <img src="./assets/endings/meeting_madness.webp" alt="台灣社畜求生模擬器主視覺" />
      </div>
      <div style="font-size:12.5px;font-weight:800;color:#7C6656;">
        最高存活紀錄：${meta.bestDay} 天｜已收集結局圖鑑：${unlockedCount} / ${totalEndings}
      </div>
      <div style="width:100%;max-width:290px;display:flex;flex-direction:column;gap:10px;">
        <button class="btn btn-primary btn-full" data-action="start-run">🎲 抽命運開局（3 秒上工）</button>
      </div>
    </main>`;
}

function renderDestinyDraw(run) {
  const s = run.destinyStep;
  const btnText = s === 0 ? '🎲 抽第 1 張：財務與出身背景'
    : s === 1 ? '🏢 抽第 2 張：公司體質'
    : s === 2 ? '✨ 抽第 3 張：天生社畜詞條'
    : '💼 認命去打卡上班（進入 Day 1）';

  return `
    <main class="center-screen">
      <div class="brand-kicker">開局命運三連抽（不可自選，純粹看命）</div>
      <h2 class="hero-title" style="font-size:22px;">你這一局的社畜開局</h2>
      <div class="destiny-cards">
        ${run.background ? `
          <div class="destiny-card">
            <div class="destiny-step">① 財務與出身背景</div>
            <div class="destiny-name">${run.background.emoji} ${run.background.name}</div>
            <div class="destiny-desc">${run.background.desc}</div>
          </div>` : `<div class="destiny-card pending">① 財務與出身背景（待抽取）</div>`}

        ${run.company ? `
          <div class="destiny-card">
            <div class="destiny-step">② 公司體質</div>
            <div class="destiny-name">${run.company.emoji} ${run.company.name}</div>
            <div class="destiny-desc">${run.company.desc}</div>
          </div>` : `<div class="destiny-card pending">② 公司體質（待抽取）</div>`}

        ${run.trait ? `
          <div class="destiny-card">
            <div class="destiny-step">③ 天生社畜詞條</div>
            <div class="destiny-name">${run.trait.emoji} [${run.trait.name}]</div>
            <div class="destiny-desc">${run.trait.desc}</div>
          </div>` : `<div class="destiny-card pending">③ 天生社畜詞條（待抽取）</div>`}
      </div>
      <button class="btn btn-primary btn-full" data-action="${s < 3 ? 'draw-destiny' : 'finish-destiny'}">${btnText}</button>
    </main>`;
}

function renderMorningShop(run, ui, sfxEnabled) {
  const itemsHtml = MORNING_ITEMS.map((item) => {
    const bought = run.dailyBoughtItems.includes(item.id);
    return `
      <div class="shop-row ${bought ? 'bought' : ''}">
        <div style="flex:1;">
          <div style="font-weight:900;font-size:14px;">${item.emoji} ${item.name} ${bought ? '<span class="tag-chip" style="background:#DCFCE7;color:#166534;">⚡ 生效中</span>' : ''}</div>
          <div style="font-size:12px;color:#7C6656;margin-top:2px;">${item.desc}</div>
        </div>
        <button class="btn btn-sm ${bought ? 'btn-success' : 'btn-primary'}" data-action="buy-morning" data-item="${item.id}" ${bought || run.cash < item.price ? 'disabled' : ''}>
          ${bought ? '已裝備' : `$${item.price}`}
        </button>
      </div>`;
  }).join('');

  return `
    ${renderTopHud(run, ui, sfxEnabled)}
    <main class="main-stage">
      <div class="env-banner">
        <span>${run.dailyEnv.emoji} 今日大環境：<strong>${run.dailyEnv.name}</strong></span>
      </div>
      <div class="panel-card">
        <div class="slot-header"><span>🌅 08:30 上班前</span><span>巷口超商補給</span></div>
        <p style="margin:0;font-size:12.5px;color:#7C6656;">${run.dailyEnv.desc}（買完會立刻亮起發光 Buff 標籤！）</p>
        <div class="shop-grid">${itemsHtml}</div>
        <button class="btn btn-primary btn-full" data-action="begin-workday" style="margin-top:4px;">🏃 打卡進公司（開始今日 4 時段）</button>
      </div>
    </main>`;
}

function renderWorkSlot(run, ui, sfxEnabled) {
  const slot = TIME_SLOTS[run.slotIndex];
  const ev = run.currentEvent;

  const slackMeta = {
    toilet: { id: 'slack_toilet', title: '🚽 帶薪拉屎（廁所避難）', sub: '大幅降壓 -18%~25%｜中等抓包率，被抓重扣薪 -$250~$400' },
    pantry: { id: 'slack_pantry', title: '🍪 茶水間掠食／樓梯間放空', sub: '中幅降壓 -12%｜較低抓包率，被抓扣薪 -$180' },
    shopping: { id: 'slack_shopping', title: '🛒 上班偷逛網拍', sub: '微幅降壓 -10%（-$80）｜唯一機會刷出《隱藏長期神裝》！' },
  };

  const slackButtons = run.currentSlackOptions.map((key) => {
    const s = slackMeta[key];
    return `
      <button class="choice-btn slack" data-action="slot-choice" data-choice="${s.id}">
        <div class="choice-top"><span>${s.title}</span><span class="tag-chip">摸魚</span></div>
        <div class="choice-sub">${s.sub}</div>
      </button>`;
  }).join('');

  const condButtons = [];
  if (run.stress >= 70) {
    condButtons.push(`
      <button class="choice-btn special" data-action="slot-choice" data-choice="cond_counter">
        <div class="choice-top"><span>🗣️ 已讀亂回／陰陽怪氣反擊</span><span class="tag-chip purple">壓力≥70% 解鎖</span></div>
        <div class="choice-sub">高風險把黑鍋推回給主管！成功狂降壓，失敗扣薪 -$260</div>
      </button>`);
  }
  if (run.cash <= 150 && !run.dailyStoleTp) {
    condButtons.push(`
      <button class="choice-btn special" data-action="slot-choice" data-choice="cond_steal_tp">
        <div class="choice-top"><span>🧻 儲藏室偷塞兩捲衛生紙回家</span><span class="tag-chip purple">現金≤$150｜日限1次</span></div>
        <div class="choice-sub">折抵今晚生活費 $80，順便微幅降壓 -5%</div>
      </button>`);
  }
  if (run.ghostBlameAvailableThisSlot && run.ghostBlameUsedCount < 2) {
    const leftUses = 2 - run.ghostBlameUsedCount;
    const pct = Math.round(getGhostBlameSuccessChance(run) * 100);
    condButtons.push(`
      <button class="choice-btn special" data-action="slot-choice" data-choice="cond_ghost_blame">
        <div class="choice-top"><span>👻 把急件推給離職前輩幽靈帳號</span><span class="tag-chip purple">剩 ${leftUses} 次｜勝率 ${pct}%</span></div>
        <div class="choice-sub">成功降壓 -14%｜失敗被 IT 查帳抓包：扣薪 -$300、壓力 +20%</div>
      </button>`);
  }

  let resignBtnHtml = '';
  if (run.resignGambleWon) {
    resignBtnHtml = `
      <button class="choice-btn gamble" disabled>
        <div class="choice-top"><span>📄 離職信反殺賭局</span><span class="tag-chip danger">已鎖定</span></div>
        <div class="choice-sub">老闆已看穿你的演技（每局最多成功 1 次）</div>
      </button>`;
  } else if (canTriggerResignGamble(run)) {
    const pct = Math.round(getResignGambleChance(run) * 100);
    resignBtnHtml = `
      <button class="choice-btn gamble" data-action="resign-gamble">
        <div class="choice-top"><span>🔥 掏出離職信拍在老闆桌上！</span><span class="tag-chip danger">勝率 ${pct}%</span></div>
        <div class="choice-sub">賭贏：日薪永久 +$150、壓力 -35%｜賭輸：直接進入《合法掀桌大將軍》結局</div>
      </button>`;
  }

  return `
    ${renderTopHud(run, ui, sfxEnabled)}
    <main class="main-stage">
      <div class="env-banner">
        <span>${run.dailyEnv.emoji} ${run.dailyEnv.name}</span>
        <span>${slot.time} ${slot.label}（${run.slotIndex + 1}/4）</span>
      </div>

      <div class="panel-card">
        <div class="event-top-flex">
          <div class="portrait-frame">${renderProtagonistPortrait(run.stress)}</div>
          <div style="flex:1;min-width:0;">
            <div class="slot-header"><span>📌 職場事件</span><span>${run.trait?.emoji} ${run.trait?.name}</span></div>
            <h2 class="event-title" style="margin-top:3px;">${ev.title}</h2>
          </div>
        </div>
        <div class="event-quote">${ev.quote}</div>
      </div>

      <div class="choice-list">
        <button class="choice-btn" data-action="slot-choice" data-choice="work_hard">
          <div class="choice-top"><span>💼 1. 認真上班硬扛</span><span class="tag-chip">保薪</span></div>
          <div class="choice-sub">完整保留當日薪水，極低機率獲嘉獎 +$100，但壓力飆升最快</div>
        </button>

        <button class="choice-btn" data-action="slot-choice" data-choice="work_sloppy">
          <div class="choice-top"><span>😶 2. 厭世敷衍（眼神死）</span><span class="tag-chip">減壓</span></div>
          <div class="choice-sub">壓力漲幅減半，但中等機率被主管嫌太慢扣績效 -$100</div>
        </button>

        ${slackButtons}
        ${condButtons.join('')}
        ${resignBtnHtml}
      </div>

      <div class="quick-relief-bar">
        <button class="relief-btn" data-action="paid-relief" data-kind="tea" ${run.cash < 180 ? 'disabled' : ''}>
          <span>🧋 訂雞排＋珍奶 (-$180)</span>
          <small style="color:#15803D;">壓力 -25%（不佔回合）</small>
        </button>
        <button class="relief-btn" data-action="paid-relief" data-kind="impulse_shop" ${run.cash < 350 ? 'disabled' : ''}>
          <span>🛍️ 網購發洩 (-$350)</span>
          <small style="color:#15803D;">壓力 -35%（不佔回合）</small>
        </button>
      </div>
    </main>`;
}

function renderSlotResult(run, ui, sfxEnabled) {
  const res = run.lastResult;
  if (!res) return renderWorkSlot(run, ui, sfxEnabled);

  const deltasHtml = res.deltas
    .map((d) => `<span class="delta-pill ${d.kind}">${d.text}</span>`)
    .join('');

  const buffsHtml = res.triggeredBuffs.length > 0
    ? `<div class="buff-trigger-box">
         <div class="buff-trigger-title">⚡ BUFF / 詞條發威特效！</div>
         ${res.triggeredBuffs.map((b) => `<div class="buff-trigger-line">• ${b}</div>`).join('')}
       </div>`
    : '';

  const isFatal = run.stress >= 100 || res.resultKind === 'resign_lose' || run.companyHealth <= 0;

  return `
    ${renderTopHud(run, ui, sfxEnabled)}
    <main class="main-stage" style="justify-content:center;">
      <div class="result-card tone-${res.tone}">
        <div class="slot-header" style="width:100%;">
          <span>${res.slotTime} ${res.slotLabel}</span>
          <span>Day ${run.day}</span>
        </div>
        <div class="result-icon-big">${res.icon}</div>
        <h2 class="result-headline">${res.headline}</h2>
        <p class="result-narrative">${res.narrative}</p>
        ${deltasHtml ? `<div class="delta-pills">${deltasHtml}</div>` : ''}
        ${buffsHtml}
        <button class="btn ${isFatal ? 'btn-danger' : 'btn-primary'} btn-full" data-action="continue-after-result" style="margin-top:4px;">
          ${res.nextLabel}
        </button>
      </div>
    </main>`;
}

function renderDaySummary(run, ui, sfxEnabled) {
  const s = run.daySummary;
  const hasEnding = Boolean(s.pendingEndingId);
  const isBuddha = s.pendingEndingId === 'office_buddha';
  const nextBtnClass = hasEnding ? (isBuddha ? 'btn-success' : 'btn-danger') : 'btn-primary';
  const nextBtnText = isBuddha
    ? '🧘 撐過 Day 25 功德圓滿！領取封神鑑定書'
    : hasEnding
      ? '💀 撐不住了！查看最終社畜結局鑑定書'
      : `☀️ 睡醒繼續撐（進入 Day ${run.day + 1}）`;

  return `
    ${renderTopHud(run, ui, sfxEnabled)}
    <main class="main-stage">
      <div class="panel-card">
        <div class="slot-header"><span>🌆 18:00 打卡下班</span><span>Day ${s.day} 結算</span></div>
        <h2 class="event-title">今日社畜生存報表</h2>
        <div class="summary-table">
          <div class="summary-line"><span>今日實領日薪${s.voucherCut ? '（50%變折價券）' : ''}</span><span class="pos">+$${s.immediateSalary}</span></div>
          ${s.deferredAmount > 0 ? `<div class="summary-line"><span>延遲發薪（入待領佇列）</span><span style="color:#D97706;">⏳ $${s.deferredAmount}</span></div>` : ''}
          ${s.dueSalaryPaid > 0 ? `<div class="summary-line"><span>🎉 過去欠薪今日入帳</span><span class="pos">+$${s.dueSalaryPaid}</span></div>` : ''}
          ${s.dividend > 0 ? `<div class="summary-line"><span>📈 高股息護身符配息</span><span class="pos">+$${s.dividend}</span></div>` : ''}
          ${s.penalty > 0 ? `<div class="summary-line"><span>🚨 摸魚／績效扣薪</span><span class="neg">-$${s.penalty}</span></div>` : ''}
          <div class="summary-line"><span>固定生活費／房租</span><span class="neg">-$${s.expense}</span></div>
          ${s.naturalDecay > 0 ? `<div class="summary-line"><span>🏢 公司自然折舊</span><span class="neg">健康度 -${s.naturalDecay}%</span></div>` : ''}
          <div class="summary-line total">
            <span>結算後現金</span>
            <span class="${s.endingCash <= 0 ? 'neg' : 'pos'}">$${s.endingCash}</span>
          </div>
        </div>

        ${s.eatDirtMeme ? `
          <div class="panel-card" style="background:#FEF2F2;border-color:#EF4444;padding:10px;">
            <div style="font-weight:900;color:#991B1B;font-size:14px;">🍜 觸發《月底吃土事件》！（壓力 +${s.eatDirtStress}%）</div>
            <div style="font-size:13px;line-height:1.45;">${s.eatDirtMeme}</div>
          </div>` : ''}

        <button class="btn ${nextBtnClass} btn-full" data-action="next-day">${nextBtnText}</button>
      </div>
    </main>`;
}

function renderGameOver(run, ui) {
  const ending = run.ending;
  const badges = computeRunBadges(run);

  return `
    <main class="main-stage" style="padding-bottom:24px;">
      <div class="panel-card" style="text-align:center;">
        <div class="slot-header"><span>📋 9:16 社畜職場鑑定書</span><span>撐過 ${run.day} 天</span></div>
        <h2 class="event-title" style="color:${ending.accent};">${ending.emoji}《${ending.title}》</h2>
        <p style="margin:0;font-size:13px;color:#7C6656;">${ending.subtitle}</p>

        ${ui.shareCardUrl ? `
          <div class="share-card-preview">
            <img src="${ui.shareCardUrl}" alt="${ending.title} 鑑定書圖卡" />
          </div>
          <div class="long-press-hint">📱 LINE／Threads 內建瀏覽器可直接「長按上方圖片」存進相簿！</div>
        ` : `<div style="padding:20px;font-weight:800;color:#7C6656;">正在合成你的 9:16 鑑定書圖卡...</div>`}

        <div class="showcase-strip" style="justify-content:center;">
          ${badges.map((b) => `<span class="gear-pin">${b}</span>`).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
          ${ui.shareCardUrl ? `<button class="btn btn-primary btn-full" data-action="download-share-card">💾 下載／分享 9:16 鑑定書圖片</button>` : ''}
          <button class="btn btn-blue btn-full" data-action="copy-share-text">📋 複製毒舌戰報文字（貼 Threads / LINE）</button>
          <button class="btn btn-secondary btn-full" data-action="restart-run">🔄 不服氣！再抽一次命運重開</button>
        </div>
      </div>
    </main>`;
}

function renderModal(run) {
  if (run.phase === PHASES.DISASTER_NEWS && run.activeDisasterPopup) {
    const d = run.activeDisasterPopup;
    const isCollapsed = run.companyHealth <= 0;
    return `
      <div class="modal-card">
        <div class="slot-header"><span>📢 老闆敗家實況速報</span><span class="tag-chip danger">公司健康度 -${d.healthDamage}%</span></div>
        <div style="font-size:48px;text-align:center;">${d.icon}</div>
        <h2 class="event-title" style="text-align:center;">${d.title}</h2>
        <div class="event-quote">${d.desc}</div>
        <div class="summary-table">
          <div class="summary-line"><span>永久釘上展示櫃 Debuff</span><span class="neg">${d.debuffText}</span></div>
        </div>
        <button class="btn btn-danger btn-full" data-action="dismiss-disaster">
          ${isCollapsed ? '💀 公司財務歸零！查看倒閉結局' : '蛤？！我先忍住繼續上班'}
        </button>
      </div>`;
  }

  if (run.pendingGearOffer) {
    const g = run.pendingGearOffer;
    return `
      <div class="modal-card">
        <div class="slot-header"><span>✨ 網拍隱藏限時特賣</span><span class="tag-chip purple">永久職場神裝</span></div>
        <div style="font-size:46px;text-align:center;">${g.emoji}</div>
        <h2 class="event-title" style="text-align:center;">${g.name}</h2>
        <p style="margin:0;font-size:13.5px;text-align:center;color:#7C6656;">${g.desc}</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary btn-full" data-action="buy-gear" ${run.cash < g.price ? 'disabled' : ''}>💳 立刻刷卡入手（$${g.price}）</button>
          <button class="btn btn-secondary btn-full" data-action="dismiss-gear">太貴了先關掉視窗</button>
        </div>
      </div>`;
  }

  if (run.phase === PHASES.CAREER_GAMBLE && run.activeCareerGamble) {
    const isHH = run.activeCareerGamble.type === 'headhunter';
    return `
      <div class="modal-card">
        <div class="slot-header"><span>🎰 Day ${run.day} 職涯大賭局</span><span class="tag-chip purple">高變數轉折</span></div>
        <h2 class="event-title">${isHH ? '🕵️ 神秘獵頭私訊挖角' : '🎁 公司尾牙神祕盲盒'}</h2>
        <p style="margin:0;font-size:13.5px;line-height:1.5;">
          ${isHH
            ? '獵頭說有家公司開價更高！但你不知道對面是神仙外商還是更坑的新創火坑…'
            : '老闆神秘兮兮搬出尾牙大盲盒，裡面可能是大紅包，也可能是老闆親筆簽名勵志書。'}
        </p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary btn-full" data-action="career-gamble" data-choice="accept">
            ${isHH ? '🎲 賭一把跳槽！（55% 洗掉災難＋加薪）' : '🎲 抽大盲盒！（55% 贏 $600 紅包）'}
          </button>
          <button class="btn btn-secondary btn-full" data-action="career-gamble" data-choice="decline">
            ${isHH ? '🛡️ 算了繼續苟活（壓力 -5%）' : '💵 乖乖領參加獎現金 +$150'}
          </button>
        </div>
      </div>`;
  }

  return '';
}

export function renderApp(appEl, modalEl, ctx) {
  const { run, meta, ui, sfxEnabled } = ctx;
  appEl.dataset.timeTheme = getTimeTheme(run);

  if (!run || run.phase === PHASES.TITLE) {
    appEl.innerHTML = renderTitle(meta);
  } else if (run.phase === PHASES.DESTINY_DRAW) {
    appEl.innerHTML = renderDestinyDraw(run);
  } else if (run.phase === PHASES.MORNING_SHOP) {
    appEl.innerHTML = renderMorningShop(run, ui, sfxEnabled);
  } else if (run.phase === PHASES.SLOT_RESULT) {
    appEl.innerHTML = renderSlotResult(run, ui, sfxEnabled);
  } else if (run.phase === PHASES.DAY_SUMMARY) {
    appEl.innerHTML = renderDaySummary(run, ui, sfxEnabled);
  } else if (run.phase === PHASES.GAME_OVER) {
    appEl.innerHTML = renderGameOver(run, ui);
  } else {
    appEl.innerHTML = renderWorkSlot(run, ui, sfxEnabled);
  }

  const modalHtml = run ? renderModal(run) : '';
  if (modalHtml) {
    modalEl.innerHTML = modalHtml;
    modalEl.classList.add('open');
  } else {
    modalEl.innerHTML = '';
    modalEl.classList.remove('open');
  }
}
