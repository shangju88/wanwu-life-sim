// Weighted birth roller & multi-realm life simulation engine for 万物平行人生.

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
    { age: '8岁', ageYears: 8, stage: 'prime' },
    { age: '9岁', ageYears: 9, stage: 'senior' },
    { age: '晚年', ageYears: 11, stage: 'senior', farewell: true },
  ],
  standard: [
    { age: '2个月', ageYears: 0.2, stage: 'baby' },
    { age: '6个月', ageYears: 0.5, stage: 'teen' },
    { age: '1岁', ageYears: 1, stage: 'young' },
    { age: '2岁', ageYears: 2, stage: 'prime' },
    { age: '4岁', ageYears: 4, stage: 'prime' },
    { age: '6岁', ageYears: 6, stage: 'prime' },
    { age: '8岁', ageYears: 8, stage: 'prime' },
    { age: '10岁', ageYears: 10, stage: 'senior' },
    { age: '晚年', ageYears: 14, stage: 'senior', farewell: true },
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
  return ev.category === 'health' && ev.stage === 'prime';
}

function pickEventForTurn(state, turn, rng = Math.random) {
  if (turn.farewell) {
    const targetId = state.species.realm === 'wildlife' ? 'wild_senior_farewell' : 'senior_farewell';
    const forced = EVENTS.find((e) => e.id === targetId);
    if (forced) return forced;
  }

  let pool = EVENTS.filter(
    (ev) =>
      isEventEligible(ev, state, turn.stage) &&
      ev.id !== 'senior_farewell' &&
      ev.id !== 'wild_senior_farewell'
  );

  // Graceful fallback within the same species group if a stage pool is thin
  if (pool.length === 0) {
    pool = EVENTS.filter(
      (ev) =>
        !state.usedEventIds.has(ev.id) &&
        ev.id !== 'senior_farewell' &&
        ev.id !== 'wild_senior_farewell' &&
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
        ev.id !== 'senior_farewell' &&
        ev.id !== 'wild_senior_farewell'
    );
  }

  // Pet & Exotic organic optional illness trigger (never forced every run)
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
      triggerChance = state.illnessCount === 0 ? 0.12 : 0.04;
      if (state.flags.has('dry_food_only') && state.species.group === 'cat') triggerChance += 0.05;
      if (state.flags.has('sofa_jumper') && state.species.group === 'dog') triggerChance += 0.05;
      if (state.flags.has('standing_beg') && state.species.group === 'dog') triggerChance += 0.04;
      if (state.flags.has('chubby')) triggerChance += 0.04;
      if (state.flags.has('science_care')) triggerChance -= 0.03;
      triggerChance = Math.max(0.05, Math.min(0.26, triggerChance));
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

function formatFinalLifespan(state, isEarly, rng) {
  if (isEarly) {
    return { years: Math.max(1, Math.round(state.currentTurnAgeYears)), label: state.age };
  }
  const [minY, maxY] = state.species.baseLifespan;

  if (state.species.lifespanClass === 'short') {
    const minM = Math.max(12, Math.round(minY * 12));
    const maxM = Math.round(maxY * 12) + 5;
    const bonusM = Math.round((state.stats.health - 65) * 0.12);
    const totalM = Math.max(minM, Math.min(maxM, Math.round(minM + (maxM - minM) * (0.35 + rng() * 0.55) + bonusM)));
    const y = Math.floor(totalM / 12);
    const m = totalM % 12;
    return { years: y, label: m > 0 ? `${y} 岁 ${m} 个月` : `${y} 岁` };
  }

  let score = (state.stats.health - 62) * 0.05;
  if (state.flags.has('neutered')) score += 0.6;
  if (state.flags.has('science_care')) score += 0.6;
  if (state.flags.has('good_drinker')) score += 0.5;
  if (state.flags.has('vaccinated')) score += 0.4;
  if (state.flags.has('stray')) score -= 2.0;
  if (state.flags.has('chubby')) score -= 0.6;
  if (state.stats.bond >= 80) score += 0.4;

  const base = minY + (maxY - minY) * (0.35 + rng() * 0.55) + score;
  const years = Math.max(minY, Math.min(maxY + 2, Math.round(base)));
  const months = Math.floor(rng() * 11) + 1;
  return { years, label: `${years} 岁 ${months} 个月` };
}

function buildEndingTitle(state, isEarly, lifespanYears) {
  if (isEarly) return '遗憾短暂停留的平行人生';
  if (state.species.realm === 'wildlife') {
    if (state.highlightCount >= 2) return '登上纪录片封面的荒野传奇';
    if (state.stats.bond >= 85 && state.stats.health >= 78) return '自由驰骋 · 山野长寿之灵';
    return '与雪域山川共呼吸的一生';
  }
  if (state.illnessCount === 0 && state.stats.happy >= 85 && state.stats.bond >= 80) {
    return '零病痛神仙毛孩子';
  }
  if (state.flags.has('rescued')) return '逆风翻盘的被爱小宝';
  if (state.flags.has('chaos_maker') && state.stats.happy >= 80) return '拆家但被宠上天的喜剧之王';
  if (state.flags.has('chubby')) return '圆润幸福的干饭大王';
  if (state.highlightCount >= 1 && state.stats.happy >= 88) return '活成表情包顶流的一生';
  if (lifespanYears >= state.species.baseLifespan[1]) return '长寿满级 · 陪伴天花板';
  if (state.illnessCount >= 1) return '闯关成功 · 平安长大的小勇士';
  return '被温柔爱过的一生';
}

function buildEndingTips(state) {
  if (state.tips.length > 0) {
    return {
      title: '这一世解锁的养宠小提醒',
      items: state.tips.slice(-3),
    };
  }
  const g = state.species.group;
  if (g === 'cat') {
    return {
      title: '养猫家庭可以记住的小事',
      items: [
        '这一世顺顺利利！日常多喝水、定期体检，能把很多小毛病挡在门外。',
        '公猫如果反复蹲砂盆却几乎没尿、一直叫唤，别犹豫立刻去医院。',
        '家里猫砂盆数量建议 ≥ 猫数 + 1，换环境时保留一块旧垫子帮助减压。',
      ],
    };
  }
  if (g === 'dog') {
    return {
      title: '养狗家庭可以记住的小事',
      items: [
        '这一世平平安安！出门牵好绳、按期驱虫疫苗，是最划算的长寿秘诀。',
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
      `称号：「${summary.title}」`,
      highlights,
      summary.conservation.appeal,
    ].join('\n');
  }
  return [
    `我在《万物平行人生》随机投胎成了【${summary.species.name}】（概率 ${summary.probabilityPct}%）`,
    `开局：${summary.home.name}｜寿命：${summary.lifespanLabel}`,
    `称号：「${summary.title}」（超过 ${summary.percentile}% 同类生灵）`,
    highlights,
    '你这一世会抽到哪种动物？',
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
    stats: {
      health: clamp(78 + (home.initialBonus.health || 0)),
      happy: clamp(70 + (home.initialBonus.happy || 0)),
      bond: clamp(58 + (home.initialBonus.bond || 0)),
    },
    lastDeltas: {},
    flags: new Set(home.startFlags || []),
    usedEventIds: new Set(),
    illnessCount: 0,
    highlightCount: 0,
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
    state.pendingOutcome = null;
    const ev = pickEventForTurn(state, turn, rng);
    state.usedEventIds.add(ev.id);
    if (isIllnessEvent(ev)) state.illnessCount += 1;
    if (ev.highlight) state.highlightCount += 1;
    state.currentEvent = ev;
    state.resolvedChoices = getResolvedChoices(ev, state.species);
    return getSnapshot();
  }

  function finishLife(isEarly) {
    const { years, label } = formatFinalLifespan(state, isEarly, rng);
    const [minY, maxY] = state.species.baseLifespan;
    const ratio = maxY > minY ? (years - minY) / (maxY - minY) : 0.7;
    const percentile = isEarly
      ? Math.max(8, Math.min(35, Math.round(years * 4)))
      : Math.max(45, Math.min(99, Math.round(52 + ratio * 38 + (state.stats.bond - 60) * 0.2)));
    const title = buildEndingTitle(state, isEarly, years);
    const body = isEarly
      ? `这一世还没来得及看够四季，因为身体没扛住突发状况，生命停在了 ${label}。再抽一世，也许就是完全不同的风景。`
      : state.species.realm === 'wildlife'
      ? `这一世我从${home.name}出发，走过了 ${state.memories.length} 个风霜与高光并存的季节，在自由山野里走完 ${label}。`
      : `这一世我从${home.name}出发，经历了 ${state.memories.length} 个难忘片段，在满满的爱意里平安走过了 ${label}。`;

    const summary = {
      species,
      home,
      probabilityPct,
      isEarly,
      lifespanYears: years,
      lifespanLabel: label,
      percentile,
      title,
      body,
      illnessCount: state.illnessCount,
      highlightCount: state.highlightCount,
      memories: state.memories.slice(0, 6),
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

    state.pendingOutcome = {
      label: choice.label,
      text: choice.outcome,
      deltas,
      tip: choice.tip || null,
      fatal: state.stats.health <= 0,
    };

    return getSnapshot();
  }

  function advance() {
    if (!state.pendingOutcome) return getSnapshot();
    if (state.stats.health <= 0) {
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
