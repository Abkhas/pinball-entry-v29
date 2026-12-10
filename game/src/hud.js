// HUD state: floating score popups and center banners. The draw code reads
// these; the sim only ever appends.
export function createHud() {
  return { popups: [], banner: null, bannerUntil: 0 };
}

export function addPopup(hud, x, y, text, kind) {
  hud.popups.push({ x, y, text, kind: kind || 'score', age: 0 });
  if (hud.popups.length > 24) hud.popups.shift();
}

export function showBanner(hud, text, sub, ms, nowMs) {
  hud.banner = { text, sub: sub || '', until: nowMs + ms };
}

export function tickHud(hud, dt, nowMs) {
  for (const p of hud.popups) p.age += dt;
  hud.popups = hud.popups.filter((p) => p.age < 1.4);
  if (hud.banner && nowMs > hud.banner.until) hud.banner = null;
}

export function fmt(n) {
  return n.toLocaleString('en-US');
}
