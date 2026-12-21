// node render.js preview <outDir> t1 t2 ... | node render.js frames <outDir> [duration]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [mode, outDir, ...rest] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', (e) => console.error('PAGEERR:', e.message));
  await page.setContent('<html><body style="margin:0"></body></html>');
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8') });
  await page.waitForFunction(() => window.SCENE_READY === true);
  const grab = async (t) => Buffer.from((await page.evaluate((tt) => { window.renderFrame(tt); return document.querySelector('canvas').toDataURL('image/jpeg', 0.93); }, t)).split(',')[1], 'base64');
  if (mode === 'preview') { for (const t of rest) fs.writeFileSync(path.join(outDir, `t_${t}.jpg`), await grab(parseFloat(t))); }
  else { const N = 30 * parseFloat(rest[0] || 30), t0 = Date.now();
    for (let i = 0; i < N; i++) { fs.writeFileSync(path.join(outDir, `f_${String(i).padStart(4, '0')}.jpg`), await grab(i / 30)); if (i % 150 === 0) console.log(i, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  await browser.close();
})();
