// Client-side Canvas generator for warm stylized share poster PNGs.

import { renderSpeciesSvg } from './data/species.js';

const POSTER_FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif';
const POSTER_NUM_FONT = '"SF Pro Rounded", "DIN Alternate", "PingFang SC", ui-rounded, sans-serif';

const POSTER_THEMES = {
  pet: {
    bg: '#FAF6EE',
    bgSoft: '#F2ECE0',
    glowA: 'rgba(252, 236, 228, 0.85)',
    glowB: 'rgba(253, 242, 221, 0.55)',
    card: '#FFFFFF',
    border: '#E4DBC9',
    borderStrong: '#CFC2A8',
    ink: '#241F1A',
    ink2: '#51483F',
    muted: '#766A5C',
    accent: '#E06D3B',
    accentSoft: '#FCECE4',
    accentInk: '#8F3714',
    bond: '#B9576E',
  },
  exotic: {
    bg: '#F6F8F6',
    bgSoft: '#E8EFEC',
    glowA: 'rgba(224, 241, 239, 0.85)',
    glowB: 'rgba(250, 246, 238, 0.6)',
    card: '#FFFFFF',
    border: '#D0DDD8',
    borderStrong: '#B4C8C1',
    ink: '#1E2725',
    ink2: '#43524E',
    muted: '#62736E',
    accent: '#2D827A',
    accentSoft: '#E0F1EF',
    accentInk: '#17524C',
    bond: '#B86C43',
  },
  wildlife: {
    bg: '#F1F5F4',
    bgSoft: '#E2EAE8',
    glowA: 'rgba(221, 239, 234, 0.85)',
    glowB: 'rgba(229, 238, 242, 0.7)',
    card: '#FFFFFF',
    border: '#CAD6D3',
    borderStrong: '#AABDB8',
    ink: '#192624',
    ink2: '#3D4F4C',
    muted: '#5E726E',
    accent: '#216E59',
    accentSoft: '#DDEFEA',
    accentInk: '#124537',
    bond: '#3F7696',
  },
};

function posterRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function posterWrapText(ctx, text, maxWidth, maxLines = 4) {
  const raw = String(text ?? '').trim();
  if (!raw) return [];
  const chars = Array.from(raw);
  const lines = [];
  let line = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const candidate = line + ch;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) {
        const lastIdx = maxLines - 1;
        let last = lines[lastIdx];
        while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1);
        }
        lines[lastIdx] = `${last}…`;
        return lines;
      }
    } else {
      line = candidate;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  return lines;
}

function posterDrawPill(ctx, text, x, y, opts = {}) {
  const {
    font = `800 18px ${POSTER_FONT}`,
    padX = 16,
    height = 36,
    bg = '#F2ECE0',
    border = '#E4DBC9',
    color = '#51483F',
    align = 'left',
  } = opts;
  ctx.save();
  ctx.font = font;
  const textW = ctx.measureText(text).width;
  const w = Math.ceil(textW + padX * 2);
  let left = x;
  if (align === 'center') left = x - w / 2;
  else if (align === 'right') left = x - w;

  posterRoundedRect(ctx, left, y, w, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + w / 2, y + height / 2 + 1);
  ctx.restore();
  return w;
}

function posterGetTierStyle(summary, theme) {
  if (summary.isEarly) {
    return {
      cardBg: '#FFF7F7',
      cardBorder: '#E4B4B4',
      pillBg: '#FBE8E8',
      pillBorder: '#EABEBE',
      pillColor: '#8C2626',
    };
  }
  if (summary.endingTier === 'legend') {
    return {
      cardBg: '#FFFAF0',
      cardBorder: '#E6C263',
      pillBg: '#FDF2DD',
      pillBorder: '#EED4A1',
      pillColor: '#845107',
    };
  }
  if (summary.endingTier === 'bittersweet') {
    return {
      cardBg: '#F6F5FA',
      cardBorder: '#C8C4D8',
      pillBg: '#ECEAF3',
      pillBorder: '#CFCBDD',
      pillColor: '#484361',
    };
  }
  if (summary.endingTier === 'ne') {
    return {
      cardBg: '#F8F5EF',
      cardBorder: theme.borderStrong,
      pillBg: theme.bgSoft,
      pillBorder: theme.border,
      pillColor: theme.ink2,
    };
  }
  return {
    cardBg: theme.card,
    cardBorder: theme.border,
    pillBg: theme.accentSoft,
    pillBorder: theme.border,
    pillColor: theme.accentInk,
  };
}

