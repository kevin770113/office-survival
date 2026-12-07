import {
  PHASES,
  TIME_SLOTS,
  BACKGROUNDS,
  COMPANY_TYPES,
  INNATE_TRAITS,
  MORNING_ITEMS,
  DAILY_ENVIRONMENTS,
  LEGENDARY_GEAR_LIST,
  BOSS_DISASTERS,
  WORKPLACE_EVENTS,
  EAT_DIRT_MEMES,
  ENDINGS,
  SARCASTIC_QUOTES_POOL,
} from '../config/data.js';

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function createNewRun() {
  return {
    phase: PHASES.DESTINY_DRAW,
    destinyStep: 0,
    background: null,
    company: null,
    trait: null,
    day: 1,
    slotIndex: 0,
    cash: 0,
    stress: 0,
    companyHealth: 100,
    dailySalaryBonus: 0,
    vouchersCount: 0,
    disasters: [],
    gears: [],
    pendingSalaries: [],
    eatDirtCount: 0,
    consecutiveNoCareDays: 0,
    resignGambleWon: false,
    ghostBlameUsedCount: 0, // Max 2 uses per run
    nextDisasterDay: 2,
    dailyEnv: null,
    dailyBoughtItems: [],
    dailyMilkTeaTriggered: false,
    dailySpentCare: false,
    dailyStoleTp: false, // Max 1 use per day
    dailyToiletPaperSaved: 0,
    dailySalaryPenalty: 0,
    dailyWorkBonus: 0,
    dailyFreeShield: false,
    currentEvent: null,
    currentSlackOptions: [],
    ghostBlameAvailableThisSlot: false,
    pendingGearOffer: null,
    activeDisasterPopup: null,
    activeCareerGamble: null,
    lastResult: null,
    lastSlotLog: '',
    daySummary: null,
    ending: null,
    endingQuote: '',
    stats: {
      toiletCount: 0,
      caughtCount: 0,
      teaCount: 0,
      shopCount: 0,
      workHardCount: 0,
      counterAttackWins: 0,
      stolenTpCount: 0,
      maxCash: 0,
    },
  };
}

export function hasGear(run, gearId) {
  return run.gears.includes(gearId);
}

export function hasDisaster(run, disasterKey) {
  return run.disasters.some((id) => {
    const d = BOSS_DISASTERS.find((x) => x.id === id);
    return d && d.debuffKey === disasterKey;
  });
}

export function getEffectiveBaseDailySalary(run) {
  const compBase = run.company ? run.company.baseSalary : 400;
  const bgMult = run.background ? run.background.salaryMult : 1.0;
  return Math.round(compBase * bgMult) + run.dailySalaryBonus;
}

export function getEffectiveDailyExpense(run) {
  const base = run.background ? run.background.dailyExpense : 150;
  const hotspotExtra = hasDisaster(run, 'extra_expense_50') ? 50 : 0;
  return Math.max(0, base + hotspotExtra - run.dailyToiletPaperSaved);
}

export function getTotalPendingSalary(run) {
  return run.pendingSalaries.reduce((sum, p) => sum + p.amount, 0);
}

export function getNextPendingPayoutDay(run) {
  if (run.pendingSalaries.length === 0) return null;
  return Math.min(...run.pendingSalaries.map((p) => p.payoutDay));
}

export function getResignGambleChance(run) {
  let chance = 0.50;
  if (run.company) chance += run.company.resignBonus;
  if (run.companyHealth < 40) chance -= 0.20;
  return clamp(Number(chance.toFixed(2)), 0.15, 0.70);
}

export function canTriggerResignGamble(run) {
  return run.stress >= 80 && !run.resignGambleWon;
}

export function getGhostBlameSuccessChance(run) {
  return run.ghostBlameUsedCount === 0 ? 0.80 : 0.50;
}

export function resolveStressEndingId(run) {
  if (run.eatDirtCount >= 2 && run.cash <= 0) return 'park_cardboard';
  if (run.consecutiveNoCareDays >= 2) return 'er_vip';
  if (run.day >= 7 && !hasGear(run, 'ergonomic_chair')) return 'body_wrecked';
  return 'meeting_madness';
}

export function finalizeGameOver(run, endingId, rng = Math.random) {
  run.ending = ENDINGS[endingId] || ENDINGS.meeting_madness;
  run.endingQuote = pick(SARCASTIC_QUOTES_POOL, rng);
  run.phase = PHASES.GAME_OVER;
  return run.ending;
}

export function drawNextDestinyCard(run, rng = Math.random) {
  if (run.destinyStep === 0) {
    run.background = pick(BACKGROUNDS, rng);
    run.cash = run.background.startCash;
    run.stress = run.background.startStress;
    run.stats.maxCash = run.cash;
    run.destinyStep = 1;
    return { step: 1, card: run.background };
  }
  if (run.destinyStep === 1) {
    run.company = pick(COMPANY_TYPES, rng);
    run.destinyStep = 2;
    return { step: 2, card: run.company };
  }
  if (run.destinyStep === 2) {
    run.trait = pick(INNATE_TRAITS, rng);
    run.destinyStep = 3;
    return { step: 3, card: run.trait };
  }
  return null;
}

