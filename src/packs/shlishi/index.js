// Bayis Shlishi, by the vision of Yechezkel. NOTES.md says what each part rests on, and what is a guess.
import { layout, info } from './layout.js';

// The same shape as SHITOS. No ruling of the Rambam was found for any of these: he writes that this building "is not explicit or explained" (Beis HaBechirah 1:4).
const settings = [
  { id: 's3har', name: 'Size of Har Habayis', source: 's3har', options: [
    { id: '3000', name: '500 rods to a side', who: 'Rashi and Malbim, Yechezkel 42:20', effect: '3,000 amos to a side. Only the part around the courts can be walked' },
    { id: '500', name: '500 amos to a side', who: 'Radak, Yechezkel 42:16', effect: 'The same size as in Bayis Sheini' } ],
    view: { pos: [420, 330, -430], look: [-50, 0, 50] } },
  { id: 's3gates', name: 'Height of the gates', source: 's3gateheight', options: [
    { id: 'tall', name: 'Fifty high, with pillars of sixty', who: 'Rashi, Yechezkel 40:14-15', effect: 'Each gate is a tower over the wall' },
    { id: 'low', name: 'No height is given', who: 'Radak, Yechezkel 40:15', effect: 'Shown 20 high, like the gates in Middos' } ],
    view: { pos: [205, 45, -25], look: [110, 28, 50] } },
  { id: 's3east', name: 'The gate that is shut', source: 's3shut', options: [
    { id: 'rashi', name: 'A small door of the Heichal', who: 'Rashi, Yechezkel 44:2 and 46:1; Middos 4:2', effect: 'All the gates of the courts are open' },
    { id: 'radak', name: 'The inner eastern gate, on weekdays', who: 'Radak and Metzudas David, Yechezkel 46:1', effect: 'It opens on Shabbos and Rosh Chodesh. Come in from the north or the south' },
    { id: 'malbim', name: 'Both eastern gates', who: 'Malbim, Yechezkel 44:1 and 46:1', effect: 'The outer one is always shut, and the inner one on weekdays' } ],
    view: { pos: [182, 22, 50], look: [112, 13, 50] } },
  { id: 's3height', name: 'Height of the building', source: 's3height', options: [
    { id: '100', name: '100 amos', who: 'Rashi, Yechezkel 41:8, from Middos 4:6', effect: 'As high as Bayis Sheini' },
    { id: '120', name: '120 amos', who: 'Not a shita: the height of Bayis Rishon, which Tzuras HaBayis says is as possible', effect: 'Twenty amos higher' } ],
    view: { pos: [70, 70, -170], look: [-150, 55, 50] } },
];
const defaults = { s3har: '3000', s3gates: 'tall', s3east: 'rashi', s3height: '100' };

