// What a Yisrael, a Kohen and a Levi do in Bayis Shlishi that is written in Yechezkel 40-46.
// Every step has its source. NOTES.md says what is a guess, and what was left out because it is not clear.
const S = 'https://www.sefaria.org/';
const Y = (c, v) => [`Yechezkel ${c}:${v}`, `${S}Ezekiel.${c}.${v}`];
const on = (who, book) => (c, v) => [`${who}, Yechezkel ${c}:${v}`, `${S}${book}_on_Ezekiel.${c}.${String(v).split('-')[0]}`];
const RASHI = on('Rashi', 'Rashi'), RADAK = on('Radak', 'Radak'), MD = on('Metzudas David', 'Metzudat_David');
const MK = (c, h) => [`Rambam, Maaseh HaKorbanos ${c}:${h}`, `${S}Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`];
const BB = (c, h) => [`Rambam, Beis HaBechirah ${c}:${h}`, `${S}Mishneh_Torah%2C_The_Chosen_Temple.${c}.${h}`];
const KLEI = [`Rambam, Klei HaMikdash 3:2`, `${S}Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein.3.2`];
const V = (c, v) => [`Vayikra ${c}:${v}`, `${S}Leviticus.${c}.${v}`];

// On Shabbos, Rosh Chodesh and the moadim the eastern gate of the inner court is open by every reading. With the settings of the Radak and the Malbim the plan shuts it, as on a weekday.
function openEast(plan) {
  const d = plan.doors.find(q => q.shut && Math.abs(q.x - 3) < 4 && Math.abs(q.z - 50) < 1); if (!d) return;
  plan.doors.splice(plan.doors.indexOf(d), 1); const i = plan.solid.indexOf(d.bar); if (i >= 0) plan.solid.splice(i, 1);
}
// The way in to Yisrael's part of the inner court: by the eastern gate when it is open, and otherwise by the northern one.
const shut = w => (w?.prefs?.s3east || 'rashi') !== 'rashi';

// A Yisrael brings a lamb as an olas nedavah on a weekday. The step ids are those of the olah of Bayis Sheini, so that the two can be compared.
export function olah() {
  const steps = [
    { id: 'gate', type: 'reach', points: 10, title: 'Bring your lamb up to the northern gate of the outer court', at: 's3north', src: [Y(40, '20-22'), RASHI(40, 22)], done: 'Seven steps go up to each gate of the outer court.' },
    { id: 'court', type: 'reach', points: 10, title: 'Cross the outer court, and go up the eight steps to the inner court', at: 'courtYisrael', src: [Y(40, '28-37'), Y(40, 47)], done: 'The inner court is a hundred amos by a hundred, and the Mizbeach stands before the Bayis.' },
    { id: 'semichah', type: 'do', points: 20, title: 'Stand behind your lamb on the north of the Mizbeach, and lean on its head with all your strength', at: 'lambSide', grant: 'avodah', effect0: 'lambNorth', verb: 'Lean with both hands', hold: 3, anim: 'lean', show: 'lean', face: 'west', src: [V(1, '4-11'), MK(3, 13), MK(3, 14)], done: 'The lamb faces west and you face west behind it, with both hands between its horns.' },
    { id: 'viduy', type: 'do', points: 10, title: 'Say viduy over your olah', at: 'lambSide', verb: 'Say viduy', script: 'viduy', hold: 2.5, anim: 'lean', show: 'viduy', face: 'west', src: [MK(3, 14), MK(3, 15)], done: 'Over an olah you say viduy for an asei you missed, or for a lav that is repaired by an asei.' },
    { id: 'shechitah', type: 'do', points: 10, title: 'Call the kohen for the shechitah, right here and right away', at: 'lambSide', verb: 'Call the kohen', hold: 0, perform: 9, show: 'shechitah', aim: 'lamb', face: 'west', effect: 'offered', src: [MK(3, 12), V(1, 11), MK(5, 1)], done: 'The shechitah is done at once, in the place of the semichah. From receiving the blood onward, the kohanim do everything.' },
    { id: 'stand', type: 'watch', points: 10, seconds: 8, title: 'Go back to Yisrael’s part of the court, and stand by your korban', at: 'courtYisrael', aim: 'fire', src: [['Taanis 4:2', S + 'Mishnah_Taanit.4.2']], done: 'Your olah has gone up on the Mizbeach.', during: 'Stand here while your korban is offered.' },
    { id: 'out', type: 'exit', points: 20, title: 'Go out by the gate that you came in by', at: 's3north', wrongAt: 's3south', revoke: 'avodah', src: [RASHI(44, 3), BB(7, 2)], done: 'On the days of the year that are not a moed, one goes out the way he came in, and does not make the court a shortcut.', wrongSay: 'You went out on the other side. Only on a moed does one cross from gate to gate. On other days that makes the court a shortcut.' },
  ];
  return { id: 'shlishi-yisrael-olah', sheep: 'follow', title: 'Bring your olah', finished: 'Your olah has been offered',
    intro: 'You promised a lamb as an olah. Follow the arrows, and do each thing you are told.', introSrc: [V(1, '2-10'), BB(1, 4)], steps,
    place(plan, w) { plan.routes.semichah = [[-14, 24], [-30, 24]]; plan.routes.stand = [[-30, 27], [-10, 27]]; plan.routes.out = [[14, 50], [44, 50], [44, -30], [-8, -58], [plan.spots.s3north.x, -60]];
      if (shut(w)) { steps[1].grant = 'avodah'; delete steps[6].revoke; plan.routes.court = [[plan.spots.s3north.x, -60], [plan.spots.s3north.x, 6], [-45, 24], [-11, 22]]; plan.routes.out = [[-12, 26], [-45, 24], [plan.spots.s3north.x, 6], [plan.spots.s3north.x, -60]]; } } };
}