export function startMorningShop(run, rng = Math.random) {
  run.dailyEnv = pick(DAILY_ENVIRONMENTS, rng);
  run.dailyBoughtItems = [];
  run.dailyMilkTeaTriggered = false;
  run.dailySpentCare = false;
  run.dailyStoleTp = false;
  run.dailyToiletPaperSaved = 0;
  run.dailySalaryPenalty = 0;
  run.dailyWorkBonus = 0;
  run.dailyFreeShield = false;
  run.pendingGearOffer = null;
  run.lastResult = null;
  run.lastSlotLog = '';
  run.daySummary = null;
  run.phase = PHASES.MORNING_SHOP;
}

export function buyMorningItem(run, itemId) {
  const item = MORNING_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: '找不到商品' };
  if (run.dailyBoughtItems.includes(itemId)) return { ok: false, reason: '今天已經買過了' };
  if (run.cash < item.price) return { ok: false, reason: '現金不足，快吃土了！' };

  run.cash -= item.price;
  run.dailyBoughtItems.push(itemId);
  run.dailySpentCare = true;

  let fxText = `${item.emoji} ${item.shortBuff}已啟動！`;
  if (itemId === 'iced_americano') {
    run.stress = clamp(run.stress - 15, 0, 100);
    fxText = '☕ 冰美式灌下去！壓力 -15%＋早會抗壓啟動';
  } else if (itemId === 'breakfast_milk_tea') {
    run.stress = clamp(run.stress - 8, 0, 100);
    fxText = '🧋 大冰奶下肚！壓力 -8%（上午腸胃蓄力中…）';
  } else if (itemId === 'privacy_film') {
    fxText = '🕶️ 防窺螢幕貼貼好！今日摸魚抓包率減半';
  } else if (itemId === 'vitamin_b') {
    fxText = '💊 高單位 B 群發效！今日認真上班減壓 25%';
  }

  return { ok: true, item, fxText };
}

function rollSlotContent(run, rng = Math.random) {
  const slot = TIME_SLOTS[run.slotIndex];
  const pool = WORKPLACE_EVENTS.filter((e) => e.slot === slot.id);
  run.currentEvent = pick(pool, rng);

  const allSlack = ['toilet', 'pantry', 'shopping'];
  const firstIdx = Math.floor(rng() * allSlack.length);
  const first = allSlack.splice(firstIdx, 1)[0];
  const second = pick(allSlack, rng);
  run.currentSlackOptions = [first, second];

  // Ghost account blame: only 35% chance per slot when companyHealth <= 60 and < 2 uses this run
  run.ghostBlameAvailableThisSlot =
    run.companyHealth <= 60 && run.ghostBlameUsedCount < 2 && rng() < 0.35;
}

export function beginWorkday(run, rng = Math.random) {
  run.slotIndex = 0;
  run.lastResult = null;

  const unownedDisasters = BOSS_DISASTERS.filter((d) => !run.disasters.includes(d.id));
  if (run.day >= run.nextDisasterDay && unownedDisasters.length > 0) {
    const dis = pick(unownedDisasters, rng);
    run.disasters.push(dis.id);
    run.companyHealth = clamp(run.companyHealth - dis.healthDamage, 0, 100);
    run.nextDisasterDay = run.day + (rng() < 0.5 ? 2 : 3);
    run.activeDisasterPopup = dis;
    // ALWAYS show DISASTER_NEWS first even if companyHealth dropped to 0!
    run.phase = PHASES.DISASTER_NEWS;
    return { triggeredDisaster: dis, companyCollapsed: run.companyHealth <= 0 };
  }

  rollSlotContent(run, rng);
  run.phase = PHASES.WORK_SLOT;
  return { triggeredDisaster: null, companyCollapsed: false };
}

export function dismissDisasterPopup(run, rng = Math.random) {
  run.activeDisasterPopup = null;
  if (run.companyHealth <= 0) {
    finalizeGameOver(run, 'last_watchman', rng);
    return;
  }
  rollSlotContent(run, rng);
  run.phase = PHASES.WORK_SLOT;
}

function computeStressGain(run, rawGain, { isWorkHard = false, isShout = false } = {}) {
  const triggeredBuffs = [];
  if (isShout && hasGear(run, 'anc_headphones')) {
    triggeredBuffs.push('🎧 降噪防彈耳機發威：完全免疫精神喊話！');
    return { gain: 0, triggeredBuffs };
  }

  let gain = rawGain;
  if (run.company) gain *= run.company.stressMult;
  if (run.dailyEnv) gain += run.dailyEnv.stressDelta;
  if (hasDisaster(run, 'all_stress_5')) gain += 5;
  if (run.slotIndex === 0 && hasDisaster(run, 'morning_stress')) gain += 6;

  if (run.slotIndex === 0 && run.dailyBoughtItems.includes('iced_americano')) {
    const before = gain;
    gain *= 0.70;
    const saved = Math.max(1, Math.round(before - gain));
    triggeredBuffs.push(`☕ 冰美式早會護體：少漲 ${saved}% 壓力`);
  }
  if (isWorkHard && run.dailyBoughtItems.includes('vitamin_b')) {
    const before = gain;
    gain *= 0.75;
    const saved = Math.max(1, Math.round(before - gain));
    triggeredBuffs.push(`💊 高單位 B 群發威：少漲 ${saved}% 壓力`);
  }
  if (isWorkHard && hasGear(run, 'ergonomic_chair')) {
    const before = gain;
    gain *= 0.70;
    const saved = Math.max(1, Math.round(before - gain));
    triggeredBuffs.push(`🪑 護腰神椅減壓：少漲 ${saved}% 壓力`);
  }
  if (isWorkHard && hasDisaster(run, 'excel_ai_crunch')) gain += 6;

  return { gain: Math.max(0, Math.round(gain)), triggeredBuffs };
}

