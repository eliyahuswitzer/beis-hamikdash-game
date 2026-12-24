// Bayis Rishon as a pack: the building, its own settings, and the sources that its pieces point to.
import { layout, info } from './layout.js';
import { decorate } from './decorate.js';

// Settings that only Bayis Rishon has. Shared ones (the Mizbeach's place, the amah, the Cheil and so on) keep their own ids.
// No ruling of the Rambam was found for any of these, so each default is the one that NOTES.md argues for.
export const settings = [
  { id: 'rishonHeight', name: 'How high the Bayis rose', source: 'rishon-height', options: [
    { id: 'all', name: 'All of it 120 amos', who: 'The commentary printed as Rashi, and the Malbim, on Divrei Hayamim II 3:4', effect: 'The ceiling is at 30, with upper floors up to 120' },
    { id: 'ulam', name: 'Only the Ulam 120', who: 'Radak, Melachim I 6:2', effect: 'A tower of 120 in front of a house of 30' } ],
    view: { pos: [40, 95, -60], look: [-120, 70, 67.5] } },
  { id: 'rishonPillars', name: 'Where Yachin and Boaz stand', source: 'rishon-pillars', options: [
    { id: 'inside', name: 'Inside the Ulam', who: 'Rashi, Melachim I 7:15; Radak 7:21', effect: 'They are seen through the entrance' },
    { id: 'front', name: 'In front of the Ulam', who: 'Malbim, Melachim I 7:21', effect: 'They stand outside, on both sides of the entrance' } ],
    view: { pos: [-48, 36, 67.5], look: [-86, 34, 67.5] } },
  { id: 'rishonYam', name: 'Where the Yam stands', source: 'rishon-yam', options: [
    { id: 'south', name: 'In the south, toward the east', who: 'Radak, Melachim I 7:39', effect: 'South-east of the Bayis' },
    { id: 'north', name: 'By the north-east corner', who: 'Rashi, Melachim I 7:39', effect: 'Facing the space north of the Bayis' } ],
    view: { pos: [-30, 44, 67.5], look: [-70, 18, 67.5] } },
  { id: 'rishonLit', name: 'Which menoros and tables were used', source: 'rishon-lit', options: [
    { id: 'moshe', name: 'Only those of Moshe', who: 'The first opinion, Menachos 99a', effect: 'Seven lamps burn, and bread is on one table' },
    { id: 'all', name: 'All eleven', who: 'Rabbi Elazar ben Shamua, Menachos 99a', effect: '77 lamps burn, and bread is on eleven tables' } ],
    view: { pos: [-100, 28, 67.5], look: [-130, 24, 67.5] } },
  { id: 'rishonWindows', name: 'Windows of the Bayis', source: 'rishon-windows', options: [
    { id: 'chazal', name: 'Narrow inside, wide outside', who: 'Chazal, as Rashi brings, Melachim I 6:4', effect: 'Wide openings are seen from outside' },
    { id: 'targum', name: 'Open inside, closed outside', who: 'Targum Yonasan, as Radak brings, Melachim I 6:4', effect: 'Narrow slits are seen from outside' } ],
    view: { pos: [-120, 50, 10], look: [-125, 44, 51] } },
];
export const defaults = { rishonHeight: 'all', rishonPillars: 'inside', rishonYam: 'south', rishonLit: 'moshe', rishonWindows: 'chazal' };