function posterLoadPortrait(species) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (img) => {
      if (settled) return;
      settled = true;
      resolve(img);
    };
    const timer = setTimeout(() => done(null), 1500);
    try {
      const rawSvg = renderSpeciesSvg(species);
      const sizedSvg = rawSvg.replace('<svg ', '<svg width="200" height="200" ');
      const img = new Image();
      img.onload = () => {
        clearTimeout(timer);
        done(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        done(null);
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sizedSvg)}`;
    } catch {
      clearTimeout(timer);
      done(null);
    }
  });
}

function posterDataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png';
  const binary = atob(parts[1] || '');
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function generateSharePoster(summary, meterLabels, runNumber = 1) {
  const W = 750;
  const PAD = 36;
  const CW = W - PAD * 2;
  const theme = POSTER_THEMES[summary.species.realm] || POSTER_THEMES.pet;
  const tier = posterGetTierStyle(summary, theme);
  const portraitImg = await posterLoadPortrait(summary.species);

  // Offscreen measure context for accurate dynamic height calculation
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  // Measure body text
  mctx.font = `500 21px ${POSTER_FONT}`;
  const bodyLines = posterWrapText(mctx, summary.body, CW - 76, 4);

  // Measure memories (up to 5)
  const memItems = (summary.memories || []).slice(0, 5);
  mctx.font = `500 19px ${POSTER_FONT}`;
  const memMeasured = memItems.map((m) => {
    const lines = posterWrapText(mctx, m.text, CW - 196, 2);
    const rowH = Math.max(52, 24 + lines.length * 26);
    return { ...m, lines, rowH };
  });

  // Measure bottom takeaway card
  let takeawayLines = [];
  let appealLines = [];
  let tipLines = [];
  let takeawayH = 0;

  if (summary.conservation) {
    mctx.font = `500 18.5px ${POSTER_FONT}`;
    takeawayLines = posterWrapText(mctx, summary.conservation.facts?.[0] || '', CW - 64, 3);
    mctx.font = `600 18px ${POSTER_FONT}`;
    appealLines = posterWrapText(mctx, summary.conservation.appeal || '', CW - 64, 2);
    takeawayH = 104 + takeawayLines.length * 28 + 20 + appealLines.length * 26 + 26;
  } else if (summary.tips?.items?.length) {
    mctx.font = `500 18px ${POSTER_FONT}`;
    tipLines = summary.tips.items.slice(0, 2).map((t) => posterWrapText(mctx, `• ${t}`, CW - 64, 2));
    const linesTotal = tipLines.reduce((acc, arr) => acc + arr.length, 0);
    takeawayH = 66 + linesTotal * 27 + (tipLines.length - 1) * 10 + 26;
  }

  // Exact section heights
  const headerY = 34;
  const headerH = 42;
  const heroY = headerY + headerH + 22;
  const heroH = 468 + bodyLines.length * 32 + 96; // includes stat bars
  const memCardY = heroY + heroH + 22;
  const memInnerH = memMeasured.reduce((sum, m, i) => sum + m.rowH + (i > 0 ? 10 : 0), 0);
  const memCardH = memMeasured.length ? 76 + memInnerH + 26 : 0;
  const takeawayY = memCardY + (memCardH ? memCardH + 22 : 0);
  const footerY = takeawayY + (takeawayH ? takeawayH + 28 : 8);
  const totalH = footerY + 86;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');

  // Background + subtle warm radial washes
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, totalH);

  const g1 = ctx.createRadialGradient(80, 60, 10, 80, 60, 360);
  g1.addColorStop(0, theme.glowA);
  g1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, 420);

  const g2 = ctx.createRadialGradient(W - 60, totalH - 80, 10, W - 60, totalH - 80, 380);
  g2.addColorStop(0, theme.glowB);
  g2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, totalH - 460, W, 460);

  // Subtle outer card border
  posterRoundedRect(ctx, 14, 14, W - 28, totalH - 28, 30);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ---- 1. Header Bar ----
  posterDrawPill(ctx, '万物平行人生 · 平行档案', PAD, headerY + 2, {
    font: `800 18px ${POSTER_FONT}`,
    padX: 16,
    height: 38,
    bg: theme.card,
    border: theme.border,
    color: theme.ink2,
  });
  const probW = posterDrawPill(ctx, `概率 ${summary.probabilityPct}%`, W - PAD, headerY + 2, {
    font: `800 17px ${POSTER_FONT}`,
    padX: 14,
    height: 38,
    bg: theme.accentSoft,
    border: theme.border,
    color: theme.accentInk,
    align: 'right',
  });
  posterDrawPill(ctx, `第 ${Math.max(1, runNumber)} 世`, W - PAD - probW - 10, headerY + 2, {
    font: `800 17px ${POSTER_FONT}`,
    padX: 14,
    height: 38,
    bg: theme.card,
    border: theme.border,
    color: theme.ink2,
    align: 'right',
  });

  // ---- 2. Hero Card ----
  ctx.save();
  ctx.shadowColor = 'rgba(36, 31, 26, 0.06)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  posterRoundedRect(ctx, PAD, heroY, CW, heroH, 28);
  ctx.fillStyle = tier.cardBg;
  ctx.fill();
  ctx.restore();

  posterRoundedRect(ctx, PAD, heroY, CW, heroH, 28);
  ctx.strokeStyle = tier.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Portrait squircle
  const boxSize = 140;
  const boxX = W / 2 - boxSize / 2;
  const boxY = heroY + 34;
  posterRoundedRect(ctx, boxX, boxY, boxSize, boxSize, 32);
  ctx.fillStyle = theme.bgSoft;
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (portraitImg) {
    try {
      ctx.drawImage(portraitImg, boxX + 12, boxY + 12, boxSize - 24, boxSize - 24);
    } catch {
      ctx.fillStyle = theme.accentInk;
      ctx.font = `900 44px ${POSTER_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(summary.species.name.slice(0, 1), W / 2, boxY + boxSize / 2 + 2);
    }
  } else {
    ctx.fillStyle = theme.accentInk;
    ctx.font = `900 44px ${POSTER_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(summary.species.name.slice(0, 1), W / 2, boxY + boxSize / 2 + 2);
  }

  // Species name & habitat
  let cy = boxY + boxSize + 36;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.ink;
  ctx.font = `900 30px ${POSTER_FONT}`;
  ctx.fillText(`我 · ${summary.species.name}`, W / 2, cy);

  cy += 34;
  ctx.fillStyle = theme.muted;
  ctx.font = `600 19px ${POSTER_FONT}`;
  ctx.fillText(summary.home.name, W / 2, cy);

  // Ending tier pill
  cy += 28;
  posterDrawPill(ctx, summary.title, W / 2, cy, {
    font: `800 21px ${POSTER_FONT}`,
    padX: 20,
    height: 42,
    bg: tier.pillBg,
    border: tier.pillBorder,
    color: tier.pillColor,
    align: 'center',
  });

  // Big lifespan number
  cy += 84;
  ctx.fillStyle = theme.ink;
  ctx.font = `900 54px ${POSTER_NUM_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(summary.lifespanLabel, W / 2, cy);

  // Percentile / habitat pill
  cy += 42;
  const subPillText =
    summary.species.realm === 'wildlife'
      ? `${summary.species.speciesLabel} · ${summary.home.shortName}`
      : `超过了 ${summary.percentile}% 的同类生灵`;
  posterDrawPill(ctx, subPillText, W / 2, cy, {
    font: `800 18.5px ${POSTER_FONT}`,
    padX: 18,
    height: 36,
    bg: summary.species.realm === 'wildlife' ? '#D8ECE6' : '#E3F2EC',
    border: summary.species.realm === 'wildlife' ? '#9EC8BB' : '#B8DDD1',
    color: summary.species.realm === 'wildlife' ? '#12493B' : '#1B5946',
    align: 'center',
  });

  // Wrapped summary body
  cy += 64;
  ctx.font = `500 21px ${POSTER_FONT}`;
  ctx.fillStyle = theme.ink2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of bodyLines) {
    ctx.fillText(line, W / 2, cy);
    cy += 32;
  }

  // Divider above stat bars
  const statsDivY = heroY + heroH - 96;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD + 34, statsDivY);
  ctx.lineTo(W - PAD - 34, statsDivY);
  ctx.stroke();

  // 3 Stat Bars
  const barAreaX = PAD + 34;
  const barAreaW = CW - 68;
  const barGap = 24;
  const singleBarW = (barAreaW - barGap * 2) / 3;
  const labels = meterLabels || { health: '健康', happy: '开心', bond: '羁绊' };
  const barDefs = [
    { key: 'health', label: labels.health, color: (summary.stats.health ?? 0) <= 35 ? '#C84B4B' : '#2F856B' },
    { key: 'happy', label: labels.happy, color: '#D48A1F' },
    { key: 'bond', label: labels.bond, color: theme.bond },
  ];

  barDefs.forEach((def, idx) => {
    const bx = barAreaX + idx * (singleBarW + barGap);
    const by = statsDivY + 24;
    const val = Math.max(0, Math.min(100, Math.round(summary.stats?.[def.key] ?? 0)));

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 18px ${POSTER_FONT}`;
    ctx.fillStyle = theme.muted;
    ctx.fillText(def.label, bx, by + 10);

    ctx.textAlign = 'right';
    ctx.font = `800 20px ${POSTER_NUM_FONT}`;
    ctx.fillStyle = theme.ink;
    ctx.fillText(String(val), bx + singleBarW, by + 10);

    posterRoundedRect(ctx, bx, by + 28, singleBarW, 11, 6);
    ctx.fillStyle = theme.bgSoft;
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (val > 0) {
      posterRoundedRect(ctx, bx, by + 28, Math.max(11, (singleBarW * val) / 100), 11, 6);
      ctx.fillStyle = def.color;
      ctx.fill();
    }
  });

  // ---- 3. Memories Card ----
  if (memMeasured.length) {
    posterRoundedRect(ctx, PAD, memCardY, CW, memCardH, 26);
    ctx.fillStyle = theme.card;
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 23px ${POSTER_FONT}`;
    ctx.fillStyle = theme.ink;
    ctx.fillText('这一世的名场面', PAD + 26, memCardY + 40);

    posterDrawPill(ctx, summary.home.shortName, W - PAD - 26, memCardY + 22, {
      font: `700 16px ${POSTER_FONT}`,
      padX: 12,
      height: 32,
      bg: theme.bgSoft,
      border: theme.border,
      color: theme.ink2,
      align: 'right',
    });

    let my = memCardY + 72;
    for (const m of memMeasured) {
      const rowBg = m.isHealth ? '#FBE8E8' : m.isHighlight ? '#FFF9EB' : '#FAF8F4';
      const rowBorder = m.isHealth ? '#EBC2C2' : m.isHighlight ? '#E7C268' : theme.border;
      const ageColor = m.isHealth ? '#8C2626' : m.isHighlight ? '#7D5204' : theme.muted;

      posterRoundedRect(ctx, PAD + 24, my, CW - 48, m.rowH, 14);
      ctx.fillStyle = rowBg;
      ctx.fill();
      ctx.strokeStyle = rowBorder;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `800 17.5px ${POSTER_NUM_FONT}`;
      ctx.fillStyle = ageColor;
      ctx.fillText(m.age, PAD + 42, my + m.rowH / 2 + 1);

      ctx.font = `500 19px ${POSTER_FONT}`;
      ctx.fillStyle = theme.ink2;
      const lineStartY = my + m.rowH / 2 - ((m.lines.length - 1) * 26) / 2 + 1;
      m.lines.forEach((line, li) => {
        ctx.fillText(line, PAD + 148, lineStartY + li * 26);
      });

      my += m.rowH + 10;
    }
  }

  // ---- 4. Warm Footer Takeaway Card ----
  if (summary.conservation && takeawayH > 0) {
    posterRoundedRect(ctx, PAD, takeawayY, CW, takeawayH, 24);
    ctx.fillStyle = '#14362E';
    ctx.fill();

    posterDrawPill(ctx, summary.conservation.badge, PAD + 28, takeawayY + 24, {
      font: `800 16px ${POSTER_FONT}`,
      padX: 14,
      height: 32,
      bg: 'rgba(133, 214, 185, 0.2)',
      border: 'rgba(133, 214, 185, 0.42)',
      color: '#9DE4CB',
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 22px ${POSTER_FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(summary.conservation.title, PAD + 28, takeawayY + 80);

    let ty = takeawayY + 114;
    ctx.font = `500 18.5px ${POSTER_FONT}`;
    ctx.fillStyle = '#D9EBE4';
    for (const line of takeawayLines) {
      ctx.fillText(line, PAD + 28, ty);
      ty += 28;
    }

    // Dashed divider
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 224, 208, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(PAD + 28, ty - 2);
    ctx.lineTo(W - PAD - 28, ty - 2);
    ctx.stroke();
    ctx.restore();

    ty += 22;
    ctx.font = `600 18px ${POSTER_FONT}`;
    ctx.fillStyle = '#BCE6D7';
    for (const line of appealLines) {
      ctx.fillText(line, PAD + 28, ty);
      ty += 26;
    }
  } else if (tipLines.length && takeawayH > 0) {
    posterRoundedRect(ctx, PAD, takeawayY, CW, takeawayH, 24);
    ctx.fillStyle = '#24211E';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 20px ${POSTER_FONT}`;
    ctx.fillStyle = '#F6C096';
    ctx.fillText(summary.tips.title, PAD + 28, takeawayY + 34);

    let ty = takeawayY + 72;
    ctx.font = `500 18px ${POSTER_FONT}`;
    ctx.fillStyle = '#E9E2D8';
    tipLines.forEach((lines, idx) => {
      lines.forEach((line) => {
        ctx.fillText(line, PAD + 28, ty);
        ty += 27;
      });
      if (idx < tipLines.length - 1) ty += 10;
    });
  }

  // ---- 5. Subtle Signature Footer ----
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 23px ${POSTER_FONT}`;
  ctx.fillStyle = theme.ink;
  ctx.fillText('万物平行人生', W / 2, footerY + 18);

  ctx.font = `600 17px ${POSTER_FONT}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText('22 种生灵第一视角模拟 · 来抽你的平行人生', W / 2, footerY + 50);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => {
    try {
      if (canvas.toBlob) {
        canvas.toBlob((b) => resolve(b || posterDataUrlToBlob(dataUrl)), 'image/png');
      } else {
        resolve(posterDataUrlToBlob(dataUrl));
      }
    } catch {
      resolve(posterDataUrlToBlob(dataUrl));
    }
  });

  const safeName = String(summary.species.name || '平行人生').replace(/[\\/:*?"<>|·\s]+/g, '-');
  return {
    dataUrl,
    blob,
    filename: `万物平行人生-${safeName}.png`,
  };
}
