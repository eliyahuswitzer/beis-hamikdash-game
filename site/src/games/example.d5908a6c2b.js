// A small example to copy. It is not in the list, so players do not see it: run it from the console with __game.games.play(…).
export default {
  id: 'example', name: 'Three rings', what: 'Walk through three rings before the time is up', kind: 'race', role: 'yisrael', goal: 'Walk to the ring',
  start(api) {
    const { plan, me } = api, s = plan.spots.start, gold = 14; let n = 0, time = 0; api.put(s.x, s.z, s.yaw); api.crowd(false);
    const friend = api.person('man', 4, { x: s.x + 6, z: s.z - 8, face: Math.PI }); friend.say('Go on, I will count.');
    const rings = [0, 1, 2].map(i => ({ x: s.x + (api.rand() - .5) * 40, z: s.z - 8 - i * 7, r: 3 })); api.arrow(rings[0]);
    return {
      tick(dt) {
        time += dt; api.banner('Three rings', `${n} of 3. ${time.toFixed(1)} seconds`);
        if (n < 3 && api.there(rings[n])) { n++; api.fx('chime'); api.arrow(rings[n] || null); if (n === 3) api.finish({ medal: time < gold ? 'gold' : time < gold * 1.25 ? 'silver' : 'bronze', title: 'You made it', lines: [`It took you ${time.toFixed(1)} seconds.`], score: time, lower: true, show: `${time.toFixed(1)} seconds` }); }
      },
    };
  },
};
