// Preferences. The defaults follow the Rambam throughout.
// A building's layout() receives {prefId: optionId}. `view` is where the camera goes to show the change.
export const SHITOS = [
  { id: 'altar', name: 'Where the Mizbeach stands', source: 'altarplace', options: [
    { id: 'rambam', name: 'Mostly in the south', who: 'The count in Middos, as Rambam explains it', effect: '60.5 amos from the north wall' },
    { id: 'yehuda', name: 'Exactly in the middle', who: 'Rabbi Yehuda, Zevachim 58b', effect: '51.5 amos from the north wall, facing the entrance' },
    { id: 'reby', name: 'Entirely in the south', who: 'Rabbi Eliezer ben Yaakov, Zevachim 59a', effect: '67.5 amos from the north wall' },
    { id: 'yosei', name: 'Entirely in the north', who: 'Rabbi Yosei HaGelili, Zevachim 58b', effect: '35.5 amos from the north wall' } ],
    view: { pos: [10, 74, 67.5], look: [-58, 14, 67.5] } },
  { id: 'outline', name: 'Shape of the building', source: 'outline', options: [
    { id: 'full', name: '100 wide all the way back', who: 'Rambam; Bartenura', effect: 'A square of 100 by 100' },
    { id: 'tee', name: 'Narrow behind the Ulam', who: 'Rashi, Yechezkel 41:12', effect: 'The Ulam is 100 wide and the rest is 70' } ],
    view: { pos: [-30, 205, -70], look: [-125, 85, 62] } },
  { id: 'roof', name: 'Roof over Har Habayis', source: 'stoa', options: [
    { id: 'all', name: 'Roofed throughout', who: 'Rambam, Beis HaBechirah 5:1', effect: 'You cross Har Habayis under a roof on columns' },
    { id: 'sides', name: 'Roofed only along the sides', who: 'Tosafos Yom Tov, Middos 2:1', effect: 'The middle is open to the sky' } ],
    view: { pos: [150, 120, 420], look: [-30, 10, 150] } },
  { id: 'step', name: 'Rise to the Ezras Kohanim', source: 'duchan', options: [
    { id: 'reby', name: 'A step and the duchan', who: 'Rabbi Eliezer ben Yaakov; Rambam rules this way', effect: 'Rises 2.5 amos' },
    { id: 'chachamim', name: 'Level, marked by beam ends', who: 'The Chachamim, Middos 2:6', effect: 'No rise' } ],
    view: { pos: [-1.5, 19.5, 25], look: [-15, 14, 7] } },
  { id: 'gates', name: 'Gates of the Azarah', source: 'gates13', options: [
    { id: '7', name: 'Seven gates', who: 'Rambam, Beis HaBechirah 5:4; Middos 1:4', effect: 'Three north, three south, one east' },
    { id: '13', name: 'Thirteen gates', who: 'Abba Yosi ben Chanan, Middos 2:6', effect: 'Four north, four south, two west, three east' } ],
    view: { pos: [-20, 92, -100], look: [-95, 16, 12] } },
  { id: 'chambers', name: 'Side of the Azarah chambers', source: 'chambers6', options: [
    { id: 'south', name: 'Salt, Parvah and Medichin in the south', who: 'Rambam, Beis HaBechirah 5:17; Yoma 19a', effect: 'Eitz, Golah and Gazis are in the north' },
    { id: 'north', name: 'Salt, Parvah and Medichin in the north', who: 'The text of Middos 5:3-4', effect: 'Eitz, Golah and Gazis are in the south' } ],
    view: { pos: [-86, 31, -47], look: [-86, 19, -14] } },
  { id: 'cheil', name: 'What the Cheil is', source: 'cheil', options: [
    { id: 'wall', name: 'A wall 10 amos high', who: 'Rambam', effect: 'A wall inside the soreg' },
    { id: 'space', name: 'An open space 10 amos wide', who: 'Bartenura', effect: 'A clear terrace inside the soreg' } ],
    view: { pos: [187, 17, 112], look: [152, 4, 62] } },
  { id: 'treads', name: 'Steps up to the Ulam', source: 'treads', options: [
    { id: 'rambam', name: 'Half an amah deep', who: 'Rambam, Beis HaBechirah 6:4', effect: 'A short, steep flight by the Ulam' },
    { id: 'middos', name: 'An amah deep, with landings', who: 'Middos 3:6', effect: 'A long flight that fills the space' } ],
    view: { pos: [-20, 44, 12], look: [-68, 16, 62] } },
  { id: 'curtain', name: 'Entrance of the Ulam', source: 'ulamcurtain', options: [
    { id: 'hung', name: 'With its curtain', who: 'Rambam, Klei HaMikdash 7:17', effect: 'The curtain covers the entrance' },
    { id: 'open', name: 'Shown without the curtain', who: 'Not a shita, only a way to see inside the Ulam', effect: 'The gold doors and the vine can be seen' } ],
    view: { pos: [-14, 40, 67.5], look: [-90, 38, 67.5] } },
  { id: 'size', name: 'Amos of the Mizbeach', source: 'altarsize', options: [
    { id: 'rambam', name: 'Some of five tefachim', who: 'Rambam, Beis HaBechirah 2:6-9', effect: '58 tefachim high' },
    { id: 'six', name: 'All of six tefachim', who: 'The numbers of Middos 3:1 with one amah throughout', effect: '60 tefachim high' } ],
    view: { pos: [-4, 27, 100], look: [-38, 18, 76] } },
  { id: 'amah', name: 'Length of an amah', source: 'amah', options: [
    { id: 'naeh', name: '48 cm', who: 'Rav Chaim Naeh', effect: 'The Heichal is 48 m high', m: 0.48 },
    { id: 'moshe', name: '54 cm', who: 'Rav Moshe Feinstein', effect: 'The Heichal is 54 m high', m: 0.54 },
    { id: 'chazon', name: '57.6 cm', who: 'Chazon Ish', effect: 'The Heichal is 57.6 m high', m: 0.576 } ],
    view: { person: true } },
];
export const DEFAULT_PREFS = { altar: 'rambam', outline: 'full', roof: 'all', step: 'reby', gates: '7', chambers: 'south', cheil: 'wall', treads: 'rambam', curtain: 'hung', size: 'rambam', amah: 'naeh' };
export const amahMeters = p => SHITOS.find(s => s.id === 'amah').options.find(o => o.id === p.amah).m;
