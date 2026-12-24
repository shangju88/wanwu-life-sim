// Touch-friendly mobile-first UI for 万物平行人生.

import { SPECIES, renderSpeciesSvg } from './data/species.js';
import { createGame, getSpeciesProbability, rollBirth } from './engine.js';
import { generateSharePoster } from './poster.js';

const RUN_COUNT_KEY = 'all_creatures_run_count_v1';
const CHOICE_KEYS = ['A', 'B', 'C', 'D'];

const els = {
  app: document.getElementById('app'),
  topbar: document.getElementById('topbar'),
  topbarAvatar: document.getElementById('topbar-avatar'),
  topbarName: document.getElementById('topbar-name'),
  topbarAge: document.getElementById('topbar-age'),
  topbarHome: document.getElementById('topbar-home'),
  runPill: document.getElementById('run-pill'),
  btnMute: document.getElementById('btn-mute'),
  meters: document.getElementById('meters'),
  viewport: document.getElementById('viewport'),
  posterModal: document.getElementById('poster-modal'),
  posterImg: document.getElementById('poster-img'),
  toast: document.getElementById('toast'),
};

const ICON_SOUND_ON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;
const ICON_SOUND_OFF = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
const ICON_TIP = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><circle cx="12" cy="8.2" r="0.6" fill="currentColor" stroke="none"/></svg>`;

// -------- Safe localStorage Run Counter --------
function loadRunCount() {
  try {
    const val = Number(window.localStorage.getItem(RUN_COUNT_KEY) || 0);
    return Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function saveRunCount(n) {
  try {
    window.localStorage.setItem(RUN_COUNT_KEY, String(n));
  } catch {
    // Ignore inside restricted WebViews.
  }
}

let runCount = loadRunCount();

function syncRunPill() {
  const n = Math.max(1, runCount);
  els.runPill.textContent = `第 ${n} 世`;
}

// -------- Subtle Web Audio SFX --------
let audioCtx = null;
let muted = false;

function playTone(freq, endFreq, dur, gain = 0.04, type = 'sine', delay = 0) {
  if (muted) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const vol = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.linearRampToValueAtTime(gain, t + 0.01);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(vol);
    vol.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Ignore audio blocks inside WebViews.
  }
}

const sfx = {
  tap: () => playTone(520, 380, 0.055, 0.04, 'triangle'),
  tick: () => playTone(680, 620, 0.026, 0.02, 'triangle'),
  reveal: () => {
    playTone(392, 0, 0.08, 0.04, 'sine', 0);
    playTone(523.25, 0, 0.14, 0.045, 'sine', 0.06);
  },
  endGood: () => {
    playTone(523.25, 0, 0.1, 0.045, 'triangle', 0);
    playTone(659.25, 0, 0.1, 0.045, 'triangle', 0.09);
    playTone(783.99, 0, 0.22, 0.05, 'triangle', 0.18);
  },
  endEarly: () => {
    playTone(311, 233, 0.22, 0.035, 'sine', 0);
    playTone(233, 196, 0.28, 0.035, 'sine', 0.16);
  },
};

function syncMuteButtons() {
  const icon = muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
  els.btnMute.innerHTML = icon;
  els.btnMute.setAttribute('aria-pressed', String(muted));
  const landingMute = document.getElementById('landing-btn-mute');
  if (landingMute) {
    landingMute.innerHTML = icon;
    landingMute.setAttribute('aria-pressed', String(muted));
  }
}

// -------- Helpers --------
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
}

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDelta(val) {
  return val > 0 ? `+${val}` : `${val}`;
}

function setRealm(realm) {
  els.app.dataset.realm = realm || 'pet';
}

// Lightweight scene-matched geometric SVG+CSS micro-animations
function inferSceneKey(ev) {
  if (ev.scene) return ev.scene;
  if (ev.highlight) return 'sparkle';
  const hay = `${ev.id} ${ev.tag || ''} ${ev.title || ''}`;
  if (/health|urinary|toxic|fumes|lump|ckd|heart|dental|foreign|spine|patella/.test(hay)) return 'alert';
  if (/winter|blizzard|storm|snow|寒潮|暴风雪|雪|冰/.test(hay)) return 'snow';
  if (/rain|stream|river|bath|雨|溪|洗澡|水浴|水盘/.test(hay)) return 'rain';
  if (/food|snack|cny|bamboo|paper|chocolate|干饭|过年|竹笋|瓜子|拖鞋/.test(hay)) return 'food';
  if (/parkour|sprint|migration|walk|fetch|beach|run|迁徙|跑|遛弯|海|冲刺/.test(hay)) return 'run';
  if (/farewell|sleep|senior_cozy|gray_whiskers|晚年|告别|困了|蓝雾|夜/.test(hay)) return 'sleep';
  if (/sun|summer|meadow|grass|晒太阳|夏天|暖阳|草/.test(hay)) return 'sun';
  return 'play';
}

function renderSceneAnim(ev) {
  const key = inferSceneKey(ev);
  let svg = '';
  switch (key) {
    case 'sparkle':
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <path class="fx-pulse" d="M68 8 L71 15 L78 18 L71 21 L68 28 L65 21 L58 18 L65 15 Z" fill="#E3AA24"/>
        <path class="fx-pulse-d" d="M180 4 L184 14 L194 18 L184 22 L180 32 L176 22 L166 18 L176 14 Z" fill="#DF9A16"/>
        <path class="fx-pulse" d="M292 8 L295 15 L302 18 L295 21 L292 28 L289 21 L282 18 L289 15 Z" fill="#E3AA24"/>
        <circle class="fx-pulse-slow" cx="126" cy="18" r="3" fill="#F0C75E"/>
        <circle class="fx-pulse-slow" cx="234" cy="18" r="3" fill="#F0C75E"/>
      </svg>`;
      break;
    case 'alert':
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <path class="fx-ecg" d="M16 19 H104 L112 19 L118 13 L126 26 L134 6 L142 30 L149 19 H214 L222 19 L228 13 L236 26 L244 8 L252 28 L259 19 H344" stroke="#C84B4B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
      break;
    case 'snow':
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <g class="fx-snow-1" fill="#5D8FA8"><circle cx="72" cy="10" r="3"/><circle cx="212" cy="6" r="2.6"/><circle cx="318" cy="12" r="2.8"/></g>
        <g class="fx-snow-2" fill="#82B0C4"><circle cx="128" cy="8" r="2.4"/><circle cx="268" cy="10" r="3"/></g>
        <g class="fx-snow-3" fill="#4A7E96"><circle cx="172" cy="12" r="2.2"/><circle cx="40" cy="6" r="2.5"/></g>
      </svg>`;
      break;
    case 'rain':
      svg = `<svg viewBox="0 0 360 36" fill="none" stroke="#53869D" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <g class="fx-rain-1"><line x1="66" y1="6" x2="60" y2="18"/><line x1="186" y1="4" x2="180" y2="16"/><line x1="300" y1="6" x2="294" y2="18"/></g>
        <g class="fx-rain-2"><line x1="118" y1="8" x2="112" y2="20"/><line x1="242" y1="6" x2="236" y2="18"/></g>
        <g class="fx-rain-3"><line x1="152" y1="4" x2="146" y2="16"/><line x1="330" y1="8" x2="324" y2="20"/></g>
      </svg>`;
      break;
    case 'food':
      svg = `<svg viewBox="0 0 360 36" fill="none" stroke="#CE7D3A" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path class="fx-steam-1" d="M132 28 C126 22 138 16 132 10"/>
        <path class="fx-steam-2" d="M180 28 C174 21 186 15 180 9"/>
        <path class="fx-steam-3" d="M228 28 C222 22 234 16 228 10"/>
        <circle cx="96" cy="20" r="2.5" fill="#E3A869" stroke="none" class="fx-pulse"/>
        <circle cx="264" cy="20" r="2.5" fill="#E3A869" stroke="none" class="fx-pulse-d"/>
      </svg>`;
      break;
    case 'run':
      svg = `<svg viewBox="0 0 360 36" fill="#2F856B" aria-hidden="true">
        <g class="fx-paw-1"><circle cx="96" cy="21" r="4"/><circle cx="91" cy="14" r="1.7"/><circle cx="96" cy="12" r="1.7"/><circle cx="101" cy="14" r="1.7"/></g>
        <g class="fx-paw-2"><circle cx="152" cy="17" r="4"/><circle cx="147" cy="10" r="1.7"/><circle cx="152" cy="8" r="1.7"/><circle cx="157" cy="10" r="1.7"/></g>
        <g class="fx-paw-3"><circle cx="208" cy="21" r="4"/><circle cx="203" cy="14" r="1.7"/><circle cx="208" cy="12" r="1.7"/><circle cx="213" cy="14" r="1.7"/></g>
        <g class="fx-paw-4"><circle cx="264" cy="17" r="4"/><circle cx="259" cy="10" r="1.7"/><circle cx="264" cy="8" r="1.7"/><circle cx="269" cy="10" r="1.7"/></g>
      </svg>`;
      break;
    case 'sun':
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <g class="fx-spin" stroke="#DC9626" stroke-width="2" stroke-linecap="round">
          <line x1="180" y1="3" x2="180" y2="8"/><line x1="180" y1="28" x2="180" y2="33"/>
          <line x1="165" y1="18" x2="170" y2="18"/><line x1="190" y1="18" x2="195" y2="18"/>
          <line x1="169" y1="7" x2="173" y2="11"/><line x1="187" y1="25" x2="191" y2="29"/>
          <line x1="191" y1="7" x2="187" y2="11"/><line x1="173" y1="25" x2="169" y2="29"/>
        </g>
        <circle cx="180" cy="18" r="6" fill="#F0B542"/>
      </svg>`;
      break;
    case 'sleep':
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <path class="fx-pulse-slow" d="M183 9 A9 9 0 1 0 183 27 A7 7 0 1 1 183 9 Z" fill="#636C96"/>
        <circle class="fx-pulse" cx="122" cy="13" r="2.2" fill="#8C94BA"/>
        <circle class="fx-pulse-d" cx="238" cy="15" r="2.4" fill="#8C94BA"/>
        <circle class="fx-pulse" cx="268" cy="24" r="1.8" fill="#A6ADC9"/>
        <circle class="fx-pulse-d" cx="92" cy="23" r="1.8" fill="#A6ADC9"/>
      </svg>`;
      break;
    case 'play':
    default:
      svg = `<svg viewBox="0 0 360 36" fill="none" aria-hidden="true">
        <circle class="fx-bubble-1" cx="110" cy="20" r="6" stroke="#9B6FB3" stroke-width="1.8" fill="rgba(182,140,204,0.22)"/>
        <circle class="fx-bubble-2" cx="180" cy="17" r="7.5" stroke="#855C9C" stroke-width="1.8" fill="rgba(182,140,204,0.25)"/>
        <circle class="fx-bubble-3" cx="250" cy="20" r="5.5" stroke="#9B6FB3" stroke-width="1.8" fill="rgba(182,140,204,0.22)"/>
      </svg>`;
      break;
  }
  return `<div class="scene-fx scene-fx--${key}">${svg}</div>`;
}

function triggerAvatarReaction(deltas) {
  els.topbarAvatar.classList.remove('is-happy', 'is-wobble');
  void els.topbarAvatar.offsetWidth;
  if ((deltas?.health || 0) <= -8) {
    els.topbarAvatar.classList.add('is-wobble');
  } else if ((deltas?.happy || 0) > 0 || (deltas?.bond || 0) > 0) {
    els.topbarAvatar.classList.add('is-happy');
  }
}

function renderDeltaPills(deltas, meterLabels) {
  const items = Object.entries(deltas || {})
    .filter(([, v]) => v !== 0)
    .map(([k, v]) => {
      const cls = v > 0 ? 'soft-pill soft-pill--sage' : 'soft-pill soft-pill--rose';
      return `<span class="${cls}">${esc(meterLabels[k] || k)} ${formatDelta(v)}</span>`;
    })
    .join('');
  return items ? `<div class="delta-row">${items}</div>` : '';
}

function renderMeters(stats, meterLabels, deltas = {}) {
  const defs = [
    { key: 'health', label: meterLabels.health },
    { key: 'happy', label: meterLabels.happy },
    { key: 'bond', label: meterLabels.bond },
  ];
  els.meters.innerHTML = defs
    .map((m) => {
      const val = stats[m.key] ?? 0;
      const d = deltas[m.key] || 0;
      const fillClass =
        m.key === 'health' && val <= 35 ? 'meter__fill meter__fill--health-low' : `meter__fill meter__fill--${m.key}`;
      const deltaHtml =
        d !== 0
          ? `<span class="meter__delta ${d > 0 ? 'meter__delta--up' : 'meter__delta--down'}">${formatDelta(d)}</span>`
          : '';
      return `
        <div class="meter">
          <div class="meter__top">
            <span class="meter__label">${esc(m.label)}</span>
            <span class="meter__val">${val}</span>
          </div>
          <div class="meter__track">
            <div class="${fillClass}" style="width:${val}%"></div>
          </div>
          ${deltaHtml}
        </div>
      `;
    })
    .join('');
}

// -------- App Screens --------
let currentBirth = null;
let game = null;
let rouletteTimer = null;
let lastPoster = null;
let posterBusy = false;

function openPosterModal(dataUrl) {
  els.posterImg.src = dataUrl;
  els.posterModal.hidden = false;
  const preview = els.posterModal.querySelector('.poster-modal__preview');
  if (preview) preview.scrollTop = 0;
}

function closePosterModal() {
  els.posterModal.hidden = true;
}

function stopRoulette() {
  if (rouletteTimer) {
    clearInterval(rouletteTimer);
    rouletteTimer = null;
  }
}

function renderLanding() {
  stopRoulette();
  setRealm('pet');
  els.topbar.hidden = true;
  els.viewport.classList.add('viewport--centered');

  const sampleCat = SPECIES.find((s) => s.id === 'orange_cat');
  const sampleWild = SPECIES.find((s) => s.id === 'snow_leopard');
  const sampleDog = SPECIES.find((s) => s.id === 'corgi');

  els.viewport.innerHTML = `
    <div class="landing fade-up">
      <div class="landing__top-bar">
        <span class="soft-pill" style="padding:4px 10px;font-size:11px;">第一视角互动模拟</span>
        <button type="button" class="icon-btn" id="landing-btn-mute" data-action="toggle-mute" aria-label="开关音效" aria-pressed="${muted}">
          ${muted ? ICON_SOUND_OFF : ICON_SOUND_ON}
        </button>
      </div>
      <div class="landing__preview-pair">
        <div class="preview-bubble preview-bubble--sm">${renderSpeciesSvg(sampleCat)}</div>
        <div class="preview-bubble">${renderSpeciesSvg(sampleWild)}</div>
        <div class="preview-bubble preview-bubble--sm">${renderSpeciesSvg(sampleDog)}</div>
      </div>
      <h1 class="landing__title">万物平行人生</h1>
      <p class="landing__sub">随机投胎成猫狗、异宠或雪域生灵，用它的第一视角过完这一辈子。</p>
      <div class="landing__meta-row">
        <span class="soft-pill soft-pill--accent">${SPECIES.length} 种生灵</span>
        <span class="soft-pill">专属选项 · 高光时刻</span>
        <span class="soft-pill">约 1 分钟一世</span>
      </div>
      <button type="button" class="btn-primary" data-action="roll-birth">
        <span>随机投胎，开始这一世</span>
      </button>
      <p class="disclaimer-note">虚构互动剧情 · 野生动物卡片含真实生态保护进展</p>
    </div>
  `;
}

function renderBirthScreen(animate = true) {
  stopRoulette();
  els.topbar.hidden = true;
  els.viewport.classList.add('viewport--centered');

  currentBirth = rollBirth();
  const { species, home, probabilityPct } = currentBirth;
  setRealm(species.realm);

  const habitatHeading = species.realm === 'wildlife' ? '出生地' : '开局环境';
  const badgeClass =
    species.realm === 'wildlife'
      ? 'soft-pill--pine'
      : home.stray
      ? 'soft-pill--amber'
      : 'soft-pill--sage';
  const badgeText =
    species.realm === 'wildlife'
      ? '自由荒野'
      : home.stray
      ? '困难开局'
      : '有家真好';

  els.viewport.innerHTML = `
    <div class="birth-card fade-up">
      <div class="birth-top-pills">
        <span class="birth-prob" id="birth-prob">本世投胎中…</span>
      </div>
      <div class="birth-portrait is-rolling" id="birth-portrait">${renderSpeciesSvg(species)}</div>
      <h2 class="birth-title" id="birth-title">${esc(species.name)}</h2>
      <p class="birth-tagline" id="birth-tagline">${esc(species.tagline)}</p>
      <div class="trait-row" id="birth-traits">
        ${species.traits.map((t) => `<span class="soft-pill">${esc(t)}</span>`).join('')}
      </div>
      <div class="home-box" id="birth-home">
        <div class="home-box__top">
          <span>${habitatHeading}：${esc(home.name)}</span>
          <span class="soft-pill ${badgeClass}" style="padding:2px 8px;font-size:10.5px;">${badgeText}</span>
        </div>
        <p class="home-box__desc">${esc(home.desc)}</p>
      </div>
      <div class="btn-pair">
        <button type="button" class="btn-secondary" data-action="roll-birth">换一世重抽</button>
        <button type="button" class="btn-primary" id="btn-start-life" data-action="start-life">就这辈子，出发！</button>
      </div>
    </div>
  `;

  if (!animate) {
    document.getElementById('birth-prob').textContent = `本世概率 ${probabilityPct}% · ${species.speciesLabel}`;
    document.getElementById('birth-portrait').classList.remove('is-rolling');
    return;
  }

  let tick = 0;
  const maxTicks = 8;
  const portraitEl = document.getElementById('birth-portrait');
  const titleEl = document.getElementById('birth-title');
  const probEl = document.getElementById('birth-prob');

  rouletteTimer = setInterval(() => {
    if (tick >= maxTicks) {
      stopRoulette();
      portraitEl.innerHTML = renderSpeciesSvg(species);
      portraitEl.classList.remove('is-rolling');
      titleEl.textContent = species.name;
      probEl.textContent = `本世概率 ${probabilityPct}% · ${species.speciesLabel}`;
      sfx.reveal();
      return;
    }
    const fake = SPECIES[(tick * 4 + Math.floor(Math.random() * 7)) % SPECIES.length];
    portraitEl.innerHTML = renderSpeciesSvg(fake);
    titleEl.textContent = fake.name;
    probEl.textContent = `本世概率 ${getSpeciesProbability(fake)}%`;
    sfx.tick();
    tick += 1;
  }, 65);
}

function renderLifeView(snap) {
  stopRoulette();
  setRealm(snap.species.realm);
  els.topbar.hidden = false;
  els.viewport.classList.remove('viewport--centered');

  els.topbarAvatar.innerHTML = renderSpeciesSvg(snap.species);
  els.topbarName.textContent = `我 · ${snap.species.name}`;
  els.topbarAge.textContent = snap.age;
  els.topbarHome.textContent = snap.home.shortName;
  syncRunPill();
  renderMeters(snap.stats, snap.meterLabels, snap.pendingOutcome ? snap.lastDeltas : {});
  if (snap.pendingOutcome) {
    triggerAvatarReaction(snap.lastDeltas);
  }

  const recentMemories = snap.pendingOutcome ? snap.memories.slice(-4, -1) : snap.memories.slice(-4);
  const memoriesHtml = recentMemories.length
    ? `<div class="history-feed">
         ${recentMemories
           .map((m) => {
             const cls = m.isHealth
               ? 'memory-item memory-item--health'
               : m.isHighlight
               ? 'memory-item memory-item--highlight'
               : 'memory-item';
             return `<div class="${cls}"><span class="memory-item__age">${esc(m.age)}</span><span class="memory-item__text">${esc(m.text)}</span></div>`;
           })
           .join('')}
       </div>`
    : '';

  const ev = snap.currentEvent;
  const cardCls = snap.isHealthTurn
    ? 'event-card event-card--health fade-up'
    : snap.isHighlightTurn
    ? 'event-card event-card--highlight fade-up'
    : 'event-card fade-up';
  const tagCls = snap.isHealthTurn
    ? 'event-tag event-tag--health'
    : snap.isHighlightTurn
    ? 'event-tag event-tag--highlight'
    : 'event-tag';
  const tagText = snap.isHighlightTurn ? `★ ${ev.tag || '高光时刻'}` : ev.tag;

  let actionArea = '';
  if (snap.pendingOutcome) {
    const o = snap.pendingOutcome;
    const tipHtml = o.tip
      ? `<div class="tip-box"><span class="tip-box__icon">${ICON_TIP}</span><span><strong>小知识：</strong>${esc(o.tip)}</span></div>`
      : '';
    const ctaText = o.fatal
      ? '查看这一世的结局'
      : snap.turnIndex >= snap.totalTurns - 1
      ? '翻开这一世的档案'
      : '继续前行 →';
    actionArea = `
      <div class="outcome-card fade-up">
        <p class="outcome-text">${esc(o.text)}</p>
        ${renderDeltaPills(o.deltas, snap.meterLabels)}
        ${tipHtml}
        <button type="button" class="btn-primary" data-action="advance">${ctaText}</button>
      </div>
    `;
  } else {
    actionArea = `
      <div class="choices">
        ${snap.resolvedChoices
          .map(
            (c, idx) => `
          <button type="button" class="choice-btn" style="--i:${idx}" data-action="choose" data-index="${idx}">
            <span class="choice-btn__dot">${CHOICE_KEYS[idx] || idx + 1}</span>
            <span class="choice-btn__content">
              <span class="choice-btn__label">${esc(c.label)}</span>
            </span>
          </button>`
          )
          .join('')}
      </div>
    `;
  }

  els.viewport.innerHTML = `
    ${memoriesHtml}
    <article class="${cardCls}">
      <div class="event-card__head">
        <span class="event-age">${esc(snap.age)}</span>
        <span class="${tagCls}">${esc(tagText)}</span>
      </div>
      <h2 class="event-title">${esc(ev.title)}</h2>
      ${renderSceneAnim(ev)}
      <p class="event-body">${esc(ev.body)}</p>
    </article>
    ${actionArea}
  `;

  els.viewport.scrollTop = els.viewport.scrollHeight;
}

function renderSummaryView(snap) {
  const s = snap.summary;
  setRealm(s.species.realm);
  els.topbar.hidden = false;
  els.viewport.classList.remove('viewport--centered');
  els.topbarAvatar.innerHTML = renderSpeciesSvg(s.species);
  els.topbarName.textContent = `我 · ${s.species.name}`;
  els.topbarAge.textContent = s.lifespanLabel;
  els.topbarHome.textContent = s.home.shortName;
  syncRunPill();
  renderMeters(s.stats, snap.meterLabels, {});

  if (s.isEarly) sfx.endEarly();
  else sfx.endGood();

  const memoriesHtml = s.memories
    .map((m) => {
      const cls = m.isHealth
        ? 'memory-item memory-item--health'
        : m.isHighlight
        ? 'memory-item memory-item--highlight'
        : 'memory-item';
      return `<div class="${cls}"><span class="memory-item__age">${esc(m.age)}</span><span class="memory-item__text">${esc(m.text)}</span></div>`;
    })
    .join('');

  let extraCard = '';
  if (s.conservation) {
    extraCard = `
      <div class="conservation-card fade-up">
        <div class="conservation-card__head">
          <span class="conservation-card__badge">${esc(s.conservation.badge)}</span>
          <h3 class="conservation-card__title">${esc(s.conservation.title)}</h3>
        </div>
        <ul class="conservation-card__list">
          ${s.conservation.facts.map((f) => `<li>${esc(f)}</li>`).join('')}
        </ul>
        <p class="conservation-card__appeal">${esc(s.conservation.appeal)}</p>
      </div>
    `;
  } else if (s.tips) {
    extraCard = `
      <div class="summary-tips fade-up">
        <div class="summary-tips__title">${esc(s.tips.title)}</div>
        <ul class="summary-tips__list">
          ${s.tips.items.map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  const heroTierClass = s.isEarly
    ? 'summary-hero--early'
    : s.endingTier === 'legend'
    ? 'summary-hero--legend'
    : s.endingTier === 'bittersweet'
    ? 'summary-hero--bittersweet'
    : s.endingTier === 'ne'
    ? 'summary-hero--ne'
    : '';
  const tierPillClass = s.isEarly
    ? 'soft-pill--rose'
    : s.endingTier === 'legend'
    ? 'soft-pill--amber'
    : s.endingTier === 'bittersweet'
    ? 'soft-pill'
    : 'soft-pill--accent';

  els.viewport.innerHTML = `
    <div class="summary-hero ${heroTierClass} fade-up">
      <div class="summary-avatar">${renderSpeciesSvg(s.species)}</div>
      <span class="soft-pill ${tierPillClass}">${esc(s.title)}</span>
      <div class="summary-lifespan">${esc(s.lifespanLabel)}</div>
      <span class="soft-pill ${s.species.realm === 'wildlife' ? 'soft-pill--pine' : 'soft-pill--sage'}">
        ${s.species.realm === 'wildlife' ? `${esc(s.species.speciesLabel)} · ${esc(s.home.shortName)}` : `超过了 ${s.percentile}% 的同类生灵`}
      </span>
      <p class="summary-body">${esc(s.body)}</p>
    </div>

    <div class="summary-section fade-up">
      <h3 class="summary-section__title">
        <span>这一世的名场面</span>
        <span class="soft-pill" style="padding:2px 8px;font-size:10.5px;">第 ${Math.max(1, runCount)} 世</span>
      </h3>
      <div class="history-feed">${memoriesHtml}</div>
    </div>

    ${extraCard}

    <div class="summary-actions fade-up">
      <button type="button" class="btn-primary" data-action="open-poster">生成温馨分享图片</button>
      <div class="btn-pair--even">
        <button type="button" class="btn-secondary" data-action="copy-share">复制文字战绩</button>
        <button type="button" class="btn-secondary" data-action="roll-birth">再抽一世</button>
      </div>
    </div>
    <p class="disclaimer-note">虚构互动剧情 · 野生动物保护数据参考公开林草与科普资料</p>
  `;

  els.viewport.scrollTop = 0;
}

