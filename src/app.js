// Touch-friendly mobile-first UI for 万物平行人生.

import { SPECIES, renderSpeciesSvg } from './data/species.js';
import { createGame, getSpeciesProbability, rollBirth } from './engine.js';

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
      <div class="choices fade-up">
        ${snap.resolvedChoices
          .map(
            (c, idx) => `
          <button type="button" class="choice-btn" data-action="choose" data-index="${idx}">
            <span class="choice-btn__dot">${CHOICE_KEYS[idx] || idx + 1}</span>
            <span class="choice-btn__content">
              ${c.isExclusive && c.badge ? `<span class="choice-exclusive-tag">${esc(c.badge)}</span>` : ''}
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
        <span class="event-age">${esc(snap.age)} · 第 ${snap.turnIndex + 1}/${snap.totalTurns} 幕</span>
        <span class="${tagCls}">${esc(tagText)}</span>
      </div>
      <h2 class="event-title">${esc(ev.title)}</h2>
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

  els.viewport.innerHTML = `
    <div class="summary-hero ${s.isEarly ? 'summary-hero--early' : ''} fade-up">
      <div class="summary-avatar">${renderSpeciesSvg(s.species)}</div>
      <span class="soft-pill ${s.isEarly ? 'soft-pill--rose' : 'soft-pill--accent'}">${esc(s.title)}</span>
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
      <button type="button" class="btn-primary" data-action="copy-share">复制战绩发评论区</button>
      <button type="button" class="btn-secondary" data-action="roll-birth">再抽一世平行人生</button>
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
    renderBirthScreen(true);
    return;
  }

  if (action === 'start-life') {
    if (rouletteTimer) {
      stopRoulette();
    }
    sfx.tap();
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
