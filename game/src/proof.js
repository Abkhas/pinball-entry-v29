// The proof ledger: every scored category is a named line, the lines sum
// exactly to the total, and the equation is printed with the numbers in it.
// Built from the run's own tally at game over — never typed numbers.
export function buildProof(state) {
  const t = state.tally;
  const lines = [
    { name: 'RISING DOUGH BANKED', value: t.dough },
    { name: 'RECIPES COMPLETED', value: t.recipe },
    { name: 'RAMPS & RAIL RIDES', value: t.ramp },
    { name: 'BUMPERS & TARGETS', value: t.bumper },
    { name: 'SUGAR RUSH JACKPOTS', value: t.jackpot },
    { name: 'MASTER BAKER WIZARD', value: t.wizard },
    { name: 'SKILL SHOTS & MYSTERY', value: t.other },
    { name: 'END-OF-BALL BONUS', value: t.bonus },
  ].filter((l) => l.value > 0);
  const total = lines.reduce((s, l) => s + l.value, 0);
  const equation = `${lines.map((l) => l.value.toLocaleString('en-US')).join(' + ')} = ${total.toLocaleString('en-US')}`;
  return {
    lines,
    total,
    equation,
    balls: state.ballScores,
    longestBallMs: state.longestBallMs,
    ballsSaved: state.ballsSaved,
    recipesDone: state.recipes.filter((r) => r.done).length,
    kneadPasses: state.kneadPasses,
    orbitLoops: state.orbitLoops,
    loafRides: state.loafRides,
    sugarWords: state.sugarCompletions,
    jackpotCollected: state.jackpotCollected,
    wizardCollected: state.wizardCollected,
    doughBanked: state.doughBanked,
    doughLost: state.doughLost,
  };
}
