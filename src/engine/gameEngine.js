import {
  PHASES,
  TIME_SLOTS,
  BACKGROUNDS,
  COMPANY_TYPES,
  INNATE_TRAITS,
  MORNING_ITEMS,
  DAILY_ENVIRONMENTS,
  LEGENDARY_GEARS,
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
    destinyStep: 0, // 0 -> draw background, 1 -> draw company, 2 -> draw trait, 3 -> ready
    background: null,
    company: null,
    trait: null,
    day: 1,
    slotIndex: 0, // 0..3
    cash: 0,
    stress: 0,
    companyHealth: 100,
    dailySalaryBonus: 0,
    vouchersCount: 0,
    disasters: [], // array of disaster ids
    gears: [], // array of gear ids
    pendingSalaries: [], // Array<{ sourceDay, amount, payoutDay }>
    // Counters for endings & badges
    eatDirtCount: 0,
    consecutiveNoCareDays: 0,
    resignGambleWon: false,
    nextDisasterDay: 2,
    // Daily volatile state
    dailyEnv: null,
    dailyBoughtItems: [],
    dailySpentCare: false,
    dailyToiletPaperSaved: 0,
    dailySalaryPenalty: 0,
    dailyWorkBonus: 0,
    dailyFreeShield: false, // from sharing afternoon tea
    currentEvent: null,
    currentSlackOptions: [],
    pendingGearOffer: null,
    activeDisasterPopup: null,
    activeCareerGamble: null,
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

/**
 * Exact Resignation Letter Gamble probability formula (Spec #3):
 * baseChance = 0.50; tech +0.10; family -0.10; startup +0.00;
 * companyHealth < 40 => -0.20; clamped to [0.15, 0.70].
 */
export function getResignGambleChance(run) {
  let chance = 0.50;
  if (run.company) {
    chance += run.company.resignBonus;
  }
  if (run.companyHealth < 40) {
    chance -= 0.20;
  }
  return clamp(Number(chance.toFixed(2)), 0.15, 0.70);
}

export function canTriggerResignGamble(run) {
  return run.stress >= 80 && !run.resignGambleWon;
}

/**
 * Exact 7-Ending Priority Evaluation (Spec #1):
 * Non-stress forced endings checked explicitly when triggered;
 * When stress >= 100%, strict 4-tier if / else if order:
 *   1. eatDirtCount >= 2 && cash <= 0 -> park_cardboard
 *   2. consecutiveNoCareDays >= 2 -> er_vip
 *   3. day >= 7 && !hasGear('ergonomic_chair') -> body_wrecked
 *   4. else -> meeting_madness
 */
export function resolveStressEndingId(run) {
  if (run.eatDirtCount >= 2 && run.cash <= 0) {
    return 'park_cardboard';
  }
  if (run.consecutiveNoCareDays >= 2) {
    return 'er_vip';
  }
  if (run.day >= 7 && !hasGear(run, 'ergonomic_chair')) {
    return 'body_wrecked';
  }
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
  run.dailySpentCare = false;
  run.dailyToiletPaperSaved = 0;
  run.dailySalaryPenalty = 0;
  run.dailyWorkBonus = 0;
  run.dailyFreeShield = false;
  run.pendingGearOffer = null;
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

  if (itemId === 'iced_americano') {
    run.stress = clamp(run.stress - 15, 0, 100);
  } else if (itemId === 'breakfast_milk_tea') {
    run.stress = clamp(run.stress - 8, 0, 100);
  }
  return { ok: true, item };
}

function rollSlotContent(run, rng = Math.random) {
  const slot = TIME_SLOTS[run.slotIndex];
  const pool = WORKPLACE_EVENTS.filter((e) => e.slot === slot.id);
  run.currentEvent = pick(pool, rng);

  // Pick 2 random slacking channels from 3
  const allSlack = ['toilet', 'pantry', 'shopping'];
  const firstIdx = Math.floor(rng() * allSlack.length);
  const first = allSlack.splice(firstIdx, 1)[0];
  const second = pick(allSlack, rng);
  run.currentSlackOptions = [first, second];
}

export function beginWorkday(run, rng = Math.random) {
  run.slotIndex = 0;

  // Check if Boss Wasteful Disaster triggers today (every 2~3 days starting Day 2)
  const unownedDisasters = BOSS_DISASTERS.filter((d) => !run.disasters.includes(d.id));
  if (run.day >= run.nextDisasterDay && unownedDisasters.length > 0) {
    const dis = pick(unownedDisasters, rng);
    run.disasters.push(dis.id);
    run.companyHealth = clamp(run.companyHealth - dis.healthDamage, 0, 100);
    run.nextDisasterDay = run.day + (rng() < 0.5 ? 2 : 3);
    run.activeDisasterPopup = dis;
    if (run.companyHealth <= 0) {
      finalizeGameOver(run, 'last_watchman', rng);
      return { triggeredDisaster: dis, companyCollapsed: true };
    }
    run.phase = PHASES.DISASTER_NEWS;
    return { triggeredDisaster: dis, companyCollapsed: false };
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
  if (isShout && hasGear(run, 'anc_headphones')) {
    return 0;
  }
  let gain = rawGain;
  if (run.company) gain *= run.company.stressMult;
  if (run.dailyEnv) gain += run.dailyEnv.stressDelta;
  if (hasDisaster(run, 'all_stress_5')) gain += 5;
  if (run.slotIndex === 0 && hasDisaster(run, 'morning_stress')) gain += 6;
  if (run.slotIndex === 0 && run.dailyBoughtItems.includes('iced_americano')) gain *= 0.70;
  if (isWorkHard && run.dailyBoughtItems.includes('vitamin_b')) gain *= 0.75;
  if (isWorkHard && hasGear(run, 'ergonomic_chair')) gain *= 0.70;
  if (isWorkHard && hasDisaster(run, 'excel_ai_crunch')) gain += 6;
  return Math.max(0, Math.round(gain));
}

function getCatchProbability(run, baseChance) {
  let prob = baseChance;
  if (run.trait?.id === 'poker_face') prob -= 0.15;
  if (run.dailyEnv) prob += run.dailyEnv.catchBonus;
  if (hasDisaster(run, 'cctv_catch')) prob += 0.10;
  if (run.dailyBoughtItems.includes('privacy_film')) prob *= 0.50;
  return clamp(prob, 0.05, 0.85);
}

function advanceSlotOrFinishDay(run, rng = Math.random) {
  // Immediate check: stress >= 100% -> forced Game Over (zero escape!)
  if (run.stress >= 100) {
    run.stress = 100;
    const endId = resolveStressEndingId(run);
    finalizeGameOver(run, endId, rng);
    return { ended: true };
  }

  if (run.slotIndex < TIME_SLOTS.length - 1) {
    run.slotIndex += 1;
    rollSlotContent(run, rng);
    return { ended: false };
  }

  // Every 5 days (Day 5, 10, 15, 20): trigger Career Gamble before 18:00 settlement
  if (run.day % 5 === 0 && run.day < 25) {
    run.activeCareerGamble = {
      type: rng() < 0.5 ? 'headhunter' : 'year_end_box',
    };
    run.phase = PHASES.CAREER_GAMBLE;
    return { ended: false, careerGamble: true };
  }

  settleDay(run, rng);
  return { ended: run.phase === PHASES.GAME_OVER };
}

/**
 * Emergency paid stress relief (can be used anytime during WORK_SLOT without advancing the slot)
 */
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
      extra = '（分隔壁同事一口，對方今天幫你擋一次黑鍋！）';
    }
    run.lastSlotLog = `🧋 訂了雞排＋珍奶（-$180），壓力 -25%${extra}`;
    return { ok: true, msg: run.lastSlotLog };
  }
  if (kind === 'impulse_shop') {
    if (run.cash < 350) return { ok: false, reason: '現金不足 $350' };
    run.cash -= 350;
    run.dailySpentCare = true;
    run.stats.shopCount += 1;
    run.stress = clamp(run.stress - 35, 0, 100);
    run.lastSlotLog = '🛍️ 憤怒網購發洩（-$350），壓力大降 -35%！';
    return { ok: true, msg: run.lastSlotLog };
  }
  return { ok: false, reason: '未知動作' };
}

