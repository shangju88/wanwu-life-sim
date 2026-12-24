// Zero-dependency bundler that compiles src/ into a standalone single-file dist/index.html.
// Ready for direct local file:// preview and Douyin Mini-Site (抖音小站) upload.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const template = fs.readFileSync(path.join(root, 'src/template.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');

const jsOrder = [
  'src/data/species.js',
  'src/data/events.js',
  'src/engine.js',
  'src/poster.js',
  'src/app.js',
];

function stripModuleSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
    .replace(/^\s*export\s+(?=(const|let|var|function|class|async\s+function)\b)/gm, '');
}

const bundledJs = [
  '(function(){',
  '"use strict";',
  ...jsOrder.map((rel) => {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    return `\n/* --- ${rel} --- */\n` + stripModuleSyntax(content);
  }),
  '})();',
].join('\n');

const output = template
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('/*__INLINE_JS__*/', () => bundledJs);

const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outFile = path.join(distDir, 'index.html');
fs.writeFileSync(outFile, output, 'utf8');

const bytes = Buffer.byteLength(output, 'utf8');
console.log(`Built ${path.relative(root, outFile)} (${(bytes / 1024).toFixed(1)} KB)`);

// Copy social link-preview cover images alongside dist/index.html when present.
for (const asset of ['og-cover.png', 'og-square.png']) {
  const srcAsset = path.join(root, 'src', 'assets', asset);
  if (fs.existsSync(srcAsset)) {
    const destAsset = path.join(distDir, asset);
    fs.copyFileSync(srcAsset, destAsset);
    const assetBytes = fs.statSync(destAsset).size;
    console.log(`Copied ${path.relative(root, destAsset)} (${(assetBytes / 1024).toFixed(1)} KB)`);
  }
}
