// Renders the README figures in plates.html to WebP: light/dark × wide (850px) / small (390px), at 2x.
// Usage: node assets/figures/render.cjs   (needs playwright and python3 with Pillow)
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');

const dir = __dirname;
const page = pathToFileURL(path.join(dir, 'plates.html')).href;
const ids = ['hero', 'stats', 'two-rules', 'reverse'];
const sizes = { '': 850, '-small': 390 };
const themes = { '': 'light', '-dark': 'dark' };

(async () => {
const browser = await chromium.launch();
const tmp = fs.mkdtempSync(path.join(dir, '.render-'));
for (const [sizeSuffix, width] of Object.entries(sizes)) {
  for (const [themeSuffix, theme] of Object.entries(themes)) {
    const tab = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    await tab.goto(`${page}?theme=${theme}`, { waitUntil: 'networkidle' });
    await tab.evaluate(() => document.fonts.ready);
    await tab.addStyleTag({ content: 'main{padding:0!important;gap:0!important} body{background:transparent!important}' });
    for (const id of ids) {
      const png = path.join(tmp, `${id}${sizeSuffix}${themeSuffix}.png`);
      await tab.locator(`#${id}`).screenshot({ path: png });
      const out = path.join(dir, `${id}${sizeSuffix}${themeSuffix}.webp`);
      execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],"WEBP",quality=90,method=6)', png, out]);
    }
    await tab.close();
  }
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`rendered ${ids.length * 4} figures`);
})();