function getCatchProbability(run, baseChance) {
  let prob = baseChance;
  const buffHints = [];
  if (run.trait?.id === 'poker_face') {
    prob -= 0.15;
    buffHints.push('🗿 天生撲克臉（抓包率 -15%）');
  }
  if (run.dailyEnv) prob += run.dailyEnv.catchBonus;
  if (hasDisaster(run, 'cctv_catch')) prob += 0.10;
  if (run.dailyBoughtItems.includes('privacy_film')) {
    prob *= 0.50;
    buffHints.push('🕶️ 防窺螢幕貼護體（抓包率減半）');
  }
  return { prob: clamp(prob, 0.05, 0.85), buffHints };
}

export function usePaidRelief(run, kind, rng = Math.random) {
  if (kind === 'tea') {
    if (run.cash < 180) return { ok: false, reason: '現金不足 $180' };
    run.cash -= 180;
    run.dailySpentCare = true;
    run.stats.teaCount += 1;
    run.stress = clamp(run.stress - 25, 0, 100);
    let extra = '';
    if (rng() < 0.35) {
      run.dailyFreeShield = true;
      extra = '（分同事一口，獲得 🛡️ 同事擋鍋護盾！）';
    }
    const msg = `🧋 雞排＋珍奶下肚！壓力 -25%${extra}`;
    run.lastSlotLog = msg;
    return { ok: true, msg, fxText: extra ? '🧋 壓力 -25% ＋ 🛡️ 護盾！' : '🧋 壓力 -25%' };
  }
  if (kind === 'impulse_shop') {
    if (run.cash < 350) return { ok: false, reason: '現金不足 $350' };
    run.cash -= 350;
    run.dailySpentCare = true;
    run.stats.shopCount += 1;
    run.stress = clamp(run.stress - 35, 0, 100);
    const msg = '🛍️ 憤怒網購發洩（-$350），壓力大降 -35%！';
    run.lastSlotLog = msg;
    return { ok: true, msg, fxText: '🛍️ 壓力 -35%' };
  }
  return { ok: false, reason: '未知動作' };
}

/**
 * Resignation Letter Gamble ALWAYS displays a dedicated SLOT_RESULT card first (win or lose)
 */
export function executeResignGamble(run, rng = Math.random) {
  if (!canTriggerResignGamble(run)) {
    return { ok: false, reason: '目前無法使用離職信反殺' };
  }
  const slot = TIME_SLOTS[run.slotIndex];
  const chance = getResignGambleChance(run);
  const won = rng() < chance;

  if (won) {
    run.resignGambleWon = true;
    run.dailySalaryBonus += 150;
    run.stress = clamp(run.stress - 35, 0, 100);
    run.lastResult = {
      resultKind: 'resign_win',
      slotTime: slot.time,
      slotLabel: '離職信反殺賭局',
      icon: '🔥',
      headline: '離職信逼宮大成功！',
      tone: 'good',
      narrative: '老闆看到離職信瞬間臉綠，連忙拉住你說「大家有話好說，先幫你加薪！」（每局僅能成功一次，之後老闆會看穿你的演技）',
      deltas: [
        { text: '日薪永久 +$150', kind: 'good' },
        { text: '壓力 -35%', kind: 'good' },
      ],
      triggeredBuffs: [`🎲 以 ${Math.round(chance * 100)}% 勝率賭贏老闆！`],
      nextLabel: `💼 繼續處理 ${slot.time} ${slot.label}`,
    };
    run.phase = PHASES.SLOT_RESULT;
    return { ok: true, won: true, chance };
  }

  run.lastResult = {
    resultKind: 'resign_lose',
    slotTime: slot.time,
    slotLabel: '離職信反殺賭局',
    icon: '💥',
    headline: '賭輸了！老闆笑著秒簽離職單',
    tone: 'bad',
    narrative: '老闆露出一絲欣慰的微笑：「太好了，現在簽一簽剛好省我一筆資遣費，慢走不送喔！」',
    deltas: [{ text: '當場離職結算', kind: 'bad' }],
    triggeredBuffs: [],
    nextLabel: '💥 查看《合法掀桌大將軍》結局鑑定書',
  };
  run.phase = PHASES.SLOT_RESULT;
  return { ok: true, won: false, chance };
}

export function buyPendingGear(run) {
  const gear = run.pendingGearOffer;
  if (!gear) return { ok: false, reason: '目前沒有特價神裝' };
  if (run.cash < gear.price) return { ok: false, reason: `現金不足 $${gear.price}` };
  run.cash -= gear.price;
  run.gears.push(gear.id);
  run.dailySpentCare = true;
  run.pendingGearOffer = null;
  run.lastSlotLog = `🎉 搶購成功！獲得永久神裝「${gear.emoji} ${gear.name}」！`;
  return { ok: true, gear };
}

