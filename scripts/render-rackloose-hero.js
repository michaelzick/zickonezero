#!/usr/bin/env node
/**
 * Render the Rackloose case study's opening hero, the site's share card
 * (www.rackloose.com's public/rackloose-card.png, "Front and Center") laid out
 * at 16:9 and 3456x1944, and its 640, 960, 1440, and 1920px copies, into
 * public/img/projects/rackloose/.
 *
 * The card's window is shot fresh from the live studio, in its own window as
 * the standalone page opens it: Moonlight Adagio with a SERENADE added and
 * moved up right under SONATA, saved to My Presets so the toolbar shows no
 * unsaved-changes star or lit Revert, playing, and the rack scrolled so SONATA
 * sits at its top. The card shows the 880px window at 616px, so it is shot at
 * 0.7 of the card's scale and laid on whole device pixels: the card copies its
 * pixels 1:1, and nothing resamples the panels' small text. The copy column,
 * colors, and icon are the card's own (Rackloose's palette, system faces).
 *
 * Requirements (not project dependencies):
 *   - playwright + a matching chromium (`npx playwright install chromium`)
 *   - network access for www.rackloose.com
 * Sharp, which writes the WebP files, is a project dependency.
 *
 * Usage:
 *   node scripts/render-rackloose-hero.js
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const sharp = require('sharp');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'img', 'projects', 'rackloose', 'rackloose-hero.webp');
const COPY_WIDTHS = [640, 960, 1440, 1920];
const STUDIO_URL = 'https://www.rackloose.com/';
const BLOCKED_HOSTS = /googletagmanager|google-analytics|analytics\.google|mixpanel|mxpnl|cloudflareinsights/;
const HIDE_TOASTS = '[class*=_toast_] { display: none !important; }';

// The card is 1200px wide; at 16:9 it is 675px tall, and 2.88x makes it 3456x1944.
const CARD = { width: 1200, height: 675 };
const SCALE = 2.88;
// The window shows at 616 of its 880px.
const WINDOW_SCALE = (616 / 880) * SCALE;
// Where the card puts the window, in device pixels, so it lands on whole ones.
const WINDOW_LEFT = Math.round(560 * SCALE);
const WINDOW_TOP = Math.round(24 * SCALE);

const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="5" y="6" width="54" height="52" rx="3" fill="#303337" stroke="#101214" stroke-width="2"/><path d="M10 10v44M54 10v44" stroke="#777" stroke-width="3"/><rect x="14" y="12" width="36" height="17" fill="#b9503a" stroke="#111"/><rect x="14" y="31" width="36" height="20" fill="#a0ac9b" stroke="#111"/><g fill="#232626" stroke="#dfdfca"><circle cx="23" cy="21" r="5"/><circle cx="41" cy="21" r="5"/></g><path d="M23 21v-4m18 4 3-3" stroke="#fff" stroke-width="2"/><g fill="#1b2221" stroke="#555"><circle cx="22" cy="39" r="3"/><circle cx="42" cy="44" r="3"/></g><path d="M22 39c-6 20 27 20 20 5" fill="none" stroke="#f4bb50" stroke-width="3"/><path d="M7 8h50" stroke="#a9abad"/></svg>';

const wait = (page, ms) => page.waitForTimeout(ms);

async function captureWindow(browser, file) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1240 },
    deviceScaleFactor: WINDOW_SCALE,
    timezoneId: 'America/Los_Angeles',
    locale: 'en-US',
  });
  await context.route(BLOCKED_HOSTS, (route) => route.abort());
  const page = await context.newPage();
  try {
    await page.goto(STUDIO_URL, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: HIDE_TOASTS });
    const decline = page.getByRole('button', { name: 'Decline', exact: true });
    if (await decline.isVisible().catch(() => false)) await decline.click();

    await page.getByRole('button', { name: 'Presets', exact: true }).click();
    await page.getByRole('group', { name: 'Factory presets' }).getByRole('button', { name: 'Moonlight Adagio', exact: true }).click();
    await wait(page, 400);
    await page.getByRole('button', { name: 'Hide keys' }).click();
    await page.getByRole('button', { name: 'Add device' }).click();
    await page.getByRole('button', { name: /SERENADE MODELED STRING ORCHESTRA/ }).click();
    await wait(page, 600);
    const serenade = page.locator('article[data-device="serenade"]').first();
    for (let step = 0; ; step += 1) {
      const above = await serenade.evaluate((article) => article.previousElementSibling?.getAttribute('data-device'));
      if (above === 'sonata') break;
      if (step === 16) throw new Error('SERENADE never reached SONATA');
      await page.getByRole('button', { name: 'Move SERENADE up' }).click();
      await wait(page, 200);
    }
    await page.getByRole('button', { name: 'Save to My Presets' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^(Save|Replace)$/ }).click();
    await wait(page, 400);

    await page.getByRole('button', { name: 'Enable audio' }).click();
    await wait(page, 800);
    await page.getByRole('button', { name: /play all/i }).click();
    await wait(page, 600);
    // The move clicks scrolled the rack; put SONATA at its top.
    await page.locator('article[data-device="sonata"]').first().evaluate((article) => {
      const rack = article.parentElement;
      rack.scrollTop += article.getBoundingClientRect().top - rack.getBoundingClientRect().top - 2;
    });
    // Let the clip run so the meters and lights are mid-flight.
    await wait(page, 2600);
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(1, 1);
    await wait(page, 600);
    await page.locator('main > [class*=_window_]').first().screenshot({ path: file });
  } finally {
    await context.close();
  }
}

// Share card 6's markup and styles (base.css plus its own), on a 16:9 canvas. The copy column stays centered.
const html = (window, { width }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  :root { --ink: #f1f2f4; --muted: #8d9097; --amber: #f4bb50; }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${CARD.width}px; height: ${CARD.height}px; overflow: hidden; background: #26272b; }

  .card {
    position: relative;
    width: ${CARD.width}px;
    height: ${CARD.height}px;
    overflow: hidden;
    color: var(--ink);
    font-family: Arial, Helvetica, sans-serif;
    background: radial-gradient(900px 520px at 84% 30%, #3a3b41 0%, #26272b 55%, #1d1e21 100%);
  }

  .window {
    position: absolute;
    left: ${WINDOW_LEFT / SCALE}px;
    top: ${WINDOW_TOP / SCALE}px;
    width: ${width / SCALE}px;
    display: block;
    border-radius: 4px;
    box-shadow: 0 0 0 1px #0b0b0c, 0 2px 0 #ffffff10 inset, 0 34px 80px #000b, 0 10px 28px #0008;
  }

  .glow {
    position: absolute;
    left: 512px;
    top: 400px;
    width: 760px;
    height: 300px;
    background: radial-gradient(closest-side, #f4bb5022, transparent);
    filter: blur(10px);
  }

  .copy {
    position: absolute;
    left: 64px;
    top: 0;
    bottom: 0;
    width: 460px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  /* The app's wordmark (Arial 900, tight) and tracked caption. */
  .lockup { display: flex; align-items: center; gap: 16px; }
  .icon { flex: none; width: 76px; height: 76px; filter: drop-shadow(0 6px 14px #0008); }
  .wordmark { margin: 0; font: 900 74px/0.92 Arial, Helvetica, sans-serif; letter-spacing: -3.6px; color: var(--ink); }
  .caption {
    margin: 12px 0 0 94px;
    font: 700 13px/1 Arial, Helvetica, sans-serif;
    letter-spacing: 5px;
    text-transform: uppercase;
    color: var(--muted);
  }
  .headline { margin: 54px 0 0; font: 700 46px/1.08 Arial, Helvetica, sans-serif; letter-spacing: -1.4px; color: #fff; white-space: nowrap; }
  .headline em { font-style: normal; color: var(--amber); }
  .url {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-top: 40px;
    font: 700 24px/1 Arial, Helvetica, sans-serif;
    letter-spacing: .5px;
    color: var(--amber);
  }
  .url::before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--amber); box-shadow: 0 0 10px var(--amber); }
</style>
</head>
<body><div class="card">
  <div class="glow"></div>
  <img class="window" src="${pathToFileURL(window)}" alt="">
  <div class="copy">
    <div class="lockup"><img class="icon" src="data:image/svg+xml;base64,${Buffer.from(ICON).toString('base64')}" alt=""><h1 class="wordmark">Rackloose</h1></div>
    <p class="caption">Modular synthesizer</p>
    <p class="headline">Small studio.<br><em>Endless possibilities.</em></p>
    <span class="url">rackloose.com</span>
  </div>
</div></body>
</html>`;

const main = async () => {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rackloose-hero-'));
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const window = path.join(workDir, 'window.png');
    await captureWindow(browser, window);
    const card = path.join(workDir, 'hero.html');
    fs.writeFileSync(card, html(window, await sharp(window).metadata()));

    const tab = await browser.newPage({ viewport: CARD, deviceScaleFactor: SCALE });
    await tab.goto(pathToFileURL(card).href, { waitUntil: 'load' });
    await tab.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
    const capture = await tab.screenshot({ type: 'png' });
    await sharp(capture).webp({ quality: 85 }).toFile(OUT);
    console.log(`Wrote ${path.relative(ROOT, OUT)}`);
    for (const width of COPY_WIDTHS) {
      const copy = OUT.replace(/\.webp$/, `-${width}w.webp`);
      await sharp(capture).resize(width).webp({ quality: 80 }).toFile(copy);
      console.log(`Wrote ${path.relative(ROOT, copy)}`);
    }
  } finally {
    await browser.close();
    fs.rmSync(workDir, { recursive: true, force: true });
  }
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
