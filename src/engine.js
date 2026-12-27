// Weighted birth roller & multi-ending life simulation engine for 万物平行人生.

import { HABITATS, SPECIES } from './data/species.js';
import { EVENTS } from './data/events.js';

const TOTAL_SPECIES_WEIGHT = SPECIES.reduce((sum, s) => sum + s.weight, 0);

const TURN_PLANS = {
  short: [
    { age: '1个月', ageYears: 0.1, stage: 'baby' },
    { age: '3个月', ageYears: 0.25, stage: 'teen' },
    { age: '6个月', ageYears: 0.5, stage: 'young' },
    { age: '10个月', ageYears: 0.8, stage: 'prime' },
    { age: '1岁2个月', ageYears: 1.2, stage: 'prime' },
    { age: '1岁8个月', ageYears: 1.7, stage: 'prime' },
    { age: '2岁', ageYears: 2, stage: 'senior' },
    { age: '晚年', ageYears: 2.5, stage: 'senior', farewell: true },
  ],
  medium: [
    { age: '2个月', ageYears: 0.2, stage: 'baby' },
    { age: '6个月', ageYears: 0.5, stage: 'teen' },
    { age: '1岁', ageYears: 1, stage: 'young' },
    { age: '2岁', ageYears: 2, stage: 'prime' },
    { age: '4岁', ageYears: 4, stage: 'prime' },
    { age: '6岁', ageYears: 6, stage: 'prime' },
    { age: '8岁', ageYears: 8, stage: 'senior' },
    { age: '9岁', ageYears: 9, stage: 'senior' },
    { age: '晚年', ageYears: 10.5, stage: 'senior', farewell: true },
  ],
  standard: [
    { age: '2个月', ageYears: 0.2, stage: 'baby' },
    { age: '6个月', ageYears: 0.5, stage: 'teen' },
    { age: '1岁', ageYears: 1, stage: 'young' },
    { age: '2岁', ageYears: 2, stage: 'prime' },
    { age: '4岁', ageYears: 4, stage: 'prime' },
    { age: '6岁', ageYears: 6, stage: 'prime' },
    { age: '9岁', ageYears: 9, stage: 'senior' },
    { age: '11岁', ageYears: 11, stage: 'senior' },
    { age: '晚年', ageYears: 13, stage: 'senior', farewell: true },
  ],
};

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function pickWeighted(items, weightFn, rng = Math.random) {
  const weights = items.map((it) => Math.max(0, weightFn(it)));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return items[0];
  let r = rng() * total;
  for (let i = 0; i < items.length; i += 1) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function getSpeciesProbability(species) {
  return ((species.weight / TOTAL_SPECIES_WEIGHT) * 100).toFixed(1);
}

export function getMeterLabels(realm) {
  if (realm === 'wildlife') {
    return { health: '健康', happy: '活力', bond: '顺遂' };
  }
  return { health: '健康', happy: '开心', bond: '羁绊' };
}

export function rollBirth(rng = Math.random) {
  const species = pickWeighted(SPECIES, (s) => s.weight, rng);
  let home;

  if (species.realm === 'wildlife' && Array.isArray(species.habitatPool)) {
    const candidates = HABITATS.filter((h) => species.habitatPool.includes(h.id));
    home = candidates[Math.floor(rng() * candidates.length)] || HABITATS.find((h) => h.realm === 'wildlife');
  } else if (species.realm === 'exotic') {
    const candidates = HABITATS.filter((h) => h.realm === 'exotic');
    home = pickWeighted(candidates, (h) => h.weights?.default ?? 10, rng);
  } else {
    const candidates = HABITATS.filter((h) => h.realm === 'pet');
    const isStrayFriendly = species.predispositions.includes('stray_tough');
    home = pickWeighted(
      candidates,
      (h) => (isStrayFriendly ? h.weights.strayBreed : h.weights.default),
      rng
    );
  }

  return {
    species,
    home,
    probabilityPct: getSpeciesProbability(species),
  };
}

function getResolvedChoices(ev, species) {
  const base = Array.isArray(ev.choices) ? ev.choices.slice(0, 4) : [];
  const exclusive = ev.speciesChoices?.[species.id];
  if (!exclusive) return base;
  if (base.length >= 4) {
    return [base[0], base[1], base[2], { ...exclusive, isExclusive: true }];
  }
  return [...base, { ...exclusive, isExclusive: true }];
}

function isEventEligible(ev, state, stage) {
  if (ev.stage !== stage) return false;
  if (state.usedEventIds.has(ev.id)) return false;
  if (!Array.isArray(ev.groups) || !ev.groups.includes(state.species.group)) return false;
  if (Array.isArray(ev.speciesIds) && !ev.speciesIds.includes(state.species.id)) return false;
  if (Array.isArray(ev.excludeSpeciesIds) && ev.excludeSpeciesIds.includes(state.species.id)) return false;
  if (ev.requireFlag && !state.flags.has(ev.requireFlag)) return false;
  if (ev.requireNoFlag && state.flags.has(ev.requireNoFlag)) return false;
  return true;
}

function isIllnessEvent(ev) {
  return ev.category === 'health' && (ev.stage === 'prime' || ev.stage === 'senior');
}

function isFarewellId(id) {
  return id === 'senior_farewell' || id === 'senior_farewell_gentle_care' || id === 'wild_senior_farewell';
}

function pickEventForTurn(state, turn, rng = Math.random) {
  if (turn.farewell) {
    let targetId = 'senior_farewell';
    if (state.species.realm === 'wildlife') {
      targetId = 'wild_senior_farewell';
    } else if (state.flags.has('chronic_care') || state.stats.health < 65) {
      targetId = 'senior_farewell_gentle_care';
    }
    const forced = EVENTS.find((e) => e.id === targetId) || EVENTS.find((e) => e.id === 'senior_farewell');
    if (forced) return forced;
  }

  let pool = EVENTS.filter(
    (ev) => isEventEligible(ev, state, turn.stage) && !isFarewellId(ev.id)
  );

  // Graceful fallback within the same species group if a stage pool is thin
  if (pool.length === 0) {
    pool = EVENTS.filter(
      (ev) =>
        !state.usedEventIds.has(ev.id) &&
        !isFarewellId(ev.id) &&
        Array.isArray(ev.groups) &&
        ev.groups.includes(state.species.group) &&
        (!Array.isArray(ev.speciesIds) || ev.speciesIds.includes(state.species.id)) &&
        (!Array.isArray(ev.excludeSpeciesIds) || !ev.excludeSpeciesIds.includes(state.species.id)) &&
        (!ev.requireFlag || state.flags.has(ev.requireFlag)) &&
        (!ev.requireNoFlag || !state.flags.has(ev.requireNoFlag))
    );
  }
  if (pool.length === 0) {
    pool = EVENTS.filter(
      (ev) =>
        Array.isArray(ev.groups) &&
        ev.groups.includes(state.species.group) &&
        (!Array.isArray(ev.speciesIds) || ev.speciesIds.includes(state.species.id)) &&
        (!Array.isArray(ev.excludeSpeciesIds) || !ev.excludeSpeciesIds.includes(state.species.id)) &&
        !isFarewellId(ev.id)
    );
  }

  // Pet & Exotic organic optional illness trigger during prime
  if (turn.stage === 'prime' && state.species.realm !== 'wildlife') {
    const illnessPool = pool.filter(isIllnessEvent);
    const dailyPool = pool.filter((ev) => !isIllnessEvent(ev));
    const canTriggerIllness = state.illnessCount < 2 && illnessPool.length > 0;
    const matchedIllnesses = illnessPool.filter((ev) => {
      const predMatch = !ev.predisposition || state.species.predispositions.includes(ev.predisposition);
      const habitMatch = Array.isArray(ev.preferFlag) && ev.preferFlag.some((f) => state.flags.has(f));
      return predMatch || habitMatch;
    });

    let triggerChance = 0;
    if (canTriggerIllness && matchedIllnesses.length > 0) {
      triggerChance = state.illnessCount === 0 ? 0.16 : 0.06;
      if (state.flags.has('dry_food_only') && state.species.group === 'cat') triggerChance += 0.06;
      if (state.flags.has('sofa_jumper') && state.species.group === 'dog') triggerChance += 0.06;
      if (state.flags.has('standing_beg') && state.species.group === 'dog') triggerChance += 0.04;
      if (state.flags.has('chubby')) triggerChance += 0.05;
      if (state.flags.has('science_care')) triggerChance -= 0.03;
      triggerChance = Math.max(0.06, Math.min(0.32, triggerChance));
    }

    if (canTriggerIllness && matchedIllnesses.length > 0 && rng() < triggerChance) {
      return pickWeighted(
        matchedIllnesses,
        (ev) => {
          let w = 10;
          if (ev.predisposition && state.species.predispositions.includes(ev.predisposition)) w += 18;
          if (Array.isArray(ev.preferFlag) && ev.preferFlag.some((f) => state.flags.has(f))) w += 12;
          return w;
        },
        rng
      );
    }

    if (dailyPool.length > 0) {
      pool = dailyPool;
    }
  }

  // Senior stage: ~36% chance per senior turn (~55% across 2 turns) to encounter aging/chronic-care
  if (turn.stage === 'senior' && state.seniorIllnessCount === 0) {
    const seniorIllnessPool = pool.filter(isIllnessEvent);
    if (seniorIllnessPool.length > 0 && rng() < 0.36) {
      return pickWeighted(
        seniorIllnessPool,
        (ev) => {
          let w = 10;
          if (Array.isArray(ev.speciesIds) && ev.speciesIds.includes(state.species.id)) w += 20;
          if (ev.groups.length === 1) w += 10;
          return w;
        },
        rng
      );
    }
  }

  return pickWeighted(
    pool,
    (ev) => {
      let w = 10;
      if (Array.isArray(ev.speciesIds) && ev.speciesIds.includes(state.species.id)) w += 32;
      if (ev.highlight) w += 22;
      if (Array.isArray(ev.preferSpecies) && ev.preferSpecies.includes(state.species.id)) w += 14;
      if (ev.speciesChoices && ev.speciesChoices[state.species.id]) w += 10;
      if (ev.requireFlag && state.flags.has(ev.requireFlag)) w += 10;
      if (ev.id === 'baby_vaccine' || ev.id === 'young_neuter') w = 9;
      if (ev.id === 'senior_checkup') w = 8;
      return w;
    },
    rng
  );
}

function classifyEndingTier(state, isEarly) {
  if (isEarly) {
    if (state.species.realm === 'wildlife') return 'be_wild';
    if (state.endingKind === 'accident') return 'be_accident';
    return 'be_illness';
  }
  const { health, happy, bond } = state.stats;
  if (health < 68 || (state.flags.has('chronic_care') && health < 80)) {
    return 'bittersweet';
  }
  if (health >= 86 && happy >= 88 && bond >= 86 && state.highlightCount >= 1 && !state.flags.has('chronic_care')) {
    return 'legend';
  }
  if (health >= 76 && happy >= 78 && bond >= 76) {
    return 'he';
  }
  return 'ne';
}

function formatFinalLifespan(state, isEarly, tier, rng) {
  if (isEarly) {
    return { years: Math.max(1, Math.round(state.currentTurnAgeYears)), label: state.age };
  }
  const [minY, maxY] = state.species.baseLifespan;

  if (state.species.lifespanClass === 'short') {
    const minM = Math.max(12, Math.round(minY * 12));
    const maxM = Math.round(maxY * 12);
    const tierShift = tier === 'legend' ? 3 : tier === 'he' ? 1 : tier === 'bittersweet' ? -4 : -2;
    const bonusM = Math.round((state.stats.health - 70) * 0.1) + tierShift;
    const minFloorM = Math.max(10, state.maxReachedMonths + 1);
    const maxCeilM = Math.max(minFloorM, maxM + 3);
    const totalM = Math.max(minFloorM, Math.min(maxCeilM, Math.round(minM + (maxM - minM) * (0.25 + rng() * 0.6) + bonusM)));
    const y = Math.floor(totalM / 12);
    const m = totalM % 12;
    return { years: y, label: m > 0 ? `${y} 岁 ${m} 个月` : `${y} 岁` };
  }

  // More realistic bell-curve around species midpoint instead of always hitting max lifespan.
  let score = (state.stats.health - 76) * 0.06;
  if (tier === 'legend') score += 1.4;
  else if (tier === 'bittersweet') score -= 1.6;
  else if (tier === 'ne') score -= 0.7;
  if (state.flags.has('neutered')) score += 0.4;
  if (state.flags.has('science_care')) score += 0.4;
  if (state.flags.has('good_drinker')) score += 0.3;
  if (state.flags.has('stray')) score -= 1.8;
  if (state.flags.has('chubby')) score -= 0.5;
  if (state.stats.bond >= 88) score += 0.3;

  const base = minY + (maxY - minY) * (0.22 + rng() * 0.58) + score;
  const minReachedY = Math.floor(state.maxReachedMonths / 12);
  const minFloorY = Math.max(Math.max(4, minY - 2), minReachedY);
  const maxCeilY = Math.max(minFloorY, maxY + 1);
  const years = Math.max(minFloorY, Math.min(maxCeilY, Math.round(base)));
  const months = Math.floor(rng() * 11) + 1;
  return { years, label: `${years} 岁 ${months} 个月` };
}

function buildEndingTitle(state, tier) {
  const isWild = state.species.realm === 'wildlife';
  switch (tier) {
    case 'be_wild':
      return '归于风雪的荒野法则';
    case 'be_accident':
      return '没能躲过的那个意外';
    case 'be_illness':
      return '遗憾停在那个深夜';
    case 'legend':
      return isWild ? '登上纪录片封面的荒野传奇' : '封神全网的顶流传奇';
    case 'bittersweet':
      return isWild ? '带伤走完风霜的坚韧老将' : '带着岁月勋章慢慢告别';
    case 'ne':
      return isWild ? '安静走完四季的荒野行者' : '普普通通却被认真爱过的一生';
    case 'he':
    default:
      if (isWild) return '自由驰骋 · 山野长寿之灵';
      if (state.flags.has('rescued')) return '逆风翻盘的被爱小宝';
      if (state.illnessCount === 0 && state.stats.health >= 85) return '零病痛神仙毛孩子';
      if (state.illnessCount >= 1 || state.seniorIllnessCount >= 1) return '熬过风雨、相守到老的奇迹';
      return '被温柔爱过的一生';
  }
}

function buildEndingBody(state, tier, label) {
  const isWild = state.species.realm === 'wildlife';
  const cause = state.endingCause;
  switch (tier) {
    case 'be_wild':
      return `自然从不承诺童话。${cause || '在高原最残酷的一次考验里'}，我的脚步停在了 ${label}。风雪覆盖了足迹，但族群还在继续向前。`;
    case 'be_accident':
      return `${cause || '一场来不及反应的小意外'}，让这一世停在了 ${label}。有些风险看似微不足道，却足以改写一整段陪伴。`;
    case 'be_illness':
      return `${cause || '没能熬过那场来势汹汹的急症'}，这一世遗憾定格在了 ${label}。如果早一点读懂身体的求救信号，也许我们还能一起看更多个春天。`;
    case 'bittersweet':
      return isWild
        ? `老年的风雪和磨平的牙齿让每一步都不容易，但我依然稳稳走完了 ${label}，带着满身荒野的勋章安然谢幕。`
        : `晚年多了几张化验单和每天准时的照顾，可每一次摸头和温水碗都在告诉我「别怕，我陪着你」。我们互相守候，慢慢走完了 ${label}。`;
    case 'ne':
      return isWild
        ? `没有惊天动地的镜头，只有日复一日的风霜与草芽。我平平稳稳地在${state.home.name}走过了 ${label}。`
        : `没有全网爆红的大场面，就是每天准点吃饭、晒太阳、等门开。我安稳普通地在${state.home.name}走过了 ${label}。`;
    case 'legend':
      return isWild
        ? `这一世我从${state.home.name}出发，活成了纪录片里耀眼的自由灵魂，风霜与高光并存地走完 ${label}。`
        : `这一世我从${state.home.name}出发，不仅被爱意满满包围，还留下了闪闪发光的高光名场面，快乐走完 ${label}。`;
    case 'he':
    default:
      return isWild
        ? `这一世我从${state.home.name}出发，走过了 ${state.memories.length} 个风霜与高光并存的季节，在自由山野里走完 ${label}。`
        : `这一世我从${state.home.name}出发，经历了 ${state.memories.length} 个难忘片段，在满满的爱意里平安走过了 ${label}。`;
  }
}

function buildEndingTips(state) {
  if (state.tips.length > 0) {
    return {
      title: state.endingTier?.startsWith('be_') ? '这一世最值得记住的提醒' : '这一世解锁的养宠小提醒',
      items: state.tips.slice(-3),
    };
  }
  const g = state.species.group;
  if (g === 'cat') {
    return {
      title: '养猫家庭可以记住的小事',
      items: [
        '日常多喝水、定期体检，7 岁后每年关注肾功、体重与关节变化。',
        '公猫如果反复蹲砂盆却几乎没尿、一直叫唤，别犹豫立刻去医院。',
        '家里猫砂盆数量建议 ≥ 猫数 + 1，换环境时保留一块旧垫子帮助减压。',
      ],
    };
  }
  if (g === 'dog') {
    return {
      title: '养狗家庭可以记住的小事',
      items: [
        '出门牵好绳、按期驱虫疫苗，老年期留意夜间干咳和散步耐力变化。',
        '巧克力、葡萄/葡萄干、木糖醇和洋葱对狗都有毒，零食一定收好。',
        '长腰或小型犬少跳高沙发、少长时间直立作揖，铺块防滑垫很护关节。',
      ],
    };
  }
  if (g === 'bird') {
    return {
      title: '养鹦鹉家庭可以记住的小事',
      items: [
        '鸟笼远离厨房油烟，尤其避免不粘锅涂层过热释放的气体和香薰喷雾。',
        '玄凤等容易夜惊的鸟儿，晚上留一盏微弱小夜灯能减少撞伤。',
      ],
    };
  }
  if (g === 'snake') {
    return {
      title: '养玉米蛇可以记住的小事',
      items: [
        '防越狱锁扣比想象中更重要，盖子留两毫米缝隙就可能开启客厅大冒险。',
        '保持冷热区温差，喂食后 48 小时内少打扰、蓝眼蜕皮期减少上手。',
      ],
    };
  }
  return {
    title: '养金丝熊可以记住的小事',
    items: [
      '金丝熊是严格独居动物，成年后务必一鼠一笼，别尝试合笼作伴。',
      '不要给仓鼠随意水洗，用专用无尘浴沙干洗更安全；跑轮建议选够大尺寸。',
    ],
  };
}

function buildShareText(summary) {
  const highlights = summary.memories.slice(0, 3).map((m) => `· ${m.age}：${m.text}`).join('\n');
  if (summary.species.realm === 'wildlife' && summary.conservation) {
    return [
      `我在《万物平行人生》随机投胎成了【${summary.species.name}】（概率 ${summary.probabilityPct}%）`,
      `出生地：${summary.home.name}｜寿命：${summary.lifespanLabel}`,
      `结局：「${summary.title}」`,
      highlights,
      summary.conservation.appeal,
    ].join('\n');
  }
  return [
    `我在《万物平行人生》随机投胎成了【${summary.species.name}】（概率 ${summary.probabilityPct}%）`,
    `开局：${summary.home.name}｜寿命：${summary.lifespanLabel}`,
    `结局：「${summary.title}」（超过 ${summary.percentile}% 同类生灵）`,
    highlights,
    '你这一世会抽到什么结局？',
  ].join('\n');
}

export function createGame(birth, rng = Math.random) {
  const { species, home, probabilityPct } = birth;
  const turnPlan = TURN_PLANS[species.lifespanClass] || TURN_PLANS.standard;
  const meterLabels = getMeterLabels(species.realm);

  const state = {
    species,
    home,
    probabilityPct,
    turnPlan,
    meterLabels,
    turnIndex: 0,
    age: turnPlan[0].age,
    currentTurnAgeYears: turnPlan[0].ageYears,
    maxReachedMonths: 0,
    stats: {
      health: clamp(78 + (home.initialBonus.health || 0)),
      happy: clamp(70 + (home.initialBonus.happy || 0)),
      bond: clamp(58 + (home.initialBonus.bond || 0)),
    },
    lastDeltas: {},
    flags: new Set(home.startFlags || []),
    usedEventIds: new Set(),
    illnessCount: 0,
    seniorIllnessCount: 0,
    highlightCount: 0,
    endingCause: null,
    endingKind: 'illness',
    endingTier: null,
    memories: [],
    tips: [],
    currentEvent: null,
    resolvedChoices: [],
    pendingOutcome: null,
    summary: null,
  };

  function nextEvent() {
    const turn = state.turnPlan[state.turnIndex];
    if (!turn) return finishLife(false);
    state.age = turn.age;
    state.currentTurnAgeYears = turn.ageYears;
    if (!turn.farewell) {
      state.maxReachedMonths = Math.max(state.maxReachedMonths, Math.round(turn.ageYears * 12));
    }
    state.pendingOutcome = null;
    const ev = pickEventForTurn(state, turn, rng);
    state.usedEventIds.add(ev.id);
    if (isIllnessEvent(ev)) {
      if (ev.stage === 'senior') state.seniorIllnessCount += 1;
      else state.illnessCount += 1;
    }
    if (ev.highlight) state.highlightCount += 1;
    state.currentEvent = ev;
    state.resolvedChoices = getResolvedChoices(ev, state.species);
    return getSnapshot();
  }

  function finishLife(isEarly) {
    const tier = classifyEndingTier(state, isEarly);
    state.endingTier = tier;
    const { years, label } = formatFinalLifespan(state, isEarly, tier, rng);
    const [minY, maxY] = state.species.baseLifespan;
    const ratio = maxY > minY ? Math.max(0, Math.min(1, (years - minY) / (maxY - minY))) : 0.5;
    const percentile = isEarly
      ? Math.max(6, Math.min(34, Math.round(years * 3.5 + 4)))
      : tier === 'legend'
      ? Math.max(88, Math.min(99, Math.round(88 + ratio * 11)))
      : tier === 'bittersweet'
      ? Math.max(38, Math.min(72, Math.round(40 + ratio * 30)))
      : tier === 'ne'
      ? Math.max(42, Math.min(78, Math.round(44 + ratio * 32)))
      : Math.max(62, Math.min(94, Math.round(64 + ratio * 28)));
    const title = buildEndingTitle(state, tier);
    const body = buildEndingBody(state, tier, label);

    const summary = {
      species,
      home,
      probabilityPct,
      isEarly,
      endingTier: tier,
      lifespanYears: years,
      lifespanLabel: label,
      percentile,
      title,
      body,
      illnessCount: state.illnessCount,
      seniorIllnessCount: state.seniorIllnessCount,
      highlightCount: state.highlightCount,
      memories: state.memories.slice(-6),
      conservation: species.conservation || null,
      tips: species.realm === 'wildlife' ? null : buildEndingTips(state),
      stats: { ...state.stats },
    };
    summary.shareText = buildShareText(summary);
    state.summary = summary;
    state.currentEvent = null;
    state.resolvedChoices = [];
    state.pendingOutcome = null;
    return getSnapshot();
  }

  function choose(choiceIndex) {
    if (!state.currentEvent || state.pendingOutcome) return getSnapshot();
    const choice = state.resolvedChoices[choiceIndex];
    if (!choice) return getSnapshot();

    const deltas = {};
    for (const key of ['health', 'happy', 'bond']) {
      const delta = choice.effects?.[key] || 0;
      if (delta !== 0) {
        const before = state.stats[key];
        state.stats[key] = clamp(before + delta);
        deltas[key] = state.stats[key] - before;
      }
    }
    state.lastDeltas = deltas;

    if (Array.isArray(choice.addFlags)) {
      choice.addFlags.forEach((f) => state.flags.add(f));
    }
    if (Array.isArray(choice.removeFlags)) {
      choice.removeFlags.forEach((f) => state.flags.delete(f));
    }

    const memText = choice.memory || state.currentEvent.title;
    state.memories.push({
      age: state.age,
      text: memText,
      isHealth: isIllnessEvent(state.currentEvent),
      isHighlight: Boolean(state.currentEvent.highlight),
    });

    if (choice.tip && !state.tips.includes(choice.tip)) {
      state.tips.push(choice.tip);
    }

    // Check realistic fatal risk (high-risk choices or depleted health)
    const healthDrop = choice.effects?.health || 0;
    let isFatal = false;
    if (state.stats.health <= 0) {
      isFatal = true;
    } else if (state.stats.health <= 18 && healthDrop <= -16) {
      isFatal = true;
    } else if (typeof choice.fatalChance === 'number' && choice.fatalChance > 0 && rng() < choice.fatalChance) {
      isFatal = true;
    }

    if (isFatal) {
      state.endingCause = choice.fatalReason || state.currentEvent.title;
      state.endingKind = choice.fatalKind || (state.species.realm === 'wildlife' ? 'wild' : 'illness');
    }

    state.pendingOutcome = {
      label: choice.label,
      text: isFatal && choice.fatalOutcome ? choice.fatalOutcome : choice.outcome,
      deltas,
      tip: choice.tip || null,
      fatal: isFatal,
    };

    return getSnapshot();
  }

  function advance() {
    if (!state.pendingOutcome) return getSnapshot();
    if (state.pendingOutcome.fatal || state.stats.health <= 0) {
      return finishLife(true);
    }
    state.turnIndex += 1;
    if (state.turnIndex >= state.turnPlan.length) {
      return finishLife(false);
    }
    return nextEvent();
  }

  function getSnapshot() {
    return {
      species: state.species,
      home: state.home,
      probabilityPct: state.probabilityPct,
      meterLabels: state.meterLabels,
      age: state.age,
      turnIndex: state.turnIndex,
      totalTurns: state.turnPlan.length,
      stats: { ...state.stats },
      lastDeltas: { ...state.lastDeltas },
      illnessCount: state.illnessCount,
      seniorIllnessCount: state.seniorIllnessCount,
      highlightCount: state.highlightCount,
      memories: state.memories.slice(),
      currentEvent: state.currentEvent,
      resolvedChoices: state.resolvedChoices.slice(),
      pendingOutcome: state.pendingOutcome,
      summary: state.summary,
      isHealthTurn: state.currentEvent ? isIllnessEvent(state.currentEvent) : false,
      isHighlightTurn: state.currentEvent ? Boolean(state.currentEvent.highlight) : false,
    };
  }

  nextEvent();

  return { choose, advance, getSnapshot };
}
