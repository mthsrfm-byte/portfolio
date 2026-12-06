/* Gera tabuleiros fora da thread da interface. */
importScripts('engine.js?v=1.0.0');
self.onmessage = (e) => {
  const { id, level, seed } = e.data;
  const r = self.Engine.generate(level, seed);
  self.postMessage({ id, level, seed, puzzle: r.puzzle, solution: r.solution, tier: r.tier, clues: r.clues });
};
