import { klei, bayis, middos, arachin } from './refs.js';
import { MID } from './place.js';
// The gate itself and the places around it. Both missions stand there.
function kiponusSpots(p) {
  const g = p.doors.filter(d => d.axis === 'z' && Math.abs(d.z - MID) < 1).sort((a, b) => a.x - b.x)[0], x = (g?.x ?? -289.5) - .5; // the western gate of Har Habayis. The bounds are no help, because the city lies beyond it
  Object.assign(p.spots, { 'levi-h1': { x: x + 4, z: MID - 11 }, 'levi-h2': { x: -272, z: MID - 6 }, 'levi-h3': { x: -296, z: MID + 1 }, 'levi-h4': { x: -298, z: MID - 2 }, 'levi-gateStart': { x: x + 26, z: MID + 6, yaw: Math.PI / 2 }, 'levi-kiponus': { x: x + 4.2, z: MID, r: 3 }, 'levi-stand': { x: x + 11, z: MID + 6, r: 3 }, 'levi-meet': { x: x + 18, z: MID + 4, r: 3.4 }, 'levi-singer': { x: x + 13, z: MID - 5, r: 3.4 }, 'levi-late': { x: x + 30, z: MID - 14 }, 'levi-lateNear': { x: x + 27, z: MID - 12, r: 3.4 }, 'levi-night': { x: x + 24, z: MID + 22 }, 'levi-officer': { x: x + 21, z: MID + 10, r: 3.6 } }); p.aims['levi-gate'] = { x: (g?.x ?? x) + 1, y: 3, z: MID };
}
// A gatekeeper at Kiponus, the western gate of Har Habayis: he opens it when he is told to, and helps the people who come in.
export const gates = {
  id: 'levi-gates', building: 'sheini', role: 'levi', day: 'chol', name: 'Open the gates', what: 'Open Kiponus in the morning, and meet everyone who comes in',
  make(seed = 1) {
    return { id: 'levi-gates', seed, title: 'Open the gate in the morning', finished: 'The gate is open, and so is the day', again: 'Open it again', start: 'levi-gateStart', hour: -.6, crowd: .4, sheep: 'away', introSrc: [klei(3, 2), klei(7, 3), middos(1, 3)],
      intro: 'You are a Levi, and one of the gatekeepers. Kiponus is the gate on the west side of Har Habayis. It opens when the officer says so, and not a moment before.',
      place(p) {
        kiponusSpots(p);
      },
      helpers: [{ id: 'officer', kind: 'levi', at: 'levi-h1', face: 180, name: 'The officer of the gates' }, { id: 'singer', kind: 'levi', at: 'levi-h2', face: 0, name: 'Yehoshua the singer' },
        { id: 'traveler', kind: 'man', at: 'levi-h3', face: 0, name: 'A visitor with a staff' }, { id: 'mourner', kind: 'man', at: 'levi-h4', face: 0, name: 'A visitor' }],
      steps: [
        { id: 'word', type: 'watch', quiet: true, points: 5, seconds: 5, title: 'Wait by the gate for the word of the officer', at: 'levi-stand', effect0: 'levi-word', src: [klei(7, 3)], during: 'Nobody opens until he says so.', done: 'He gives the word, and the trumpets blow: tekiah, teruah, tekiah.' },
        { id: 'help', type: 'do', points: 20, title: 'A singer comes to give you a hand', at: 'levi-singer', verb: 'Answer him', hold: 0, ask: '“Two pushing is easier than one. I am not on the duchan until later.” What do you say?', choices: [
          { text: 'Thank him, and send him back: “You are one of the singers, and I am one of the gatekeepers”', id: null }, { text: 'Make a deal: he pushes the gate today, and you sing in his place', mark: ['you sing in his place'], rule: 'levi-01' }], src: [arachin, klei(3, 10)], done: 'This happened to Rabbi Yehoshua ben Chananyah. He came to help Rabbi Yochanan ben Gudgeda close the doors, and was told exactly that.' },
        { id: 'open', type: 'game', points: 20, title: 'Open Kiponus with your partner', at: 'levi-kiponus', verb: 'Push the gate', hold: 0, game: 'levi-gate:open', pass: .3, effect: 'levi-visitor', src: [klei(7, 3), middos(1, 3)], done: 'Good morning! The first visitors have been waiting, and some of them have opinions about how long.' },
        { id: 'staff', type: 'do', points: 15, title: 'Stand by the gate. A man is coming in with his staff and shoes', at: 'levi-meet', verb: 'Speak to him', hold: 0, ask: '“This is not a staff. It is a very thin friend.” What do you tell him?', choices: [
          { text: 'Ask him kindly to leave the staff and the shoes outside', id: null }, { text: 'Let him in as he is, he walked a long way', mark: ['Let him in as he is'], miss: 'Nobody comes up to Har Habayis with his staff, his shoes, a money belt or dust on his feet, however far he walked.' }, { text: 'Shout at him until he goes home', mark: ['Shout at him'], miss: 'He came all this way to be here. Tell him what to leave outside, and he will gladly do it.' }], effect: 'levi-mourner', src: [bayis(7, 2)], done: '“My friend will wait outside, then. He is used to it.” He leaves everything by the wall, and goes in by the right.' },
        { id: 'mourner', type: 'do', points: 20, title: 'Another man turns to the left, when everybody goes to the right', at: 'levi-meet', verb: 'Ask him why', hold: 0, ask: '“Why do you go around to the left?” you ask. He says: “Because I am a mourner.” What do you say?', choices: [
          { text: '“May the One who dwells in this House comfort you.”', id: null }, { text: '“The right is that way.”', mark: ['The right is that way'], miss: 'A mourner goes around to the left so that people will ask him what happened, and bless him.' }], effect: 'levi-comforted', src: [bayis(7, 3), middos(2, 2)], done: 'He thanks you, and goes on. Everyone who meets him today will say it to him too.' },
      ] };
  },
};
// The same gate in the evening. The sources give no hour for it, so sunset is a guess.
export const closing = {
  id: 'levi-closing', building: 'sheini', role: 'levi', day: 'chol', name: 'Close the gates', what: 'The day is over. See everyone out, and shut Kiponus',
  make(seed = 1) {
    return { id: 'levi-closing', seed, title: 'Close the gate in the evening', finished: 'The gate is shut, and the guards are awake. Probably', again: 'Close it again', start: 'levi-gateStart', hour: 11.9, crowd: .15, sheep: 'away', introSrc: [klei(3, 2), klei(7, 3)],
      intro: 'You are a Levi, and one of the gatekeepers. The day is ending, and the last visitors are on their way out. The same officer who has the gates opened in the morning has them closed in the evening, and nobody closes before he says so.',
      place(p) { kiponusSpots(p); },
      helpers: [{ id: 'officer', kind: 'levi', at: 'levi-h1', face: 180, name: 'The officer of the gates' }, { id: 'late', kind: 'man', at: 'levi-late', face: 90, name: 'A man on his hands and knees' }, { id: 'guard', kind: 'levi', at: 'levi-night', face: 180, name: 'A guard' }],
      steps: [
        { id: 'late', type: 'do', points: 15, title: 'Somebody is still here, looking for something on the ground', at: 'levi-lateNear', verb: 'Speak to him', hold: 0, effect0: 'levi-search', ask: '“I had a purpose when I came in this morning, and I have lost it. Also my sandal strap.” What do you do?', choices: [
          { text: 'Help him look, and walk him to the gate', id: null }, { text: 'Close the gate now. He will find his own way', mark: ['Close the gate now'], miss: 'The gates close when the officer says so, and he has not said so. There is time to help a man.' }], effect: 'levi-lateout', src: [klei(7, 3)], done: 'It was on his head the whole time. He thanks you, and hurries out to find his shoes, which he left outside.' },
        { id: 'word', type: 'watch', quiet: true, points: 5, seconds: 5, title: 'Go to the gate, and wait for the word of the officer', at: 'levi-stand', effect0: 'levi-closeword', src: [klei(7, 3)], during: 'He looks along the wall, to see that everyone is out.', done: '“Close the gates!”' },
        { id: 'close', type: 'game', points: 30, title: 'Close Kiponus with your partner', at: 'levi-kiponus', verb: 'Pull the gate', hold: 0, game: 'levi-gate:close', pass: .3, src: [klei(7, 3), klei(3, 2)], done: 'Shut. Your partner gives it a pat, like a donkey that behaved well.' },
        { id: 'guard', type: 'do', points: 15, title: 'Tell the officer, and meet the guard of the night', at: 'levi-officer', verb: 'Speak to them', hold: 0, effect0: 'levi-guardcomes', ask: '“I am tired,” says the guard. “The gate is shut, and who would come? Maybe tonight we skip it.” What do you say?', choices: [
          { text: 'Tell him that the guard is for the honor of this place, not because of thieves', id: null }, { text: 'Agree. A shut gate guards itself', mark: ['A shut gate guards itself'], miss: 'The Leviim stand guard every night, even though nobody is afraid of enemies or thieves. A palace with guards is not like one without them.' }], src: [bayis(8, 1), bayis(8, 4), middos(1, 1)], done: '“Then I will stand here like a palace guard,” he says, and stands up very straight. It lasts almost a minute.' },
      ] };
  },
};
