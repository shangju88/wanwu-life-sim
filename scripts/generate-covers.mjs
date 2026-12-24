// Generates branded Open Graph (1200x630) and square WeChat/QQ (600x600) cover PNGs
// using the app's exact warm cream palette and inline SVG species portraits.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SPECIES, renderSpeciesSvg } from '../src/data/species.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const assetsDir = path.join(root, 'src', 'assets');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(assetsDir, { recursive: true });

function byId(id) {
  const s = SPECIES.find((item) => item.id === id);
  if (!s) throw new Error(`Species not found: ${id}`);
  return s;
}

const orangeCat = byId('orange_cat');
const snowLeopard = byId('snow_leopard');
const corgi = byId('corgi');
const giantPanda = byId('giant_panda');

const coverHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    background: #F2ECE0;
    color: #241F1A;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 26px;
    background:
      radial-gradient(circle at 12% 10%, rgba(252, 236, 228, 0.95) 0%, rgba(252, 236, 228, 0) 48%),
      radial-gradient(circle at 88% 92%, rgba(221, 239, 234, 0.95) 0%, rgba(221, 239, 234, 0) 52%),
      #F2ECE0;
  }
  .frame {
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 15% 18%, rgba(252, 236, 228, 0.65) 0%, rgba(252, 236, 228, 0) 45%),
      radial-gradient(circle at 86% 84%, rgba(221, 239, 234, 0.72) 0%, rgba(221, 239, 234, 0) 46%),
      #FAF6EE;
    border: 2px solid #E4DBC9;
    border-radius: 30px;
    padding: 50px 58px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 44px;
    box-shadow: 0 18px 46px rgba(36, 31, 26, 0.08);
  }
  .left {
    flex: 1 1 58%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
  }
  .top-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 18px;
    border-radius: 999px;
    background: #FFFFFF;
    border: 1.5px solid #E4DBC9;
    font-size: 19px;
    font-weight: 800;
    color: #51483F;
    margin-bottom: 24px;
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #E06D3B;
  }
  h1 {
    margin: 0 0 20px;
    font-size: 78px;
    line-height: 1.08;
    font-weight: 900;
    letter-spacing: -0.035em;
    color: #241F1A;
  }
  .sub {
    margin: 0 0 34px;
    font-size: 26px;
    line-height: 1.5;
    font-weight: 500;
    color: #51483F;
    max-width: 560px;
  }
  .realm-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 34px;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    padding: 9px 18px;
    border-radius: 999px;
    font-size: 19px;
    font-weight: 800;
    border: 1.5px solid transparent;
  }
  .pill--pet {
    background: #FCECE4;
    border-color: rgba(224, 109, 59, 0.32);
    color: #8F3714;
  }
  .pill--exotic {
    background: #E0F1EF;
    border-color: rgba(45, 130, 122, 0.32);
    color: #17524C;
  }
  .pill--wild {
    background: #DDEFEA;
    border-color: rgba(33, 110, 89, 0.34);
    color: #124537;
  }
  .footer {
    font-size: 19px;
    font-weight: 700;
    color: #766A5C;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .right {
    flex: 0 0 400px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }
  .portrait-card {
    background: #FFFFFF;
    border: 1.5px solid #E4DBC9;
    border-radius: 26px;
    padding: 18px 14px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-shadow: 0 12px 26px rgba(48, 42, 32, 0.08);
  }
  .portrait-card--pet { background: #FFFDF9; }
  .portrait-card--wild { background: #F6FAF8; border-color: #CAD6D3; }
  .avatar {
    width: 128px;
    height: 128px;
    border-radius: 28px;
    background: #F2ECE0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .portrait-card--wild .avatar {
    background: #E2EAE8;
  }
  .avatar svg {
    width: 108px;
    height: 108px;
    display: block;
  }
  .label {
    font-size: 17px;
    font-weight: 800;
    color: #241F1A;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="frame">
      <div class="left">
        <div class="top-pill"><span class="dot"></span>第一视角互动模拟</div>
        <h1>万物平行人生</h1>
        <p class="sub">随机投胎成 22 种生灵，<br />用它的第一视角过完这一辈子</p>
        <div class="realm-row">
          <span class="pill pill--pet">猫狗家宠</span>
          <span class="pill pill--exotic">治愈异宠</span>
          <span class="pill pill--wild">雪域野生动物</span>
        </div>
        <div class="footer">点开即玩 · 无需下载 · 约 1 分钟一世</div>
      </div>
      <div class="right">
        <div class="portrait-card portrait-card--pet">
          <div class="avatar">${renderSpeciesSvg(orangeCat)}</div>
          <div class="label">中华田园橘猫</div>
        </div>
        <div class="portrait-card portrait-card--wild">
          <div class="avatar">${renderSpeciesSvg(snowLeopard)}</div>
          <div class="label">雪豹</div>
        </div>
        <div class="portrait-card portrait-card--pet">
          <div class="avatar">${renderSpeciesSvg(corgi)}</div>
          <div class="label">威尔士柯基</div>
        </div>
        <div class="portrait-card portrait-card--wild">
          <div class="avatar">${renderSpeciesSvg(giantPanda)}</div>
          <div class="label">大熊猫</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

const squareHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 600px;
    height: 600px;
    overflow: hidden;
    font-family: "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    background: #F2ECE0;
    color: #241F1A;
  }
  .canvas {
    width: 600px;
    height: 600px;
    padding: 22px;
    background:
      radial-gradient(circle at 12% 10%, rgba(252, 236, 228, 0.95) 0%, rgba(252, 236, 228, 0) 50%),
      radial-gradient(circle at 90% 90%, rgba(221, 239, 234, 0.95) 0%, rgba(221, 239, 234, 0) 52%),
      #F2ECE0;
  }
  .frame {
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 20% 18%, rgba(252, 236, 228, 0.65) 0%, rgba(252, 236, 228, 0) 48%),
      radial-gradient(circle at 82% 86%, rgba(221, 239, 234, 0.72) 0%, rgba(221, 239, 234, 0) 48%),
      #FAF6EE;
    border: 2px solid #E4DBC9;
    border-radius: 34px;
    padding: 46px 34px 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    box-shadow: 0 14px 36px rgba(36, 31, 26, 0.08);
  }
  .bubbles {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    margin-bottom: 34px;
  }
  .bubble {
    width: 146px;
    height: 146px;
    border-radius: 34px;
    background: #FFFFFF;
    border: 2px solid #CAD6D3;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 12px 26px rgba(48, 42, 32, 0.1);
  }
  .bubble svg {
    width: 122px;
    height: 122px;
    display: block;
  }
  .bubble--sm {
    width: 118px;
    height: 118px;
    border-radius: 28px;
    border-color: #E4DBC9;
    transform: translateY(10px);
  }
  .bubble--sm svg {
    width: 98px;
    height: 98px;
  }
  h1 {
    margin: 0 0 18px;
    font-size: 58px;
    line-height: 1.1;
    font-weight: 900;
    letter-spacing: -0.03em;
    color: #241F1A;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 20px;
    border-radius: 999px;
    background: #FCECE4;
    border: 1.5px solid rgba(224, 109, 59, 0.34);
    color: #8F3714;
    font-size: 19px;
    font-weight: 800;
    margin-bottom: 20px;
  }
  .sub {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #51483F;
  }
  .footer-row {
    display: flex;
    gap: 10px;
    margin-top: 28px;
  }
  .mini-pill {
    font-size: 15px;
    font-weight: 800;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid #E4DBC9;
    background: #FFFFFF;
    color: #51483F;
  }
  .mini-pill--wild {
    background: #DDEFEA;
    border-color: rgba(33, 110, 89, 0.3);
    color: #124537;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="frame">
      <div class="bubbles">
        <div class="bubble bubble--sm">${renderSpeciesSvg(orangeCat)}</div>
        <div class="bubble">${renderSpeciesSvg(snowLeopard)}</div>
        <div class="bubble bubble--sm">${renderSpeciesSvg(corgi)}</div>
      </div>
      <h1>万物平行人生</h1>
      <div class="pill">22 种生灵 · 随机投胎互动模拟</div>
      <p class="sub">点开即玩，测测你下一世会变成谁</p>
      <div class="footer-row">
        <span class="mini-pill">猫狗家宠</span>
        <span class="mini-pill">治愈异宠</span>
        <span class="mini-pill mini-pill--wild">雪域生灵</span>
      </div>
    </div>
  </div>
</body>
</html>`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wanwu-covers-'));
try {
  const jobs = [
    { name: 'og-cover', html: coverHtml, width: 1200, height: 630, out: path.join(assetsDir, 'og-cover.png') },
    { name: 'og-square', html: squareHtml, width: 600, height: 600, out: path.join(assetsDir, 'og-square.png') },
  ];

  for (const job of jobs) {
    const htmlPath = path.join(tmpDir, `${job.name}.html`);
    fs.writeFileSync(htmlPath, job.html, 'utf8');
    execFileSync(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--window-size=${job.width},${job.height}`,
        `--screenshot=${job.out}`,
        `file://${htmlPath}`,
      ],
      { stdio: 'pipe' }
    );
    const bytes = fs.statSync(job.out).size;
    console.log(`Generated ${path.relative(root, job.out)} (${job.width}x${job.height}, ${(bytes / 1024).toFixed(1)} KB)`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
