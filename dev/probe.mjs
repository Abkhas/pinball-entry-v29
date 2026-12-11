// PROBE (diagnostic only, not part of the game): plays SUGARWORKS with the
// same blind flipper policy as dev/capture.mjs and logs, every 5 s, the live
// state plus the FIRST time each cover/wizard gate becomes true. Answers:
// which cover gate (recipes / mult / locks / score) was late in r48, and
// whether rushBanked / wizardLit ever happen in blind play.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.CHROME_BIN ?? '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = Number(process.env.CDP_PORT ?? '9223');
const GAME_URL = 'http://localhost:8080/';
const MAX_MINUTES = Number(process.argv[2] ?? '8');

let chrome = null;
async function ensureChrome() {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    if (res.ok) return;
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

  await tap('Space', ' ');
  await sleep(400);
  let s = await evalJs('window.__sugar()');
  console.log(`t=${minutes()}m start:`, s ? JSON.stringify(s).slice(0, 200) : '(no __sugar)');
  if (!s) throw new Error('game did not expose window.__sugar');
  if (s.screen !== 'play') {
    await tap('Space', ' ');
    await sleep(400);
  }

  const first = {};
  function mark(name, cond) {
    if (cond && first[name] === undefined) {
      first[name] = minutes();
      console.log(`FIRST t=${minutes()}m ${name}`);
    }
  }

  let lastMoveAt = Date.now();
  let lastPos = '';
  let lastNudgeAt = 0;
  let lastLogAt = 0;
  const slowSince = { left: 0, right: 0 };
  const lastTap = { left: 0, right: 0 };

  while ((Date.now() - startedAt) / 60000 < MAX_MINUTES) {
    s = await evalJs('window.__sugar()');
    if (!s) { await sleep(200); continue; }
    if (s.screen === 'over') {
      console.log(`t=${minutes()}m GAME OVER proof total=${s.proof?.total} ballsSaved=${s.proof?.ballsSaved} orbitLoops=${s.proof?.orbitLoops} knead=${s.proof?.kneadPasses} sugarWords=${s.proof?.sugarWords} wizard=${s.proof?.wizardCollected} balls=${JSON.stringify(s.proof?.balls)}`);
      console.log('FIRSTS:', JSON.stringify(first));
      break;
    }
    if (s.screen !== 'play') { await sleep(300); continue; }

    const balls = s.balls ?? [];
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
    const pos = balls.map((b) => `${b.x},${b.y}`).join('|');
    if (pos !== lastPos) { lastPos = pos; lastMoveAt = Date.now(); }
    if (Date.now() - lastMoveAt > 8000 && Date.now() - lastNudgeAt > 2500) {
      lastNudgeAt = Date.now();
      await tap('KeyN', 'n');
      console.log(`t=${minutes()}m nudge (stuck?) pos=${pos}`);
    }

    // Gate first-crossings.
    mark('recipes>=1', s.recipes >= 1);
    mark('recipes>=2', s.recipes >= 2);
    mark('recipes>=3', s.recipes >= 3);
    mark('recipes>=4', s.recipes >= 4);
    mark('recipes>=5', s.recipes >= 5);
    mark('recipes>=6', s.recipes >= 6);
    mark('locks>=1', s.locks >= 1);
    mark('locks>=3', s.locks >= 3);
    mark('mult>=3', s.multiplier >= 3);
    mark('mult>=5', s.multiplier >= 5);
    mark('score>=150k', s.score >= 150000);
    mark('score>=500k', s.score >= 500000);
    mark('multiball', s.multiball);
    mark('rushBanked', s.rushBanked);
    mark('wizardLit', s.wizardLit);
    mark('wizardRung1', s.wizardRungs >= 1);
    mark('wizardRung3', s.wizardRungs >= 3);
    mark('wizardRung5', s.wizardRungs >= 5);
    mark('wizardActive', s.wizardActive);

    if (Date.now() - lastLogAt > 5000) {
      lastLogAt = Date.now();
      console.log(`t=${minutes()}m ball=${s.ball} score=${s.score} recipes=${s.recipes} locks=${s.locks} mult=x${s.multiplier} dough=${s.dough} timer=${Math.round(s.ovenTimer)}s mb=${s.multiball} wizLit=${s.wizardLit} wizAct=${s.wizardActive} balls=${balls.length} saveMs=${s.ballSaveMs} knead=${s.kneadPasses} orbit=${s.orbitLoops} loaf=${s.loafRides}`);
    }
    await sleep(90);
  }

  console.log('--- probe done ---');
  console.log('FIRSTS:', JSON.stringify(first));
  const final = await evalJs('window.__sugar()').catch(() => null);
  console.log('final state:', JSON.stringify(final).slice(0, 500));
  if (events.length > 0) console.log('page errors/warnings:', events.slice(0, 10).join('\n'));
  if (chrome) chrome.kill();
  process.exit(0);
}

main().catch((e) => {
  console.error('probe failed:', e.message);
  try { if (chrome) chrome.kill(); } catch { /* ignore */ }
  process.exit(1);
});