// On a moed: in by one gate and out by the one opposite it (46:9).
export function moed() {
  const steps = [
    { id: 's3-in', type: 'reach', points: 10, title: 'Come up to the northern gate', at: 's3north', src: [Y(46, 9), MD(46, 9)], done: 'On the moadim all Yisrael come to be seen before Hashem.' },
    { id: 's3-seen', type: 'reach', points: 10, title: 'Go in to the inner court', at: 'courtYisrael', src: [RASHI(46, 9)], done: 'It is a mitzvah for them to be seen well inside the court.' },
    { id: 's3-bow', type: 'do', points: 20, title: 'Bow down, opposite the entrance of the Heichal', at: 's3-bow', verb: 'Bow down', hold: 1.2, anim: 'bow', show: 'bow', face: 'west', src: [RADAK(46, 9)], done: 'You bowed before Hashem.' },
    { id: 's3-across', type: 'exit', points: 30, title: 'Go out by the southern gate, and not by the gate that you came in by', at: 's3south', wrongAt: 's3north', src: [Y(46, 9), RASHI(44, 3)], done: 'Whoever comes in by the northern gate goes out by the southern one, and whoever comes in by the southern gate goes out by the northern one.', wrongSay: 'You went back by the gate that you came in by. On a moed one goes out by the gate opposite.' },
  ];
  return { id: 'shlishi-moed', title: 'Come before Hashem on the moed', finished: 'You came in by the north and went out by the south', intro: 'It is a moed, and all Yisrael come up. Today nobody goes back the way he came.', introSrc: [Y(46, 9)], steps,
    place(plan) { openEast(plan); plan.routes['s3-seen'] = plan.routes.court; plan.routes['s3-across'] = plan.routes.out; } };
}

// On Shabbos and Rosh Chodesh the people bow before Hashem at the gate that is opened (46:1-3).
export function shabbos() {
  const steps = [
    { id: 's3-in', type: 'reach', points: 10, title: 'Come up to the northern gate', at: 's3north', src: [Y(46, '1-3')], done: 'On Shabbos and on Rosh Chodesh a gate is opened that is shut on the six working days.' },
    { id: 's3-seen', type: 'reach', points: 10, title: 'Go in to the inner court', at: 'courtYisrael', src: [RASHI(46, 12)], done: 'On weekdays people are busy with their work. On Shabbos they come here to bow.' },
    { id: 's3-bow', type: 'do', points: 20, title: 'Bow down before Hashem, facing the Heichal', at: 's3-bow', verb: 'Bow down', hold: 1.2, anim: 'bow', show: 'bow', face: 'west', src: [Y(46, 3), RASHI(46, 3), MD(46, 3)], done: 'The people bow all day, each one as he comes, and so the gate is not shut until the evening.' },
    { id: 's3-back', type: 'exit', points: 20, title: 'Go out by the gate that you came in by', at: 's3north', wrongAt: 's3south', src: [RASHI(44, 3)], done: 'Only on a moed does one cross from gate to gate.', wrongSay: 'You went out on the other side. Only on a moed does one cross from gate to gate.' },
  ];
  return { id: 'shlishi-shabbos', title: 'Bow before Hashem on Shabbos', finished: 'You bowed before Hashem on Shabbos', intro: 'It is Shabbos. The gate that is shut on the six working days is open today, and the people come to bow before Hashem.', introSrc: [Y(46, '1-3')], steps,
    place(plan) { openEast(plan); plan.routes['s3-seen'] = plan.routes.court; plan.routes['s3-back'] = [[44, 50], [44, -30], [-8, -58], [plan.spots.s3north.x, -60]]; } };
}

