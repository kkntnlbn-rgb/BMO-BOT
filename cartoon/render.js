// Usage: node render.js frames <outDir>        -> all frames as JPGs
//        node render.js preview <outDir> t1 t2  -> stills at given seconds
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

(async () => {
  const [mode, outDir, ...times] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const bundle = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'scene.js')], bundle: true, format: 'iife', write: false, minify: true });
  const js = bundle.outputFiles[0].text;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  page.on('console', (m) => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  page.on('pageerror', (e) => console.error('PAGEERR:', e.message));
  await page.setContent('<html><body style="margin:0;background:#000"></body></html>');
  await page.addScriptTag({ content: js });
  await page.waitForFunction(() => window.SCENE_READY === true);

  const grab = async (t) => {
    const data = await page.evaluate((tt) => { window.renderFrame(tt); return document.querySelector('canvas').toDataURL('image/jpeg', 0.92); }, t);
    return Buffer.from(data.split(',')[1], 'base64');
  };

  if (mode === 'preview') {
    for (const t of times) fs.writeFileSync(path.join(outDir, `t_${t}.jpg`), await grab(parseFloat(t)));
  } else {
    const FPS = 30, DUR = 24, N = FPS * DUR;
    const t0 = Date.now();
    for (let i = 0; i < N; i++) {
      fs.writeFileSync(path.join(outDir, `f_${String(i).padStart(4, '0')}.jpg`), await grab(i / FPS));
      if (i % 60 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  await browser.close();
})();
