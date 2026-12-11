// SUGARWORKS live-play capture driver. Drives the real game in headless Chrome
// over CDP with real keyboard events only: Space to start/charge the plunger,
// Z and / for the flippers, N to nudge. It watches the live state snapshot
// (window.__sugar) and screenshots the moment the live run reaches each
// target state. No staged poses, no query params, no state injection.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.CHROME_BIN ?? '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = Number(process.env.CDP_PORT ?? '9223');
const GAME_URL = 'http://localhost:8080/';
const OUT = process.argv[2] ?? '/home/hatch/workspace/pinball-entry-v29/screenshots';
const MAX_MINUTES = Number(process.argv[3] ?? '12');

mkdirSync(OUT, { recursive: true });

let chrome = null;
async function ensureChrome() {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    if (res.ok) return; // a browser is already listening on this port
  } catch { /* nothing listening */ }
  chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--window-size=1152,1280',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--user-data-dir=/tmp/chrome-profile-r48',
    'about:blank',
  ], { stdio: 'ignore' });
}

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome devtools did not come up');
}

let msgId = 0;
const pending = new Map();
let ws;
const events = [];

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true });
  if (process.env.CDP_DEBUG) console.log('eval raw:', expression, JSON.stringify(r).slice(0, 300));
  if (r.error) console.log('eval error:', JSON.stringify(r.error).slice(0, 300));
  if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result?.value;
}

async function key(type, code, keyName) {
  await send('Input.dispatchKeyEvent', { type, code, key: keyName, windowsVirtualKeyCode: 0 });
}

async function tap(code, keyName, holdMs = 90) {
  await key('keyDown', code, keyName);
  await sleep(holdMs);
  await key('keyUp', code, keyName);
}

async function shot(name) {
  // JPEG at quality 85: the 1152x1280 PNGs run ~470 KiB, over the 256 KiB
  // screenshot cap; JPEG lands well under it with no visible loss.
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  const buf = Buffer.from(r.data, 'base64');
  writeFileSync(`${OUT}/${name}`, buf);
  console.log(`shot ${name}: ${buf.length} bytes`);
  return buf.length;
}

const startedAt = Date.now();
const minutes = () => ((Date.now() - startedAt) / 60000).toFixed(2);

