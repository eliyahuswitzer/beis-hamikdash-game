import { SHIR, WEEKDAYS, shirSteps } from './shir.js';
import { common, choir } from './place.js';
import { klei, temidin, tamid, middos, bayis, arachin } from './refs.js';
// Singing at the morning tamid, from the call in the Ezras Nashim to walking out backward.
export const singer = {
  id: 'levi-singer', building: 'sheini', role: 'levi', day: 'chol', name: 'Sing at the tamid', what: 'Take your place on the duchan, and sing the shir of the day',
  make(seed = 1) {
    const shir = SHIR[WEEKDAYS[Math.abs(seed) % 6]];
    return { id: 'levi-singer', seed, title: `Sing the shir of ${shir.day}`, finished: 'The shir has been sung', again: 'Sing on another day', start: 'leviStart', hour: 1, sheep: 'away', introSrc: [klei(3, 2), tamid(7, 4)],
      intro: `You are a Levi, and you trained for five years to sing here. This is ${shir.day}, so today it is perek ${shir.perek} of Tehillim. Follow the arrows, and be on the duchan before the wine is poured.`,
      place(p) { choir(p, common(p)); },
      helpers: [{ id: 'officer', kind: 'kohen', at: 'levi-w1', face: 0, name: 'The officer of the times' }, { id: 'friend', kind: 'levi', at: 'levi-w2', face: 0, name: 'Shimi the Levi' }, { id: 'gatekeeper', kind: 'levi', at: 'levi-w3', face: 0, name: 'The gatekeeper' },
        { id: 'pourer', kind: 'kohen', at: 'wineCorner', face: 180, name: 'The kohen with the wine' }, { id: 'segan', kind: 'kohen', at: 'levi-segan', face: 0, name: 'The segan' }, { id: 'cymbal', kind: 'levi', at: 'levi-cymbal', face: 0, name: 'The one with the cymbal' }],
      steps: [
        { id: 'call', type: 'watch', quiet: true, points: 5, seconds: 5, title: 'Listen to the officer of the times', at: 'leviStart', effect0: 'levi-call', src: [klei(7, 2)], during: 'The officer of the times is about to call out.', done: 'Everyone who hears him goes to his own work.' },
        { id: 'kinor', type: 'do', points: 10, title: 'Shimi forgot his kinor again. Get it from the chamber under the Ezras Yisrael', at: 'levi-chamber', verb: 'Take the kinor', hold: 1, anim: 'reach', show: 'take', aim: 'levi-shelf', effect: 'carry:levi-kinor', src: [middos(2, 6)], done: 'The Leviim keep their kinoros, nevalim and cymbals in these chambers.' },
        { id: 'give', type: 'do', points: 10, title: 'Bring Shimi his kinor', at: 'levi-friend', verb: 'Give him the kinor', hold: 1, anim: 'reach', show: 'levi-give', with: 'friend', effect: 'carry:none', src: [klei(3, 3)], done: '“I looked everywhere. Under the bed, on the roof, in the soup.” He plays, and you sing with your mouth, which is the main part of the shir.' },
        { id: 'gate', type: 'do', points: 15, title: 'Climb the fifteen steps. A gatekeeper calls to you at Nikanor', at: 'levi-gatekeeper', verb: 'Answer him', hold: 0, ask: '“My partner is late, as usual. Come, push this gate with me, it will only take a moment.” What do you do?', choices: [
          { text: 'Tell him kindly that you are a singer, and go on to the duchan', id: null }, { text: 'Push the gate with him. What could be wrong with helping?', mark: ['Push the gate with him'], rule: 'levi-01' }], src: [klei(3, 10), arachin], done: '“Right, right. You sing, I push. I have heard myself sing.” Each Levi keeps to his own work.' },
        { id: 'crash', type: 'watch', quiet: true, points: 5, seconds: 4, title: 'Go in, and listen for the magreifah', at: 'levi-inside', effect0: 'levi-crash', src: [temidin(6, 5), tamid(5, 6)], during: 'Any moment now, a kohen will throw the magreifah between the Ulam and the Mizbeach.', done: 'What a crash! A Levi who hears it knows that his brothers are going in to sing, and he runs.' },
        { id: 'duchan', type: 'reach', points: 10, title: 'Hurry to your place on the duchan', at: 'duchan', grant: 'avodah', src: [klei(3, 3), temidin(6, 5)], done: 'Eleven were standing here, and nobody sings with fewer than twelve. They are very happy to see you.' },
        ...shirSteps(shir),
        { id: 'leave', type: 'backout', points: 15, title: 'Leave through Nikanor walking backward, facing the Heichal', at: 'nikanorOut', effect0: 'levi-off', src: [bayis(7, 4)], done: 'A Levi who comes down from the duchan does not turn his back either.', wrongSay: 'You turned your back on the Heichal on the way out.' },
      ] };
  },
};