// -------- Clipboard Fallback --------
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast('已复制战绩，快去评论区晒这一世！');
      return;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('已复制战绩，快去评论区晒这一世！');
  } catch {
    showToast('当前环境不支持自动复制，可直接截图分享哦');
  }
}

// -------- Event Delegation --------
document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'toggle-mute') {
    muted = !muted;
    syncMuteButtons();
    if (!muted) sfx.tap();
    return;
  }

  if (action === 'roll-birth') {
    sfx.tap();
    closePosterModal();
    lastPoster = null;
    renderBirthScreen(true);
    return;
  }

  if (action === 'start-life') {
    if (rouletteTimer) {
      stopRoulette();
    }
    sfx.tap();
    closePosterModal();
    lastPoster = null;
    runCount += 1;
    saveRunCount(runCount);
    syncRunPill();
    game = createGame(currentBirth);
    renderLifeView(game.getSnapshot());
    return;
  }

  if (action === 'choose') {
    const idx = Number(btn.dataset.index);
    sfx.tap();
    const snap = game.choose(idx);
    renderLifeView(snap);
    return;
  }

  if (action === 'advance') {
    sfx.tap();
    const snap = game.advance();
    if (snap.summary) renderSummaryView(snap);
    else renderLifeView(snap);
    return;
  }

  if (action === 'copy-share') {
    sfx.tap();
    const snap = game?.getSnapshot();
    if (snap?.summary?.shareText) {
      copyText(snap.summary.shareText);
    }
    return;
  }

  if (action === 'open-poster') {
    if (posterBusy) return;
    sfx.tap();
    const snap = game?.getSnapshot();
    if (!snap?.summary) return;
    if (lastPoster?.dataUrl) {
      openPosterModal(lastPoster.dataUrl);
      return;
    }
    posterBusy = true;
    const prevText = btn.textContent;
    btn.textContent = '正在绘制分享卡…';
    btn.disabled = true;
    generateSharePoster(snap.summary, snap.meterLabels, Math.max(1, runCount))
      .then((poster) => {
        lastPoster = poster;
        openPosterModal(poster.dataUrl);
      })
      .catch(() => {
        showToast('生成图片失败，可直接截图或复制文字版哦');
      })
      .finally(() => {
        posterBusy = false;
        btn.textContent = prevText;
        btn.disabled = false;
      });
    return;
  }

  if (action === 'close-poster') {
    sfx.tap();
    closePosterModal();
    return;
  }

  if (action === 'save-poster') {
    sfx.tap();
    if (!lastPoster?.dataUrl) return;
    (async () => {
      try {
        if (lastPoster.blob && typeof File === 'function' && navigator.share) {
          const file = new File([lastPoster.blob], lastPoster.filename, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: '万物平行人生' });
            return;
          }
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      try {
        const a = document.createElement('a');
        a.href = lastPoster.dataUrl;
        a.download = lastPoster.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('已开始保存图片，也可以直接长按图片转发');
      } catch {
        showToast('请长按上方图片保存或转发给朋友');
      }
    })();
  }
});

els.posterModal.addEventListener('click', (event) => {
  if (event.target === els.posterModal) {
    closePosterModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !els.posterModal.hidden) {
    closePosterModal();
  }
});

els.btnMute.addEventListener('click', () => {
  muted = !muted;
  syncMuteButtons();
  if (!muted) sfx.tap();
});

// Boot
syncMuteButtons();
syncRunPill();
renderLanding();