// A Kohen takes the breast and the thigh of a shelamim to one of the courts in the corners, where they are cooked (46:21-24).
export function cooks() {
  const steps = [
    { id: 's3-take', type: 'do', points: 10, title: 'The emurim of the shelamim are on the fire. Take the breast and the right thigh from the table', at: 'limbTable', verb: 'Take them', hold: 1, show: 'take', aim: 'limbTable', effect: 'carry:portion', src: [V(7, '30-34'), MK(9, 11)], done: 'They belong to the kohanim, from the time that the emurim are on the fire.' },
    { id: 's3-chambers', type: 'reach', points: 10, title: 'Go to the holy chambers, north of the Bayis', at: 's3-robes', src: [Y(42, '1-9')], done: 'The holy chambers stand north and south of the Bayis, and their entrances are on the east.' },
    { id: 's3-robes', type: 'do', points: 20, title: 'Leave the clothes of the avodah here, and put on other clothes', at: 's3-robes', verb: 'Change your clothes', hold: 2, anim: 'reach', aim: 's3-robes', effect: 's3-wear:man', src: [Y(44, 19), Y(42, 14), RASHI(42, 14)], done: 'The kohanim do not go out to the people in the clothes of the avodah.' },
    { id: 's3-corner', type: 'reach', points: 10, title: 'Go to the court in the corner of the outer court', at: 's3-cornerDoor', src: [Y(46, '21-22'), RASHI(46, 22), BB(5, 7)], done: 'In each of the four corners is a court of forty by thirty. They have no roof.' },
    { id: 's3-cook', type: 'do', points: 20, title: 'Put the breast and the thigh to cook', at: 's3-cook', verb: 'Put them in the pot', hold: 1.5, show: 'setDown', aim: 's3-cook', effect: 'carry:none', src: [Y(46, '23-24'), RASHI(46, 24), MK(10, 4)], done: 'Here the breast and the thigh of the people’s shelamim are cooked. The kohanim eat them, and their wives and children too.' },
  ];
  return { id: 'shlishi-cooks', title: 'The breast and the thigh', finished: 'The kohanim’s part of the shelamim is cooking', start: 'kohenStart',
    intro: 'A Yisrael brought shelamim, and the emurim are on the fire. The breast and the right thigh are yours. They are cooked in a court in the corner of the outer court, and you do not go out there in the clothes of the avodah.', introSrc: [Y(46, 24), Y(44, 19)], steps,
    place(plan) { plan.routes['s3-chambers'] = [[-30, 12], [-50, -30], [-90, -62]]; plan.routes['s3-corner'] = [[-96, -66], [-160, -70]]; plan.routes['s3-cook'] = [[-168, -91], [-180, -96]]; } };
}

// A Levi keeps the gates (Rambam, Klei HaMikdash 3:2), and walks the round of the three gates of the outer court, which have one measure.
export function gates() {
  const steps = [
    { id: 's3-post', type: 'reach', points: 10, title: 'Go up the seven steps to your post in the northern gate', at: 's3-post', src: [KLEI, Y(40, '20-22')], done: 'The Leviim keep the Mikdash. Some of them are the gatekeepers, who open its gates and close its doors.' },
    { id: 's3-watch', type: 'watch', points: 10, seconds: 8, title: 'Stand at your post', at: 's3-post', src: [BB(8, 4), Y(40, '7-10')], during: 'The people come up through your gate. Three cells stand on each side of it.', done: 'The kohanim keep watch inside, and the Leviim outside.' },
    { id: 's3-eastGate', type: 'reach', points: 10, title: 'Walk inside the court to the eastern gate', at: 's3-eastIn', src: [Y(40, '6-16')], done: 'This is the gate that Yechezkel was shown first, and it was measured for him part by part.' },
    { id: 's3-southGate', type: 'reach', points: 10, title: 'Go on to the southern gate', at: 's3-southIn', src: [Y(40, '21-24')], done: 'The three gates have one measure. Now you know your gates.' },
  ];
  return { id: 'shlishi-gates', title: 'Keep the gates', finished: 'You kept your gate, and walked the round of all three', intro: 'You are one of the gatekeepers. Your post is in the northern gate of the outer court.', introSrc: [KLEI], steps,
    place(plan) { plan.routes['s3-eastGate'] = [[-40, -70], [70, -70]]; plan.routes['s3-southGate'] = [[78, 160]]; } };
}

export const effects = { 's3-wear'(w, kind) { w.wear(kind); } };
export const missions = [
  { id: 'shlishi-yisrael-olah', building: 'shlishi', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'Up the seven steps and the eight, with your lamb', make: olah },
  { id: 'shlishi-moed', building: 'shlishi', role: 'yisrael', day: 'sukkos', name: 'Come before Hashem on the moed', what: 'In by the northern gate, and out by the southern one', make: moed },
  { id: 'shlishi-shabbos', building: 'shlishi', role: 'yisrael', day: 'shabbos', name: 'Bow before Hashem on Shabbos', what: 'The gate that is shut all week is open today', make: shabbos },
  { id: 'shlishi-cooks', building: 'shlishi', role: 'kohen', day: 'chol', name: 'The breast and the thigh', what: 'Change your clothes, and take the kohanim’s part of a shelamim to the cooks’ court', make: cooks },
  { id: 'shlishi-gates', building: 'shlishi', role: 'levi', day: 'chol', name: 'Keep the gates', what: 'Stand at your post in the northern gate, and walk the round of all three', make: gates },
];
