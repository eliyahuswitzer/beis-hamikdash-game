// For writing the lines of a masechta: what a line shows, from one mission.
// of('yk-bull')('lots', 0, .5) is half of the scene of that step. of('yk-bull').look('lots', place, from, to, up) looks at a place while the step waits: `up` is how much higher than the place, or [east, up, south] from it.
const SEED = 1;
export const of = mission => { const at = (step, more) => ({ mission, seed: SEED, step, ...more }), f = (step, a, b) => at(step, { part: [a, b] }); f.look = (step, place, from, to, up = 0) => at(step, { view: { at: place, from, to, look: Array.isArray(up) ? up : [0, up, 0] } }); return f; };
