// RECIPES — the six-rung ladder. Every scored hit adds ingredient to the
// active recipe; completing one lights its lamp, pays 50,000 and changes a
// rule mid-ball. Progress survives a drain.
import { RECIPE_NEED, RECIPE_RULES } from './config.js';
import { recipeCompleteScore } from './scoring.js';

export function activeRecipeIndex(state) {
  return state.recipes.findIndex((r) => !r.done);
}

export function addIngredient(state, n, events) {
  const idx = activeRecipeIndex(state);
  if (idx === -1) return;
  state.ingredient += n;
  if (state.ingredient >= RECIPE_NEED[idx]) {
    state.ingredient = 0;
    state.recipes[idx].done = true;
    applyRung(state, idx);
    const value = recipeCompleteScore(state);
    events.push({ type: 'recipe', name: state.recipes[idx].name, value, rule: RECIPE_RULES[idx] });
    maybeLightWizard(state, events);
  }
}

// The wizard lights the moment BOTH conditions hold — all six recipes
// done AND one sugar rush banked — whichever lands second. The old code
// only checked at recipe completion, so a rush banked after the sixth
// recipe never lit anything.
export function maybeLightWizard(state, events) {
  if (state.wizardLit) return;
  if (activeRecipeIndex(state) === -1 && state.rushBanked) lightWizard(state, events);
}

function applyRung(state, idx) {
  if (idx === 0) state.rules.multFloor = 2;
  if (idx === 1) {
    state.rules.saveBonusMs = 5000;
    state.ballSaveTotalMs += 5000;
  }
  if (idx === 2) state.rules.bumpersDouble = true;
  if (idx === 3) state.rules.extraNudge = true;
  if (idx === 4) state.rules.kickback = true;
  if (idx === 5) state.rules.rampsTriple = true;
}

export function lightWizard(state, events) {
  state.wizardLit = true;
  events.push({ type: 'wizard-lit', value: 0 });
}

export function recipesDone(state) {
  return state.recipes.filter((r) => r.done).length;
}