/**
 * Execute a Resignation Letter Gamble (Spec #3)
 */
export function executeResignGamble(run, rng = Math.random) {
  if (!canTriggerResignGamble(run)) {
    return { ok: false, reason: '目前無法使用離職信反殺' };
  }
  const chance = getResignGambleChance(run);
  if (rng() < chance) {
    run.resignGambleWon = true;
    run.dailySalaryBonus += 150;
    run.stress = clamp(run.stress - 35, 0, 100);
    run.lastSlotLog = `🔥 離職信反殺成功！老闆嚇到連忙加薪（日薪永久 +$150，壓力 -35%）！`;
    return { ok: true, won: true, chance };
  }
  run.lastSlotLog = '💥 離職信賭輸！老闆笑著說「剛好省我資遣費」…';
  finalizeGameOver(run, 'legal_table_flip', rng);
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

/**
 * Resolve player choice for current work slot.
 */
export function resolveSlotAction(run, actionId, rng = Math.random) {
  const ev = run.currentEvent;
  const isShout = ev?.tag === 'shout';
  let log = '';

  // Breakfast milk tea gut trigger on morning slots
  if (
    run.slotIndex === 1 &&
    run.dailyBoughtItems.includes('breakfast_milk_tea') &&
    rng() < 0.50
  ) {
    const gutBonus = run.trait?.id === 'milk_tea_gut';
    if (rng() < 0.55) {
      const relief = gutBonus ? 28 : 16;
      run.stress = clamp(run.stress - relief, 0, 100);
      log += `🧋 大冰奶發威！衝廁所釋放壓力 -${relief}%！`;
      if (gutBonus && rng() < 0.30) {
        run.dailySalaryPenalty += 150;
        log += '（拉太久被扣薪 -$150） ';
      } else {
        log += ' ';
      }
    } else {
      run.stress = clamp(run.stress + 14, 0, 100);
      log += '🧋 大冰奶在開會時翻江倒海，忍到冒冷汗壓力 +14%！ ';
    }
  }

  switch (actionId) {
    case 'work_hard': {
      run.stats.workHardCount += 1;
      const gain = computeStressGain(run, ev.workStress, { isWorkHard: true, isShout });
      run.stress = clamp(run.stress + gain, 0, 100);
      if (rng() < 0.14) {
        run.dailyWorkBonus += 100;
        log += `💪 認真扛住進度，意外獲得老闆口頭嘉獎 +$100！（壓力 +${gain}%）`;
      } else {
        log += `💼 認真上班硬扛下來，保住全額日薪（壓力 +${gain}%）。`;
      }
      break;
    }

    case 'work_sloppy': {
      const gain = computeStressGain(run, ev.slackStress, { isShout });
      run.stress = clamp(run.stress + gain, 0, 100);
      const penaltyChance = hasDisaster(run, 'air_points') ? 0.45 : 0.32;
      if (rng() < penaltyChance) {
        if (run.dailyFreeShield) {
          run.dailyFreeShield = false;
          log += `😑 眼神死敷衍，主管正要開罵時被吃過你雞排的同事救場！（壓力 +${gain}%）`;
        } else {
          run.dailySalaryPenalty += 100;
          log += `😑 假裝敲鍵盤被嫌產出太慢，被扣績效 -$100（壓力 +${gain}%）。`;
        }
      } else {
        log += `😶 戴上社畜面具敷衍過關，壓力只微幅 +${gain}%。`;
      }
      break;
    }

    case 'slack_toilet': {
      run.stats.toiletCount += 1;
      const baseCatch = hasDisaster(run, 'toilet_nerf') ? 0.42 : 0.30;
      const catchProb = getCatchProbability(run, baseCatch);
      if (rng() < catchProb) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          log += '🚽 在廁所滑手機遇到老闆，還好你有長輩緣，老闆笑笑拍肩放你一馬！';
        } else {
          run.stats.caughtCount += 1;
          const fine = 250 + Math.floor(rng() * 3) * 75; // 250, 325, 400
          run.dailySalaryPenalty += fine;
          run.stress = clamp(run.stress + 15, 0, 100);
          log += `🚨 帶薪拉屎被抓包！當日薪水倒扣 -$${fine}，尷尬到壓力 +15%！`;
        }
      } else {
        let relief = 18 + Math.floor(rng() * 8); // 18~25
        if (hasDisaster(run, 'toilet_nerf')) relief = Math.round(relief * 0.5);
        if (run.trait?.id === 'milk_tea_gut') relief = Math.min(45, relief * 2);
        run.stress = clamp(run.stress - relief, 0, 100);
        if (run.trait?.id === 'milk_tea_gut' && rng() < 0.30) {
          run.dailySalaryPenalty += 150;
          log += `🚽 暢快帶薪拉屎降壓 -${relief}%！（但拉肚子太久被扣薪 -$150）`;
        } else {
          log += `🚽 躲進廁所享受帶薪拉屎自由，壓力 -${relief}%！`;
        }
      }
      break;
    }

    case 'slack_pantry': {
      const catchProb = getCatchProbability(run, 0.22);
      if (rng() < catchProb) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          log += '🍪 茶水間偷吃點心遇到老闆，他還多塞一包餅乾給你！';
        } else {
          run.stats.caughtCount += 1;
          run.dailySalaryPenalty += 180;
          run.stress = clamp(run.stress + 12, 0, 100);
          log += '🚨 在茶水間放空被主管當場抓去開檢討會（扣薪 -$180，壓力 +12%）！';
        }
      } else {
        const relief = hasDisaster(run, 'pantry_nerf') ? 6 : 12;
        run.stress = clamp(run.stress - relief, 0, 100);
        log += `🍪 茶水間掠食兼聽八卦，心情舒暢（壓力 -${relief}%）！`;
      }
      break;
    }

    case 'slack_shopping': {
      run.stats.shopCount += 1;
      const catchProb = getCatchProbability(run, 0.26);
      if (rng() < catchProb) {
        if (run.trait?.id === 'elder_charm' && rng() < 0.25) {
          log += '🛒 逛網拍被老闆路過看到，他以為你在做競品調研還點頭稱讚！';
        } else {
          run.stats.caughtCount += 1;
          run.dailySalaryPenalty += 220;
          run.stress = clamp(run.stress + 14, 0, 100);
          log += '🚨 上班逛網拍忘記切視窗被抓包！（扣薪 -$220，壓力 +14%）';
        }
      } else {
        const spent = Math.min(run.cash, 80);
        run.cash -= spent;
        run.stress = clamp(run.stress - 10, 0, 100);
        log += `🛒 偷偷逛網拍買了療癒小物（-$${spent}，壓力 -10%）`;
        // ONLY source of hidden legendary gears!
        const unowned = LEGENDARY_GEAR_LIST.filter((g) => !hasGear(run, g.id));
        if (unowned.length > 0 && rng() < 0.42) {
          run.pendingGearOffer = pick(unowned, rng);
          log += `，還刷到隱藏職場神裝【${run.pendingGearOffer.name}】限時特賣！`;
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
        log += `🗣️ 精準已讀亂回＋陰陽怪氣把黑鍋反彈回主管桌上！爽度爆表（壓力 -${relief}%）！`;
      } else {
        run.dailySalaryPenalty += 260;
        run.stress = clamp(run.stress + 18, 0, 100);
        log += '💥 反擊力道過猛被記警告（扣薪 -$260，壓力 +18%）！';
      }
      break;
    }

    case 'cond_steal_tp': {
      run.stats.stolenTpCount += 1;
      run.dailyToiletPaperSaved += 80;
      run.stress = clamp(run.stress - 5, 0, 100);
      log += '🧻 趁沒人從儲藏室偷塞兩捲衛生紙塞進背包（今晚生活費 -$80，心裡莫名踏實）！';
      break;
    }

    case 'cond_ghost_blame': {
      run.stress = clamp(run.stress - 14, 0, 100);
      log += '👻 淡定把急件指派給「已離職半年的前輩幽靈帳號」，成功爭取喘息（壓力 -14%）！';
      break;
    }

    default:
      break;
  }

  run.lastSlotLog = log;
  return advanceSlotOrFinishDay(run, rng);
}