// status: read = opened and checked while building, guess = no source gives it. See src/data/sources.js.
export const sources = {
  'rishon-house': { ref: 'Melachim I 6:2, 6:15-22, 6:29-30', status: 'read', say: 'The Bayis that Shlomo built is 60 amos long, 20 wide and 30 high inside. The Heichal is 40 long. Its walls are cedar and its floor cypress, all overlaid with gold. The thickness of the walls is not written, so the 6 amos of Bayis Sheini are used.' },
  'rishon-height': { ref: 'Melachim I 6:2; Divrei Hayamim II 3:4, with the commentary printed as Rashi, Radak and Malbim', status: 'read', say: 'Melachim says 30 amos high and Divrei Hayamim says 120. Either the whole Bayis rose to 120 with upper floors above a ceiling at 30, or only the Ulam did. The preferences show both.' },
  'rishon-ulam': { ref: 'Melachim I 6:3; Divrei Hayamim II 3:4', status: 'read', say: 'The Ulam is 20 amos across the front of the Bayis and 10 deep, and it is overlaid with gold inside. The size of its entrance is not written. 14 wide and 30 high is a guess.' },
  'rishon-pillars': { ref: 'Melachim I 7:15-22; Yirmiyahu 52:21-23; Rashi and Radak; Malbim on 7:21', status: 'read', say: 'Two copper pillars, 18 amos high and 12 around, each with a capital of 5 amos, nets, two rows of pomegranates and lily work. Yachin is on the right, the south, and Boaz on the left. Rashi and Radak place them inside the Ulam, and the Malbim in front of it.' },
  'rishon-doors': { ref: 'Melachim I 6:31-35', status: 'read', say: 'The Heichal has doors of cypress with carvings overlaid with gold, on posts of olive wood. The size of the entrance is not written, so the 10 by 20 of Bayis Sheini is used.' },
  'rishon-dvir': { ref: 'Melachim I 6:16-20, 6:31; Divrei Hayamim II 3:14; Rambam, Beis HaBechirah 4:2; Yoma 51b', status: 'read', say: 'A wall one amah thick stood between the Heichal and the Dvir, with doors of olive wood and one paroches. The Dvir is 20 by 20 by 20. The game does not show it or let anyone in.' },
  'rishon-vessels': { ref: 'Melachim I 7:48-49; Divrei Hayamim II 4:7-8; Menachos 98b-99a', status: 'read', say: 'Shlomo made ten tables and ten menoros beside those of Moshe. All the tables are in the north and all the menoros in the south, in the inner half of the Heichal. The tables stand in two rows, with the table of Moshe to their west, between the rows. The menoros are drawn the same way, which is a guess.' },
  'rishon-lit': { ref: 'Menachos 99a; Radak, Melachim I 7:49', status: 'read', say: 'The first opinion is that bread was set and lamps were lit only on those of Moshe. Rabbi Elazar ben Shamua says all of them were used. The preferences show both.' },
  'rishon-yatzia': { ref: 'Melachim I 6:5-10, with Rashi', status: 'read', say: 'Rooms on three floors go around the Heichal and the Dvir on the north, west and south. They are 5, 6 and 7 amos wide, because the wall of the Bayis steps back, and each floor is 5 high. The way in is on the south. Their outer wall of 5 amos is a guess.' },
  'rishon-windows': { ref: 'Melachim I 6:4, with Rashi and Radak', status: 'read', say: 'The windows are above the side rooms. Chazal say they were narrow inside and wide outside. Targum Yonasan says open inside and closed outside. Their number and size are a guess.' },
  'rishon-altar': { ref: 'Middos 3:1; Zevachim 61b; Divrei Hayamim II 4:1; Rashi, Melachim I 8:64; Rambam, Beis HaBechirah 2:5', status: 'read', say: 'The Mizbeach of Bayis Rishon was 28 by 28 amos at the base and 20 by 20 at the place of the fire, and 10 high. Bayis Sheini added 4 amos on the south and on the west. It is of stone: the pasuk calls it copper because it took the place of the copper one (Rashi, Melachim I 8:64). The ramp is taken from Bayis Sheini.' },
  'rishon-drain': { ref: 'Zevachim 61b', status: 'read', say: 'In Bayis Rishon the Mizbeach was solid, and the wine went down beside it into the pit at its south-west corner. Only in Bayis Sheini was the Mizbeach widened over the pit, with holes through it. How the opening looked is a guess.' },
  'rishon-yam': { ref: 'Melachim I 7:23-26, 7:39; Divrei Hayamim II 4:2-6, 4:10; Eruvin 14b; Rashi and Radak on 7:39', status: 'read', say: 'The Yam is 10 amos across and 5 high, on twelve oxen that face outward, three to each side. Its lower 3 amos were square and its upper 2 round. It was for the kohanim to wash in. Radak places it in the south toward the east, and Rashi by the north-east corner of the Bayis.' },
  'rishon-mechonos': { ref: 'Melachim I 7:27-39; Divrei Hayamim II 4:6; Radak on 7:39', status: 'read', say: 'Ten copper stands on wheels, each 4 by 4 and 3 high, with a basin of 4 amos. Five stand on the right of the Bayis and five on the left. Another reading is to the right and left of the kiyor of Moshe. They rinsed the parts of the olah in them. The carvings of the panels are not drawn.' },
  'rishon-kiyor': { ref: 'Shemos 30:18; the commentary printed as Rashi on Divrei Hayamim II 4:6; Yoma 37a', status: 'read', say: 'The kiyor of Moshe stood here too, between the Ulam and the Mizbeach toward the south. It had two spouts until Bayis Sheini. Its shape is a guess.' },
  'rishon-tables': { ref: 'Yechezkel 40:39-41', status: 'guess', say: 'Eight tables north of the Mizbeach, borrowed from Yechezkel. The rings of Bayis Sheini are left out, because Yochanan Kohen Gadol made them (Sotah 48a).' },
  'rishon-courts': { ref: 'Melachim I 6:36, 7:12; Divrei Hayamim II 4:9; Rashi and Radak on 6:36; Rambam, Beis HaBechirah 1:5', status: 'guess', say: 'The pesukim name an inner court, a court of the kohanim and a great court, and give no sizes. Rashi says the inner court is inside an Ezras Nashim. The sizes and levels here are those of Bayis Sheini in Middos, since the Rambam writes that Bayis Sheini was built like the building of Shlomo.' },
  'rishon-wall': { ref: 'Melachim I 6:36, with Radak', status: 'read', say: 'The wall of the inner court was built of three rows of hewn stone and a row of cedar beams. Its height is not written. Three such sets, 27 amos, is a guess.' },
  'rishon-eastgate': { ref: 'Divrei Hayamim II 4:9; Yerushalmi Eruvin 5:1', status: 'read', say: 'The doors of the court were overlaid with copper. The Yerushalmi says the eastern gate had seven names, among them Shaar Sur, Shaar HaYesod and Shaar HeChadash.' },
  'rishon-gates': { ref: 'Melachim II 15:35; Yechezkel 9:2', status: 'guess', say: 'Yosam built the upper gate, and Yechezkel speaks of the upper gate that faces north. How many gates the court had, and where, is not written. One on the north and one on the south is a guess.' },
  'rishon-gemaryahu': { ref: 'Yirmiyahu 36:10', status: 'read', say: 'Baruch read the scroll of Yirmiyahu in the chamber of Gemaryahu ben Shafan, in the upper court by the entrance of the new gate. Its exact place and size are a guess.' },
  'rishon-goral': { ref: 'No source used', status: 'guess', say: 'A chamber for the goral is placed here as in Bayis Sheini, so that the goral can be played. Nothing was found about where the kohanim of Bayis Rishon gathered.' },
  'rishon-cheil': { ref: 'Middos 2:3; Eichah 2:8', status: 'guess', say: 'The soreg and the Cheil are drawn as in Bayis Sheini, without the breaches that were made and repaired much later.' },
  'rishon-mount': { ref: 'Middos 2:1; Rambam, Beis HaBechirah 5:1', status: 'guess', say: 'Har Habayis is 500 by 500 amos. Where the courts stood on it in Bayis Rishon, and whether it was roofed, is not written. Both are drawn as in Bayis Sheini.' },
  'rishon-guards': { ref: 'Divrei Hayamim I 26:13-18', status: 'read', say: 'The Leviim guarded the gates by lot: six on the east, four on the north, four on the south, and on the west at Shaar Shalleches, by the road that goes up.' },
};

export const building = { id: 'rishon', name: 'Bayis Rishon', ready: true, info, layout, settings, defaults, decorate, land: 'yerushalayim' };
export default { id: 'rishon', buildings: [building], sources };