async function main() {
  await ensureChrome();
  const wsUrl = await getWsUrl();
  ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      const entry = pending.get(d.id);
      pending.delete(d.id);
      if (d.error) entry.reject(new Error(JSON.stringify(d.error).slice(0, 300)));
      else entry.resolve(d.result ?? {});
    }
    if (d.method === 'Runtime.exceptionThrown' || d.method === 'Runtime.consoleAPICalled') {
      events.push(`${d.method}: ${JSON.stringify(d.params).slice(0, 400)}`);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1152, height: 1280, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: GAME_URL });
  await sleep(3000);

  // Start the game.
  await tap('Space', ' ');
  await sleep(400);
  let s = await evalJs('window.__sugar()');
  console.log(`t=${minutes()}m start:`, s ? JSON.stringify(s).slice(0, 200) : '(no __sugar — page failed to load)');
  if (!s) {
    const title = await evalJs('document.title').catch(() => '(eval failed)');
    console.log('title:', title);
    throw new Error('game did not expose window.__sugar');
  }
  if (s.screen !== 'play') {
    await tap('Space', ' ');
    await sleep(400);
  }

  const done = {};
  let lastMoveAt = Date.now();
  let lastPos = '';
  let lastNudgeAt = 0;
  // Slow-ball watch: tap a flipper if a ball sits slow on it for >1 s.
  const slowSince = { left: 0, right: 0 };
  const lastTap = { left: 0, right: 0 };

  async function maybeShot(name, cond, label) {
    if (done[name] || !cond) return false;
    done[name] = true;
    await shot(name);
    console.log(`t=${minutes()}m ${label}`);
    return true;
  }

  while ((Date.now() - startedAt) / 60000 < MAX_MINUTES) {
    s = await evalJs('window.__sugar()');
    if (!s) { await sleep(200); continue; }
    if (s.screen === 'over' && s.proof) {
      await shot('04-proof.jpg');
      done['04-proof.jpg'] = true;
      console.log(`t=${minutes()}m proof total=${s.proof.total} balls=${JSON.stringify(s.proof.balls)} saved=${s.proof.ballsSaved} orbit=${s.proof.orbitLoops} wizard=${s.proof.wizardCollected}`);
      if (done['01-cover.jpg'] && done['02-aim.jpg'] && done['03-multiball.jpg']) break;
      // Shots still missing: start a fresh game and keep playing for them.
      // The proof shot is overwritten by the next game's proof.
      console.log(`t=${minutes()}m game over, shots missing (${Object.keys(done).join(', ')}) — new game`);
      await tap('Space', ' ');
      await sleep(400);
      await tap('Space', ' ');
      await sleep(400);
      continue;
    }
    if (s.screen !== 'play') { await sleep(300); continue; }

    const balls = s.balls ?? [];
    // Plunger: a waiting ball gets a full GOLDEN charge.
    const laneBall = balls.find((b) => b.inLane);
    if (laneBall) {
      await key('keyDown', 'Space', ' ');
      await sleep(1000);
      await key('keyUp', 'Space', ' ');
      await sleep(300);
      continue;
    }
    // Flipper policy: (a) a ball falling onto a flipper — flip when it is
    // about to arrive (within ~0.18 s), so the snap connects instead of
    // firing after the ball has already passed; (b) slow ball sitting on
    // a flipper for >1 s — tap it to keep play moving.
    for (const b of balls) {
      if (b.riding) continue;
      if (b.vy > 0 && b.y > 1050 && b.y < 1180 && (1180 - b.y) / b.vy < 0.18) {
        if (b.x < 440) await tap('KeyZ', 'z', 110);
        else await tap('Slash', '/', 110);
        continue;
      }
      const onLeft = b.x > 100 && b.x < 430 && b.y > 1090 && b.y < 1230;
      const onRight = b.x > 450 && b.x < 780 && b.y > 1090 && b.y < 1230;
      const side = onLeft ? 'left' : onRight ? 'right' : null;
      if (side && Math.abs(b.vx) < 80 && Math.abs(b.vy) < 80) {
        if (!slowSince[side]) slowSince[side] = Date.now();
        if (Date.now() - slowSince[side] > 1000 && Date.now() - lastTap[side] > 800) {
          lastTap[side] = Date.now();
          slowSince[side] = 0;
          await tap(side === 'left' ? 'KeyZ' : 'Slash', side === 'left' ? 'z' : '/', 140);
        }
      } else if (side) {
        slowSince[side] = 0;
      }
    }
    // Stuck detection: no ball moved in 8 s -> nudge.
    const pos = balls.map((b) => `${b.x},${b.y}`).join('|');
    if (pos !== lastPos) { lastPos = pos; lastMoveAt = Date.now(); }
    if (Date.now() - lastMoveAt > 8000 && Date.now() - lastNudgeAt > 2500) {
      lastNudgeAt = Date.now();
      await tap('KeyN', 'n');
      console.log(`t=${minutes()}m nudge (stuck?) pos=${pos}`);
    }
    // Shot conditions, in story order. Every shot waits for the banner to
    // clear, so no banner ever hides the table in a shot.
    // COVER: EXACTLY 3 recipes done. The old >=3 fired only after the run
    // had already completed all six: the late gate was the lock (the first
    // lock needs a full oven ride or a third knead pass, both rare in blind
    // play), so the run blew past 3 recipes before locks>=1 ever held.
    // Locks now also come from the mystery ladder and the wizard is
    // reachable, and the driver polls every ~90 ms, so the exact-3 window
    // (tens of seconds of play before recipe 4 completes) is caught.
    const liveBall = balls.find((b) => !b.riding && !b.inLane && b.y > 240 && b.y < 1150);
    await maybeShot(
      '01-cover.jpg',
      s.recipes === 3 && s.multiplier >= 3 && s.locks >= 1 && s.score >= 150000 && liveBall && !s.banner,
      `COVER recipes=${s.recipes} mult=x${s.multiplier} locks=${s.locks}/3 score=${s.score}`,
    );
    await maybeShot(
      '02-aim.jpg',
      done['01-cover.jpg'] && s.recipes >= 4 && s.recipes <= 5 && liveBall && !s.banner,
      `AIM recipes=${s.recipes} score=${s.score}`,
    );
    const twoBalls = balls.filter((b) => !b.inLane).length >= 2;
    // Wizard first: the wizard lights once all six recipes are done and a
    // sugar rush is banked — the shot shows the lit wizard (panel + lamps)
    // with a live ball in play. Multiball (three locks) is the fallback
    // if the wizard does not light inside this capture.
    await maybeShot(
      '03-multiball.jpg',
      done['02-aim.jpg'] && s.wizardLit && liveBall && !s.banner,
      `WIZARD LIT rungs=${s.wizardRungs} score=${s.score}`,
    );
    await maybeShot(
      '03-multiball.jpg',
      done['02-aim.jpg'] && s.multiball && twoBalls && !s.banner,
      `MULTIBALL balls=${balls.length} score=${s.score}`,
    );
    await sleep(90);
  }

  console.log('--- capture done ---');
  console.log('shots:', Object.keys(done).join(', ') || '(none)');
  const final = await evalJs('window.__sugar()').catch(() => null);
  console.log('final state:', JSON.stringify(final).slice(0, 400));
  if (events.length > 0) {
    console.log('page errors/warnings:', events.slice(0, 10).join('\n'));
  }
  if (chrome) chrome.kill();
  process.exit(0);
}

main().catch((e) => {
  console.error('capture failed:', e.message);
  try { if (chrome) chrome.kill(); } catch { /* ignore */ }
  process.exit(1);
});
