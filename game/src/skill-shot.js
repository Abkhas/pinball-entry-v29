// Three-tier skill shot: the tier at release pays and lights a recipe pip.
// The tier lights are visible on the plunger gauge in shot 1.
import { SKILL_VALUES } from './config.js';
import { addScore } from './scoring.js';
import { SKILL_NAMES, skillTier } from './plunger.js';

export function awardSkillShot(state, charge, events) {
  const tier = skillTier(charge);
  const value = addScore(state, 'other', SKILL_VALUES[tier], false);
  state.skillShot = SKILL_NAMES[tier];
  events.push({ type: 'skill', tier: SKILL_NAMES[tier], value });
  return { tier, value };
}