export function resolveCareerGamble(run, choice, rng = Math.random) {
  const gamble = run.activeCareerGamble;
  if (!gamble) return;
  run.activeCareerGamble = null;

  if (gamble.type === 'headhunter') {
    if (choice === 'accept') {
      if (rng() < 0.55) {
        // Wash away 1 disaster + restore health + salary bump!
        if (run.disasters.length > 0) run.disasters.pop();
        run.companyHealth = clamp(run.companyHealth + 25, 0, 100);
        run.dailySalaryBonus += 100;
        run.stress = clamp(run.stress - 20, 0, 100);
        run.lastSlotLog = '🎯 跳槽成功！洗掉 1 項爛公司災難，日薪 +$100，公司健康度 +25！';
      } else {
        run.companyHealth = clamp(run.companyHealth - 15, 0, 100);
        run.stress = clamp(run.stress + 15, 0, 100);
        run.lastSlotLog = '🕳️ 跳進更坑的新創火坑！公司健康度 -15，壓力 +15%！';
      }
    } else {
      run.stress = clamp(run.stress - 5, 0, 100);
      run.lastSlotLog = '🛡️ 婉拒獵頭繼續苟活，壓力 -5%。';
    }
  } else {
    // year_end_box
    if (choice === 'accept') {
      if (rng() < 0.55) {
        run.cash += 600;
        run.stress = clamp(run.stress - 15, 0, 100);
        run.lastSlotLog = '🎁 尾牙盲盒抽中現金大紅包 +$600，壓力 -15%！';
      } else {
        run.vouchersCount += 3;
        run.stress = clamp(run.stress + 10, 0, 100);
        run.lastSlotLog = '🎁 抽中「老闆簽名勵志書＋3 張無用折價券」，壓力 +10%！';
      }
    } else {
      run.cash += 150;
      run.lastSlotLog = '💵 穩健領取參加獎現金 +$150。';
    }
  }

  if (run.companyHealth <= 0) {
    finalizeGameOver(run, 'last_watchman', rng);
    return;
  }
  if (run.stress >= 100) {
    finalizeGameOver(run, resolveStressEndingId(run), rng);
    return;
  }
  settleDay(run, rng);
}

