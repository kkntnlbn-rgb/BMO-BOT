// Renders Arabic caption overlays (transparent PNG, 1080x1920) with proper Arabic shaping via Chromium
const { chromium } = require('playwright');
const caps = process.argv.slice(3); const out = process.argv[2];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < caps.length; i++) {
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@900&display=block" rel="stylesheet"></head>
    <body style="margin:0;background:transparent;width:1080px;height:1920px;display:flex;align-items:flex-end;justify-content:center">
    <div dir="rtl" style="font-family:Cairo,sans-serif;font-weight:900;font-size:84px;line-height:1.35;color:#fff;text-align:center;
      margin-bottom:250px;padding:18px 46px;border-radius:40px;background:rgba(20,20,60,.55);
      -webkit-text-stroke:3px #1b1b4a;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.35);max-width:900px">${caps[i]}</div></body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/cap_${i}.png`, omitBackground: true });
  }
  await b.close();
})();