export function dismissPendingGear(run) {
  run.pendingGearOffer = null;
}

export function resolveSlotAction(run, actionId, rng = Math.random) {
  const slot = TIME_SLOTS[run.slotIndex];
  const ev = run.currentEvent;
  const isShout = ev?.tag === 'shout';

  let icon = '💼';
  let headline = '行動完成';
  let tone = 'neutral';
  let narrative = '';
  const deltas = [];
  const triggeredBuffs = [];

  if (
    run.slotIndex === 1 &&
    run.dailyBoughtItems.includes('breakfast_milk_tea') &&
    !run.dailyMilkTeaTriggered &&
    rng() < 0.50
  ) {
    run.dailyMilkTeaTriggered = true;
    const gutBonus = run.trait?.id === 'milk_tea_gut';
    if (rng() < 0.55) {
      const relief = gutBonus ? 28 : 16;
      run.stress = clamp(run.stress - relief, 0, 100);
      triggeredBuffs.push(`🧋 大冰奶腸胃警報發威：神級釋放壓力 -${relief}%！`);
      deltas.push({ text: `🧋 壓力 -${relief}%`, kind: 'good' });
      if (gutBonus && rng() < 0.30) {
        run.dailySalaryPenalty += 150;
        deltas.push({ text: '扣薪 -$150', kind: 'bad' });
      }
    } else {
      run.stress = clamp(run.stress + 14, 0, 100);
      triggeredBuffs.push('🧋 大冰奶翻車：開會時肚子翻江倒海（壓力 +14%）');
      deltas.push({ text: '🧋 腹痛 +14%', kind: 'bad' });
    }
  }

  switch (actionId) {
    case 'work_hard': {
      run.stats.workHardCount += 1;
      const calc = computeStressGain(run, ev.workStress, { isWorkHard: true, isShout });
      triggeredBuffs.push(...calc.triggeredBuffs);
      run.stress = clamp(run.stress + calc.gain, 0, 100);
      deltas.push({ text: `壓力 +${calc.gain}%`, kind: calc.gain > 0 ? 'bad' : 'good' });
      if (rng() < 0.14) {
        run.dailyWorkBonus += 100;
        icon = '🌟';
        headline = '認真扛住，意外獲得口頭嘉獎！';
        tone = 'good';
        narrative = '你咬牙把這波需求扛下來了，老闆心情難得不錯，多給你 $100 獎金！';
        deltas.push({ text: '嘉獎 +$100', kind: 'good' });
      } else {
        icon = '💼';
        headline = '認真上班硬扛過關';
        tone = calc.gain >= 16 ? 'bad' : 'neutral';
        narrative = '雖然內心已默默把離職信寫好三版，但至少保住了今日全額薪水。';
      }
      break;
    }

    case 'work_sloppy': {
      const calc = computeStressGain(run, ev.slackStress, { isShout });
      triggeredBuffs.push(...calc.triggeredBuffs);
      run.stress = clamp(run.stress + calc.gain, 0, 100);
      deltas.push({ text: `壓力 +${calc.gain}%`, kind: calc.gain > 0 ? 'bad' : 'good' });
      const penaltyChance = hasDisaster(run, 'air_points') ? 0.45 : 0.32;
      if (rng() < penaltyChance) {
        if (run.dailyFreeShield) {
          run.dailyFreeShield = false;
          icon = '🛡️';
          headline = '隔壁同事神救援！';
          tone = 'good';
          narrative = '你眼神死敷衍差點被主管抓包，吃過你雞排的同事立刻幫你打圓場！';
          triggeredBuffs.push('🛡️ 同事擋鍋護盾發威：免扣績效！');
        } else {
          run.dailySalaryPenalty += 100;
          icon = '😑';
          headline = '敷衍太明顯被扣績效！';
          tone = 'bad';
          narrative = '主管盯著你只打了三行的檔案冷笑一聲，順手記了一筆績效扣款。';
          deltas.push({ text: '扣薪 -$100', kind: 'bad' });
        }
      } else {
        icon = '😶';
        headline = '戴上社畜面具安全過關';
        tone = 'neutral';
        narrative = '你露出極具專業感的空白微笑點頭稱是，成功省下大量精神力。';
      }
      break;
    }

    case 'slack_toilet': {
      run.stats.toiletCount += 1;
      const baseCatch = hasDisaster(run, 'toilet_nerf') ? 0.42 : 0.30;
      const { prob, buffHints } = getCatchProbability(run, baseCatch);
      if (rng() < prob) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          icon = '👴';
          headline = '長輩緣救命！老闆笑笑放你一馬';
          tone = 'good';
          narrative = '在廁所門口正面撞見老闆，他居然拍你肩膀說「年輕人多喝水很好」就走了！';
          triggeredBuffs.push('👴 [莫名有長輩緣] 發動：免扣薪！');
        } else {
          run.stats.caughtCount += 1;
          const fine = 250 + Math.floor(rng() * 3) * 75;
          run.dailySalaryPenalty += fine;
          run.stress = clamp(run.stress + 15, 0, 100);
          icon = '🚨';
          headline = '帶薪拉屎被主管堵個正著！';
          tone = 'bad';
          narrative = '蹲太久被主管在外面喊名字，全辦公室都知道你剛才在裡面滑手機。';
          deltas.push({ text: `扣薪 -$${fine}`, kind: 'bad' });
          deltas.push({ text: '壓力 +15%', kind: 'bad' });
        }
      } else {
        let relief = 18 + Math.floor(rng() * 8);
        if (hasDisaster(run, 'toilet_nerf')) relief = Math.round(relief * 0.5);
        if (run.trait?.id === 'milk_tea_gut') {
          relief = Math.min(45, relief * 2);
          triggeredBuffs.push('🧋 [大冰奶體質] 降壓翻倍！');
        }
        triggeredBuffs.push(...buffHints);
        run.stress = clamp(run.stress - relief, 0, 100);
        icon = '🚽';
        headline = '帶薪拉屎大成功！';
        tone = 'good';
        narrative = '這 15 分鐘的隔間自由，是整間公司唯一屬於你的淨土。';
        deltas.push({ text: `壓力 -${relief}%`, kind: 'good' });
        if (run.trait?.id === 'milk_tea_gut' && rng() < 0.30) {
          run.dailySalaryPenalty += 150;
          deltas.push({ text: '拉太久扣薪 -$150', kind: 'bad' });
        }
      }
      break;
    }

    case 'slack_pantry': {
      const { prob, buffHints } = getCatchProbability(run, 0.22);
      if (rng() < prob) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          icon = '👴';
          headline = '茶水間巧遇老闆，反而賺到餅乾！';
          tone = 'good';
          narrative = '老闆看你在裝水，還順手多塞了兩包客戶送的伴手禮給你。';
          triggeredBuffs.push('👴 [莫名有長輩緣] 發動：免扣薪！');
        } else {
          run.stats.caughtCount += 1;
          run.dailySalaryPenalty += 180;
          run.stress = clamp(run.stress + 12, 0, 100);
          icon = '🚨';
          headline = '茶水間放空被抓去開檢討會！';
          tone = 'bad';
          narrative = '剛咬下餅乾就被主管逮個正著，當場罰站聽了半小時精神訓話。';
          deltas.push({ text: '扣薪 -$180', kind: 'bad' });
          deltas.push({ text: '壓力 +12%', kind: 'bad' });
        }
      } else {
        const relief = hasDisaster(run, 'pantry_nerf') ? 6 : 12;
        triggeredBuffs.push(...buffHints);
        run.stress = clamp(run.stress - relief, 0, 100);
        icon = '🍪';
        headline = '茶水間掠食＋八卦充電成功';
        tone = 'good';
        narrative = '偷吃了兩塊會議剩餘餅乾，還聽說隔壁部門主管昨晚也氣到想離職。';
        deltas.push({ text: `壓力 -${relief}%`, kind: 'good' });
      }
      break;
    }

    case 'slack_shopping': {
      run.stats.shopCount += 1;
      const { prob, buffHints } = getCatchProbability(run, 0.26);
      if (rng() < prob) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          icon = '👴';
          headline = '逛網拍被誤認成「做競品調研」！';
          tone = 'good';
          narrative = '老闆從後面看了一眼你的購物車，點頭稱讚你很關注電商趨勢。';
          triggeredBuffs.push('👴 [莫名有長輩緣] 發動：免扣薪！');
        } else {
          run.stats.caughtCount += 1;
          run.dailySalaryPenalty += 220;
          run.stress = clamp(run.stress + 14, 0, 100);
          icon = '🚨';
          headline = '忘記切視窗，逛網拍被抓包！';
          tone = 'bad';
          narrative = '螢幕上大大的限時免運橫幅來不及按 Alt+Tab，直接被扣薪處分。';
          deltas.push({ text: '扣薪 -$220', kind: 'bad' });
          deltas.push({ text: '壓力 +14%', kind: 'bad' });
        }
      } else {
        const spent = Math.min(run.cash, 80);
        run.cash -= spent;
        run.stress = clamp(run.stress - 10, 0, 100);
        triggeredBuffs.push(...buffHints);
        icon = '🛒';
        headline = '偷逛網拍療癒成功！';
        tone = 'good';
        narrative = `花 $${spent} 買了可愛但沒用的桌上小物，心情稍微好轉。`;
        deltas.push({ text: `現金 -$${spent}`, kind: 'neutral' });
        deltas.push({ text: '壓力 -10%', kind: 'good' });

        const unowned = LEGENDARY_GEAR_LIST.filter((g) => !hasGear(run, g.id));
        if (unowned.length > 0 && rng() < 0.42) {
          run.pendingGearOffer = pick(unowned, rng);
          triggeredBuffs.push(`✨ 網拍刷出隱藏神裝【${run.pendingGearOffer.name}】！`);
        }
      }
      break;
    }

    case 'cond_counter': {
      let winChance = 0.45 + (hasGear(run, 'taichi_scroll') ? 0.35 : 0);
      if (run.trait?.id === 'lightning_rod') winChance += 0.10;
      if (rng() < winChance) {
        run.stats.counterAttackWins += 1;
        const relief = 24 + (run.trait?.id === 'lightning_rod' ? 12 : 0);
        run.stress = clamp(run.stress - relief, 0, 100);
        icon = '🗣️';
        headline = '高級陰陽怪氣反擊大成功！';
        tone = 'good';
        narrative = '你一句「已詳閱，這塊依權責應由貴單位主導喔 ^_^」把黑鍋精準甩回主管桌上！';
        deltas.push({ text: `壓力 -${relief}%`, kind: 'good' });
        if (hasGear(run, 'taichi_scroll')) triggeredBuffs.push('📜 太極甩鍋奧義書加成 +35%');
        if (run.trait?.id === 'lightning_rod') triggeredBuffs.push('⚡ [人形避雷針] 額外降壓 -12%');
      } else {
        run.dailySalaryPenalty += 260;
        run.stress = clamp(run.stress + 18, 0, 100);
        icon = '💥';
        headline = '反擊火力過猛被記警告！';
        tone = 'bad';
        narrative = '主管氣到當場把你叫進小房間約談，薪水與理智同時受創。';
        deltas.push({ text: '扣薪 -$260', kind: 'bad' });
        deltas.push({ text: '壓力 +18%', kind: 'bad' });
      }
      break;
    }

    case 'cond_steal_tp': {
      run.dailyStoleTp = true;
      run.stats.stolenTpCount += 1;
      run.dailyToiletPaperSaved += 80;
      run.stress = clamp(run.stress - 5, 0, 100);
      icon = '🧻';
      headline = '儲藏室戰利品入手！（今日限 1 次）';
      tone = 'good';
      narrative = '趁沒人注意把兩捲公司衛生紙塞進背包，今晚生活費直接省下 $80！';
      deltas.push({ text: '今晚生活費 -$80', kind: 'good' });
      deltas.push({ text: '壓力 -5%', kind: 'good' });
      break;
    }

    case 'cond_ghost_blame': {
      const successChance = getGhostBlameSuccessChance(run);
      run.ghostBlameUsedCount += 1;
      run.ghostBlameAvailableThisSlot = false;
      if (rng() < successChance) {
        run.stress = clamp(run.stress - 14, 0, 100);
        icon = '👻';
        headline = '成功甩鍋給幽靈前輩！';
        tone = 'good';
        narrative = run.ghostBlameUsedCount >= 2
          ? '驚險甩鍋成功！不過 IT 部門剛發公告把離職前輩的幽靈帳號刪除了（本局次數已用盡）。'
          : '把這張急件指派給「已離職半年的前輩帳號」，在系統修好前沒人會找你麻煩（下次 IT 會起疑，勝率降為 50%）。';
        deltas.push({ text: '壓力 -14%', kind: 'good' });
      } else {
        run.dailySalaryPenalty += 300;
        run.stress = clamp(run.stress + 20, 0, 100);
        icon = '🚨';
        headline = 'IT 查帳抓包！甩鍋幽靈帳號失敗！';
        tone = 'bad';
        narrative = 'IT 稽核紀錄當場抓出是你把急件轉給離職半年的前輩，主管氣炸重扣薪水！';
        deltas.push({ text: '扣薪 -$300', kind: 'bad' });
        deltas.push({ text: '壓力 +20%', kind: 'bad' });
      }
      break;
    }

    default:
      break;
  }

  let nextLabel = '';
  if (run.stress >= 100) {
    run.stress = 100;
    nextLabel = '💀 壓力已達 100%！查看你的社畜結局鑑定書';
  } else if (run.slotIndex < TIME_SLOTS.length - 1) {
    const nextSlot = TIME_SLOTS[run.slotIndex + 1];
    nextLabel = `➡️ 進入 ${nextSlot.time} ${nextSlot.label}`;
  } else if (run.day % 5 === 0 && run.day < 25) {
    nextLabel = `🎰 18:00 觸發 Day ${run.day} 職涯大賭局`;
  } else {
    nextLabel = '🌆 查看 18:00 下班日結算';
  }

  run.lastResult = {
    resultKind: 'work_slot',
    slotTime: slot.time,
    slotLabel: slot.label,
    icon,
    headline,
    tone,
    narrative,
    deltas,
    triggeredBuffs,
    nextLabel,
  };
  run.lastSlotLog = `${icon} ${headline}`;
  run.phase = PHASES.SLOT_RESULT;
  return { result: run.lastResult };
}

