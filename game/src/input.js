// Input: keyboard (Z / left flipper, / right flipper, SPACE plunger + start,
// N nudge, P proof, ENTER start) and mouse (click halves = flippers, drag the
// plunger to charge, release to launch). Bit flags, drained once per frame.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_LEFT = 4;
export const ACTION_RIGHT = 8;
export const ACTION_NUDGE = 16;
export const ACTION_PROOF = 32;

export function createInput(canvas) {
  const keys = new Set();
  const state = { actions: 0, leftHeld: false, rightHeld: false, plungerHeld: false };
  let plungerStartY = 0;

  function keyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') {
      state.actions |= ACTION_CONFIRM;
      state.plungerHeld = true;
      e.preventDefault();
    }
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') state.leftHeld = true;
    if (e.code === 'Slash' || e.code === 'ArrowRight') state.rightHeld = true;
    if (e.code === 'KeyN') state.actions |= ACTION_NUDGE;
    if (e.code === 'KeyP') state.actions |= ACTION_PROOF;
    if (e.code === 'Enter') state.actions |= ACTION_CONFIRM;
    if (e.code === 'KeyM') state.actions |= ACTION_PAUSE;
  }
  function keyUp(e) {
    keys.delete(e.code);
    if (e.code === 'Space') state.plungerHeld = false;
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') state.leftHeld = false;
    if (e.code === 'Slash' || e.code === 'ArrowRight') state.rightHeld = false;
  }
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }
  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (p.x > 820 && p.y > 1000) {
      state.plungerHeld = true;
      plungerStartY = p.y;
      state.actions |= ACTION_CONFIRM;
    } else if (p.x < canvas.width / 2) state.leftHeld = true;
    else state.rightHeld = true;
  });
  window.addEventListener('pointerup', (e) => {
    const p = pos(e);
    if (state.plungerHeld && p.y < plungerStartY - 20) state.plungerHeld = false;
    else if (state.plungerHeld) state.plungerHeld = false;
    state.leftHeld = false;
    state.rightHeld = false;
  });
  return {
    state,
    takeActions() {
      const a = state.actions;
      state.actions = 0;
      return a;
    },
  };
}
