// usage: node cmp.js out.png ref.png '[{"pose":"crossed","expr":"confident"}]' [refW]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [out, ref, optsJson] = process.argv.slice(2);
  const opts = JSON.parse(optsJson);
  const js = fs.readFileSync('/home/user/tanukio-media/animation-studio/tanuki-flat/tanuki-flat.js', 'utf8');
  const refB64 = ref && ref !== '-' ? fs.readFileSync(ref).toString('base64') : null;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 100, height: 100 } });
  await p.setContent('<canvas id=c></canvas>');
  await p.addScriptTag({ content: js });
  const data = await p.evaluate(async ({ refB64, opts }) => {
    const n = opts.length + (refB64 ? 1 : 0), W = 1024 * n, H = 1024;
    const c = document.getElementById('c'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    let x0 = 0;
    if (refB64) { const im = new Image(); im.src = 'data:image/png;base64,' + refB64; await im.decode();
      const sc = Math.min(1024 / im.width, 1024 / im.height); ctx.drawImage(im, 0, 0, im.width * sc, im.height * sc); x0 = 1024; }
    opts.forEach((o, i) => { tanukiFlat(ctx, Object.assign({ x: x0 + i * 1024 + 565, y: 955, s: 915 / 700 * (o.k || 1) }, o)); });
    return c.toDataURL('image/png');
  }, { refB64, opts });
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
})();