// The same shape as SOURCES. 'read' means that the pasuk or the sefer was opened for this, in the original or in translation.
const TH = 'Tzuras HaBayis (by the author of Tosafos Yom Tov)';
export const sources = {
  s3unclear: { ref: 'Rambam, Beis HaBechirah 1:4', status: 'read', say: 'The building that Yechezkel saw is written in the navi, but it is not explicit or explained. What is shown here is one way of reading it, mostly that of Tzuras HaBayis, and much is unsure.' },
  s3har: { ref: 'Yechezkel 42:15-20; Rashi, Radak and Malbim there', status: 'read', say: 'Har Habayis is 500 to a side, "by the measuring rod". Rashi and the Malbim count 500 rods of six amos, which is 3,000 amos. The Radak counts 500 amos. Where the courts stand inside it is not said, and here it follows the order of Middos 2:1: most on the south, then the east, the north and the west.' },
  s3wall: { ref: `Yechezkel 40:5; ${TH}, 1`, status: 'read', say: 'A wall of one rod, six amos thick and six high. Tzuras HaBayis takes it as the wall of the outer court. Here it is six amos above the floor of the court.' },
  s3outer: { ref: `Yechezkel 40:17-27; ${TH}, 1, 22, 28`, status: 'read', say: 'The outer court is 100 amos wide on the east, north and south, and goes around the whole building: 317 amos from east to west and 312 from north to south, by the reckoning of Tzuras HaBayis. Seven steps go up to its gates.' },
  s3gate: { ref: `Yechezkel 40:6-16, 40:28-37; ${TH}, 2-7, 19-24`, status: 'read', say: 'Each gate is a building 50 amos long: a threshold of one rod, three cells of six by six on each side with five amos between them, a second threshold, and an ulam of eight amos with two pillars. The opening is 10 wide. In the outer gates the ulam is on the inside. In the inner gates it faces the outer court, and eight steps go up to it.' },
  s3gateheight: { ref: 'Rashi, Radak and Malbim on Yechezkel 40:14-15', status: 'read', say: 'Rashi: the gates are 50 amos high and their pillars 60. The Radak: the 50 is the length, and no height is given. The Malbim also does not read the 60 as a height. Where no height is given, 20 is borrowed from the gates in Middos.' },
  s3shut: { ref: 'Yechezkel 44:1-2, 46:1; Rashi, Radak, Metzudas David and Malbim there', status: 'read', say: '"This gate shall be shut": Rashi, from Middos 4:2, says this is a small door beside the gate of the Heichal. The Malbim says it is the eastern gate of the outer court. "The gate of the inner court that faces east shall be shut on the six working days": Rashi again speaks of the small door, and the Radak, Metzudas David and Malbim say it is the eastern gate of the inner court.' },
  s3moed: { ref: 'Yechezkel 46:9', status: 'read', say: 'On the moadim, whoever comes in by the northern gate goes out by the southern gate, and whoever comes in by the southern gate goes out by the northern one.' },
  s3chambers: { ref: 'Yechezkel 40:17-18', status: 'read', say: 'Thirty chambers stand on a pavement around the outer court, and the pavement is as wide as a gate is long. Their size, and how they are divided between the sides, is a guess.' },
  s3corners: { ref: `Yechezkel 46:21-24; ${TH}, 13`, status: 'read', say: 'In the four corners of the outer court are courts of 40 by 30, open to the sky, with a row of cooking places around them, where the shelamim of the people are cooked. Which way the 40 runs, and the height of their walls, is a guess.' },
  s3inner: { ref: `Yechezkel 40:47; ${TH}, 18, 23, 29, 36`, status: 'read', say: 'The inner court is a square of 100 by 100 in front of the building, with walls six amos thick. How high those walls are is a guess.' },
  s3duchan: { ref: `${TH}, 26; Malbim, Yechezkel 40:47`, status: 'read', say: 'Of the 34 amos east of the Mizbeach, 17 are for Yisrael and 17 for the kohanim, with the duchan between them. The rise between them follows the setting for Bayis Sheini, from Middos 2:6.' },
  s3tables: { ref: 'Yechezkel 40:39-42', status: 'read', say: 'Eight tables for shechitah stand at the northern gate, four on each side. Four more, of hewn stone, are for the tools. Exactly where each stands is a guess.' },
  s3watch: { ref: 'Yechezkel 40:44-46', status: 'read', say: 'A chamber beside the northern gate is for the kohanim who keep the charge of the Bayis, and one beside the eastern gate is for those who keep the charge of the Mizbeach. Only the first is built, outside the wall and not inside it, and the goral is held there because Yechezkel names no Lishkas HaGazis. That use is a guess.' },
  s3altar: { ref: 'Yechezkel 43:13-17; Middos 3:1; Malbim 43:16', status: 'read', say: 'The Mizbeach has a base of 32 by 32, and its fire place is 24 by 24: the twelve of the pasuk is measured from the middle to each side. Which of its amos have five tefachim follows the setting for Bayis Sheini.' },
  s3place: { ref: `Malbim, Yechezkel 40:47; ${TH}, 26, 43`, status: 'read', say: 'The Mizbeach stands in the middle of the court: 34 amos from the east, 34 from the Ulam, and across from the entrance, as Rabbi Yehuda says. Tzuras HaBayis shows that it cannot stand wholly in the south here, because the Mizbeach and its ramp take 62 amos and half the court is 50. The place of the Mizbeach never moves (Rambam, Beis HaBechirah 2:1), so this needs a rav.' },
  s3ramp: { ref: `Yechezkel 43:17; Rashi there; ${TH}, 43`, status: 'read', say: 'The ramp is on the south, so that one who goes up turns to the east. It ends four amos from the southern wall.' },
  s3borrowed: { ref: 'Middos 3:5-6, 5:2', status: 'recall', say: 'The kiyor, the rings, the tables and pillars north of the Mizbeach and the two tables by the ramp are not in the vision. They are placed as in Bayis Sheini, pressed into the smaller court, so that the avodah can be done here.' },
  s3ulam: { ref: `Yechezkel 40:48-49, 41:12-15; Rashi 40:49; ${TH}, 46-50`, status: 'read', say: 'The Ulam is 20 by 11, behind a wall of five amos with an opening of 14. Two pillars stand by its doorposts. The steps up to it are not counted in the pasuk, and Rashi brings the twelve of Middos. The front of the building is 100 wide, and the ten amos at each end stand out from a building of 70.' },
  s3heichal: { ref: 'Yechezkel 41:1-2', status: 'read', say: 'The Heichal is 40 by 20, behind a wall of six amos with a doorway of 10. Its height inside is not given, and 40 is borrowed from Middos.' },
  s3panel: { ref: 'Yechezkel 41:16-20', status: 'read', say: 'The walls are covered with wood all around, carved with keruvim and palm trees. The carvings are not drawn.' },
  s3kodesh: { ref: 'Yechezkel 41:3-4, 41:23-24', status: 'read', say: 'The Kodesh HaKodashim is 20 by 20, behind a wall of two amos with a doorway of six and its two doors. It is not entered in the game. The height of the doorway is a guess.' },
  s3keilim: { ref: `Yechezkel 41:22; ${TH}, 55-57`, status: 'read', say: '"This is the table that is before Hashem": a table of wood, three amos high and two long. The menorah and the golden Mizbeach are not named in the vision, and Tzuras HaBayis writes that they will surely be there. All three are drawn as in Bayis Sheini.' },
  s3height: { ref: `Yechezkel 41:8; Rashi there; ${TH}, 51`, status: 'read', say: '"I saw the height of the Bayis all around", with no number. Rashi points to the 100 amos of Middos 4:6. Tzuras HaBayis writes that there is no way to determine it, since Bayis Rishon was 120.' },
  s3holy: { ref: 'Yechezkel 42:1-14', status: 'read', say: 'North and south of the building are the holy chambers, 100 by 50, in three stories that grow narrower. There the kohanim eat kodshei kodashim, and there they leave the clothes of their avodah before they go out to the people. The height of each story is a guess.' },
  s3who: { ref: 'Rambam, Beis HaBechirah 7:17-20; Keilim 1:8-9', status: 'recall', say: 'Who may go where is taken from Bayis Sheini. The vision does not repeat it.' },
};

export default {
  id: 'shlishi',
  buildings: [{ id: 'shlishi', name: 'Bayis Shlishi', ready: true, info, layout, settings, defaults, sources,
    // Nothing is drawn around it: "on a very high mountain" (Yechezkel 40:2), and the city is to the south (48:15)
    land: THREE => new THREE.Group() }],
};