/**
 * 18:00 Daily Settlement implementing all 4 locked specs
 */
export function settleDay(run, rng = Math.random) {
  // 1. Track consecutiveNoCareDays (Spec #1 Tier 2)
  if (!run.dailySpentCare) {
    run.consecutiveNoCareDays += 1;
  } else {
    run.consecutiveNoCareDays = 0;
  }

  // 2. Payout any pendingSalaries due today (Spec #4)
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

  // 3. Calculate today's earned salary
  const grossSalary = getEffectiveBaseDailySalary(run) + run.dailyWorkBonus;
  const voucherCut = hasDisaster(run, 'voucher_salary');
  let payableSalary = voucherCut ? Math.round(grossSalary * 0.5) : grossSalary;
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

  // 4. Company health natural decay: Day 1-4 = 0, Day 5+ = -3/day (Spec #2)
  const naturalDecay = run.day >= 5 ? 3 : 0;
  run.companyHealth = clamp(run.companyHealth - naturalDecay, 0, 100);

  // 5. Eat dirt check (cash <= 0 triggers +30%~40% stress spiral)
  let eatDirtMeme = null;
  let eatDirtStress = 0;
  if (run.cash <= 0) {
    run.eatDirtCount += 1;
    eatDirtStress = 30 + Math.floor(rng() * 11); // 30~40
    run.stress = clamp(run.stress + eatDirtStress, 0, 100);
    eatDirtMeme = pick(EAT_DIRT_MEMES, rng);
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
  };

  // 6. Forced ending checks (Spec #1 exact priority)
  if (run.companyHealth <= 0) {
    finalizeGameOver(run, 'last_watchman', rng);
    return;
  }
  if (run.stress >= 100) {
    finalizeGameOver(run, resolveStressEndingId(run), rng);
    return;
  }
  if (run.day >= 25) {
    finalizeGameOver(run, 'office_buddha', rng);
    return;
  }

  run.phase = PHASES.DAY_SUMMARY;
}

export function proceedToNextDay(run, rng = Math.random) {
  run.day += 1;
  startMorningShop(run, rng);
}

/**
 * Auto-pick 3 absurd achievement badges earned during the run for the 9:16 share card
 */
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
  if (run.day >= 10) candidates.push(`🏅 十日老鳥生存者`);

  const defaults = [
    `📅 撐過 ${run.day} 天`,
    `💼 ${run.company?.name || '神秘公司'}認證`,
    `😵 最高現金 $${run.stats.maxCash}`,
  ];

  const merged = [...candidates, ...defaults];
  return merged.slice(0, 3);
}