export function continueAfterSlotResult(run, rng = Math.random) {
  const kind = run.lastResult?.resultKind || 'work_slot';
  run.lastResult = null;

  if (kind === 'resign_win') {
    run.phase = PHASES.WORK_SLOT;
    return { ended: false };
  }
  if (kind === 'resign_lose') {
    finalizeGameOver(run, 'legal_table_flip', rng);
    return { ended: true };
  }
  if (kind === 'career_gamble') {
    if (run.companyHealth <= 0) {
      finalizeGameOver(run, 'last_watchman', rng);
      return { ended: true };
    }
    if (run.stress >= 100) {
      finalizeGameOver(run, resolveStressEndingId(run), rng);
      return { ended: true };
    }
    settleDay(run, rng);
    return { ended: false };
  }

  // Standard work_slot progression
  if (run.stress >= 100) {
    run.stress = 100;
    finalizeGameOver(run, resolveStressEndingId(run), rng);
    return { ended: true };
  }

  if (run.slotIndex < TIME_SLOTS.length - 1) {
    run.slotIndex += 1;
    rollSlotContent(run, rng);
    run.phase = PHASES.WORK_SLOT;
    return { ended: false };
  }

  if (run.day % 5 === 0 && run.day < 25) {
    run.activeCareerGamble = {
      type: rng() < 0.5 ? 'headhunter' : 'year_end_box',
    };
    run.phase = PHASES.CAREER_GAMBLE;
    return { ended: false, careerGamble: true };
  }

  settleDay(run, rng);
  return { ended: false };
}

/**
 * Career Gamble ALWAYS pauses on SLOT_RESULT so the player clearly sees what happened!
 */
export function resolveCareerGamble(run, choice, rng = Math.random) {
  const gamble = run.activeCareerGamble;
  if (!gamble) return;
  run.activeCareerGamble = null;

  let icon = '🎰';
  let headline = '';
  let tone = 'neutral';
  let narrative = '';
  const deltas = [];

  if (gamble.type === 'headhunter') {
    if (choice === 'accept') {
      if (rng() < 0.55) {
        const washed = run.disasters.length > 0;
        if (washed) run.disasters.pop();
        run.companyHealth = clamp(run.companyHealth + 25, 0, 100);
        run.dailySalaryBonus += 100;
        run.stress = clamp(run.stress - 20, 0, 100);
        icon = '🎯';
        headline = '跳槽成功！完美洗白！';
        tone = 'good';
        narrative = washed
          ? '新公司條件好多了！成功洗掉 1 項爛公司災難，薪水還漲了！'
          : '新公司風氣清新，不只加薪還讓你的身心靈瞬間回血！';
        deltas.push({ text: '日薪永久 +$100', kind: 'good' });
        deltas.push({ text: '公司健康 +25%', kind: 'good' });
        deltas.push({ text: '壓力 -20%', kind: 'good' });
        if (washed) deltas.push({ text: '洗掉 1 項災難', kind: 'good' });
      } else {
        run.companyHealth = clamp(run.companyHealth - 15, 0, 100);
        run.stress = clamp(run.stress + 15, 0, 100);
        icon = '🕳️';
        headline = '完蛋！跳進更坑的新創火坑！';
        tone = 'bad';
        narrative = '報到第一天就發現老闆也在畫空氣大餅，比上一間還慘！';
        deltas.push({ text: '公司健康 -15%', kind: 'bad' });
        deltas.push({ text: '壓力 +15%', kind: 'bad' });
      }
    } else {
      run.stress = clamp(run.stress - 5, 0, 100);
      icon = '🛡️';
      headline = '婉拒獵頭，繼續苟活';
      tone = 'neutral';
      narrative = '換環境太累了，至少這間公司的廁所隔間你已經很熟了。';
      deltas.push({ text: '壓力 -5%', kind: 'good' });
    }
  } else {
    if (choice === 'accept') {
      if (rng() < 0.55) {
        run.cash += 600;
        run.stress = clamp(run.stress - 15, 0, 100);
        icon = '🎁';
        headline = '尾牙盲盒大獎！抽中現金紅包！';
        tone = 'good';
        narrative = '在全場羨慕嫉妒恨的眼神中，你抽中了實打實的 $600 現金紅包！';
        deltas.push({ text: '現金 +$600', kind: 'good' });
        deltas.push({ text: '壓力 -15%', kind: 'good' });
      } else {
        run.vouchersCount += 3;
        run.stress = clamp(run.stress + 10, 0, 100);
        icon = '📚';
        headline = '尾牙盲盒慘案：老闆親簽勵志書！';
        tone = 'bad';
        narrative = '拆開包裝裡面是老闆自費出版的成功學精裝書，附贈 3 張沒人要用的折價券。';
        deltas.push({ text: '無用折價券 +3', kind: 'neutral' });
        deltas.push({ text: '壓力 +10%', kind: 'bad' });
      }
    } else {
      run.cash += 150;
      icon = '💵';
      headline = '穩健領取尾牙參加獎';
      tone = 'good';
      narrative = '不跟老闆拼運氣，乖乖把 $150 參加獎放進口袋最實在。';
      deltas.push({ text: '現金 +$150', kind: 'good' });
    }
  }

  let nextLabel = '🌆 查看 18:00 下班日結算';
  if (run.companyHealth <= 0) nextLabel = '💀 公司財務歸零！查看倒閉結局';
  else if (run.stress >= 100) nextLabel = '💀 壓力爆表！查看你的社畜結局';

  run.lastResult = {
    resultKind: 'career_gamble',
    slotTime: '18:00',
    slotLabel: `Day ${run.day} 職涯大賭局結果`,
    icon,
    headline,
    tone,
    narrative,
    deltas,
    triggeredBuffs: [],
    nextLabel,
  };
  run.phase = PHASES.SLOT_RESULT;
}

/**
 * 18:00 Daily Settlement ALWAYS renders DAY_SUMMARY first (never skips eat-dirt receipt!)
 */
export function settleDay(run, rng = Math.random) {
  if (!run.dailySpentCare) {
    run.consecutiveNoCareDays += 1;
  } else {
    run.consecutiveNoCareDays = 0;
  }

  let dueSalaryPaid = 0;
  const remainingPending = [];
  for (const item of run.pendingSalaries) {
    if (item.payoutDay <= run.day) {
      dueSalaryPaid += item.amount;
    } else {
      remainingPending.push(item);
    }
  }
  run.pendingSalaries = remainingPending;

  const grossSalary = getEffectiveBaseDailySalary(run) + run.dailyWorkBonus;
  const voucherCut = hasDisaster(run, 'voucher_salary');
  const payableSalary = voucherCut ? Math.round(grossSalary * 0.5) : grossSalary;
  if (voucherCut) run.vouchersCount += 1;

  let deferredAmount = 0;
  let immediateSalary = payableSalary;
  if (hasDisaster(run, 'delayed_salary')) {
    deferredAmount = payableSalary;
    immediateSalary = 0;
    run.pendingSalaries.push({
      sourceDay: run.day,
      amount: deferredAmount,
      payoutDay: run.day + 2,
    });
  }

  const dividend = hasGear(run, 'dividend_charm') ? 150 : 0;
  const expense = getEffectiveDailyExpense(run);
  const netDelta = immediateSalary + dueSalaryPaid + dividend - run.dailySalaryPenalty - expense;
  run.cash += netDelta;
  if (run.cash > run.stats.maxCash) run.stats.maxCash = run.cash;

  const naturalDecay = run.day >= 5 ? 3 : 0;
  run.companyHealth = clamp(run.companyHealth - naturalDecay, 0, 100);

  let eatDirtMeme = null;
  let eatDirtStress = 0;
  if (run.cash <= 0) {
    run.eatDirtCount += 1;
    eatDirtStress = 30 + Math.floor(rng() * 11);
    run.stress = clamp(run.stress + eatDirtStress, 0, 100);
    eatDirtMeme = pick(EAT_DIRT_MEMES, rng);
  }

  // Determine if a forced ending is queued AFTER the player reads today's 18:00 summary
  let pendingEndingId = null;
  if (run.companyHealth <= 0) {
    pendingEndingId = 'last_watchman';
  } else if (run.stress >= 100) {
    pendingEndingId = resolveStressEndingId(run);
  } else if (run.day >= 25) {
    pendingEndingId = 'office_buddha';
  }

  run.daySummary = {
    day: run.day,
    grossSalary,
    immediateSalary,
    deferredAmount,
    dueSalaryPaid,
    voucherCut,
    penalty: run.dailySalaryPenalty,
    dividend,
    expense,
    netDelta,
    naturalDecay,
    eatDirtMeme,
    eatDirtStress,
    endingCash: run.cash,
    endingStress: run.stress,
    endingCompanyHealth: run.companyHealth,
    pendingEndingId,
  };

  run.phase = PHASES.DAY_SUMMARY;
}

export function confirmDaySummaryEnding(run, rng = Math.random) {
  const endingId = run.daySummary?.pendingEndingId;
  if (endingId) {
    finalizeGameOver(run, endingId, rng);
    return true;
  }
  return false;
}

export function proceedToNextDay(run, rng = Math.random) {
  if (run.daySummary?.pendingEndingId) {
    return confirmDaySummaryEnding(run, rng);
  }
  run.day += 1;
  startMorningShop(run, rng);
  return false;
}

export function computeRunBadges(run) {
  const candidates = [];
  if (run.stats.toiletCount >= 3) candidates.push(`🚽 帶薪拉屎王 (${run.stats.toiletCount}次)`);
  if (run.stats.caughtCount >= 2) candidates.push(`🚨 摸魚通緝犯 (${run.stats.caughtCount}次)`);
  if (run.resignGambleWon) candidates.push('🔥 離職信逼宮成功');
  if (run.eatDirtCount >= 1) candidates.push(`🍜 月底吃土認證 (${run.eatDirtCount}次)`);
  if (run.stats.stolenTpCount >= 1) candidates.push('🧻 衛生紙大盜');
  if (run.vouchersCount >= 1) candidates.push(`🎟️ 滿手無用折價券 (${run.vouchersCount}張)`);
  if (run.gears.length >= 1) candidates.push(`🛡️ 網拍神裝收藏家 (${run.gears.length}件)`);
  if (run.stats.teaCount >= 2) candidates.push('🧋 雞排珍奶信徒');
  if (run.stats.counterAttackWins >= 1) candidates.push('🗣️ 陰陽怪氣反殺手');
  if (run.disasters.length >= 3) candidates.push(`💥 爛公司見證者 (${run.disasters.length}災)`);
  if (run.day >= 10) candidates.push('🏅 十日老鳥生存者');

  const defaults = [
    `📅 撐過 ${run.day} 天`,
    `💼 ${run.company?.name || '神秘公司'}認證`,
    `😵 最高現金 $${run.stats.maxCash}`,
  ];

  return [...candidates, ...defaults].slice(0, 3);
}
