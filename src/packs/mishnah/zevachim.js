// Masechta Zevachim, the parts that take place at the Mizbeach and around it: who may not receive the blood (2:1), Eizehu Mekoman (5), the corners and the korbanos of birds (6:2-5), what falls off the Mizbeach (9:6), what comes first (10:1), washing what touched a chatas (11:4), the bulls that are burned (12:5-6), and where korbanos were brought from the Mishkan until Yerushalayim (14:4-8). yoma.js explains how the lines are written.
// The Hebrew is the Vilna edition word for word (Mishnah, ed. Romm, Vilna 1913, public domain, as typed by Sefaria). Where the explanation names nobody it follows the Bartenura.
import { of } from './lines.js';
const Z = of('mishnah-zevachim').look, C = of('mishnah-kodashim').look, M = of('mishnah-mishkan').look, SH = of('mishnah-shilo').look, R = of('mishnah-rishon').look;
const chatas = of('korban-chatas'), olah = of('korban-olah'), asham = of('korban-asham'), shelamim = of('korban-shelamim'), blood = of('yk-blood'), pair = of('bird-pair'), bird = of('bird-olah'), pesach = of('pesach-bring'), wine = of('avodah-wine');
const Y = 'zev-yard', ONE = [Y, [.6, 4, 6.4], [.4, 3.7, 5.6], [0, 2.7, 0]], ROW = [Y, [.6, 5.6, 12.6], [.3, 5.1, 11.6], [0, 1.9, 0]], HERD = [Y, [.6, 5, 9], [.3, 4.6, 8.2], [0, 2, 0]], TABLE = [Y, [2, 6.4, 10], [1.4, 5.7, 8.8], [0, 2.2, 0]];
const NORTH = [[-38, 16, 40], [62, 78, 66], [54, 70, 58], [0, 0, 0]], COURT = [[-52, 16, 67.5], [98, 118, 92], [88, 106, 82], [0, 0, 0]], TOP = ['zev-altar', [36, 30, 40], [31, 27, 35], [0, 4.4, 2]], SW = ['zev-sw', [-15, 10, 14], [-13.4, 9.4, 12.4], [2, 7, -3]], SE = ['zev-altar', [34, 17, 34], [30, 15.6, 31], [14, 7, 14]], WAYS = ['zev-altar', [3, 38, 54], [2, 35, 50], [0, 3, 8]], FALL = ['zev-north', [11, 7.6, -11], [9.8, 6.8, -9.8], [0, 3.8, 0]];
const CITY = ['bik-square', [2, 7.6, 9], [1.4, 6.8, 7.6], [0, 2.2, -4.6]], HILL = ['bik-field', [-3.4, 6, 12.6], [-3, 5.2, 11], [-.6, 2.4, 0]], PYRE = ['bik-field', [-4, 6.4, 12.6], [-3.4, 5.6, 11], [0, 2, 0]], POLES = [Y, [3, 7, 13.4], [2.4, 6.4, 12], [0, 3, 0]];
const WHOLE = ['zev-mishkan', [74, 44, 74], [66, 39, 66], [0, 2, 0]], IN = ['zev-inside', [6.6, 6.6, 9.4], [5.6, 5.8, 8.2], [0, 2, 0]], CAMP = ['zev-camp', [19, 7, 12], [17, 6.2, 10.6], [0, 2.6, -3]], SERVE = [[-31, 0, 23], [-14, 5.4, -7], [-12.6, 5, -5.6], [0, 2.6, 0]];
// Lines that come again and again in perek 5
const north = Z('map/north', ...NORTH), all = Z('map/all', ...COURT), bowl = x => x('kabbalah', 0, 1), two = Z('altar/two', ...TOP), late = Z('eat/late', ...TABLE), court = Z('eat/day', ...TABLE), city = C('eat/city', ...CITY), kohen = C('eat/kohen', ...CITY);
const LATE = 'By the Torah it may be eaten the whole night. The chachamim said until midnight, to keep people far from an aveirah.';
export default { id: 'zevachim', name: 'Zevachim', he: 'זבחים', sefaria: 'Mishnah_Zevachim', chapters: {
  2: {
    1: [
      { he: 'כל הזבחים שקבל דמן. זר.', en: 'All korbanos whose blood was received by somebody who is not a kohen,', say: 'Receiving the blood in a bowl is the first part of the avodah that needs a kohen. The mishnah lists who makes the korban pasul when he does it.', ...Z('unfit/zar', ...ONE) },
      { he: 'אונן.', en: 'an onen,', say: 'Somebody one of whose close relatives died that day. A Kohen Gadol does serve on such a day.', ...Z('unfit/onen', ...ONE) },
      { he: 'טבול יום.', en: 'a tevul yom,', say: 'He went to the mikvah, but the sun hasn’t set yet, and only then is he tahor.', ...Z('unfit/tevul', ...ONE) },
      { he: 'מחוסר בגדים', en: 'one who lacks garments,', say: 'A kohen who wears fewer than his four garments, or a Kohen Gadol who wears fewer than his eight. Too many are pasul as well.', ...Z('unfit/bare', ...ONE) },
      { he: 'מחוסר כפורים.', en: 'one who lacks his kaparah,', say: 'Such as a zav or a metzora who became tahor, but hasn’t brought his korbanos yet.', ...Z('unfit/kipurim', ...ONE) },
      { he: 'שלא רחץ ידים ורגלים.', en: 'one who has not washed his hands and feet,', say: 'At the Kiyor. He puts his right hand on his right foot and his left hand on his left foot, and leans over.', ...Z('unfit/wash', ...ONE) },
      { he: 'ערל. טמא.', en: 'one who has no milah, one who is tamei,', say: 'Such as a kohen whose brothers died because of their milah, so that he has none (Rashi).', ...Z('unfit/arel', Y, [.6, 4.4, 8.2], [.4, 4, 7.2], [0, 2.7, 0]) },
      { he: 'יושב.', en: 'one who sits,', say: 'It says “to stand and serve” (Devarim 18:5).', ...Z('unfit/sit', ...ONE) },
      { he: 'עומד על גבי כלים. על גבי בהמה. על גבי רגלי חבירו. פסל.', en: 'one who stands on vessels, on an animal, or on the feet of his friend: he made it pasul.', say: 'Nothing may come between his feet and the floor of the Azarah.', game: 'The film shows only the first one.', ...Z('unfit/stand', ...ONE) },
      { he: 'קבל בשמאל פסל. רבי שמעון מכשיר.', en: 'If he received it with his left hand, he made it pasul. Rabbi Shimon says it is kosher.', say: 'The halacha follows the chachamim.', ...Z('unfit/left', ...ONE) },
      { he: 'נשפך על הרצפה ואספו. פסול.', en: 'If it spilled on the floor and he gathered it up, it is pasul.', say: 'When it went from the neck to the floor, before it was received in a bowl.', ...Z('unfit/spill', ...ONE) },
      { he: 'נתנו על גבי הכבש שלא כנגד היסוד.', en: 'If he put it on the ramp, or not above the yesod,', say: 'The yesod is the base of the Mizbeach. On the southeastern corner there is none.', ...Z('wrong/ramp', 'zev-altar', [34, 22, 46], [30, 20, 42], [4, 3, 20]) },
      { he: 'נתן את הנתנין למטן. למעלן. ואת הנתנין למעלן. למטן.', en: 'if he put above what is put below, or below what is put above,', say: 'A red line goes around the middle of the Mizbeach. The blood of a chatas of an animal is put above it, and the blood of most other animals below it.', ...Z('wrong/line', ...SE) },
      { he: 'את הנתנים בפנים בחוץ. ואת הנתנין בחוץ בפנים.', en: 'if he put outside what is put inside, or inside what is put outside,', say: 'Inside is the golden Mizbeach, and outside the large one in the Azarah.', ...Z('wrong/inside', 'zev-altar', [36, 30, 34], [32, 28, 31], [-20, 6, -4]) },
      { he: 'פסול. ואין בו כרת:', en: 'it is pasul, and there is no kares for it.', say: 'The meat may not be eaten. But whoever ate it is not punished with kares, as he would be for pigul. When the blood was put in the wrong place, the owner has his kaparah all the same, since it reached the Mizbeach (Rambam, Pesulei Hamukdashin 2:10).' },
    ],
  },
  5: {
    1: [
      { he: 'איזהו מקומן של זבחים.', en: 'What is the place of the korbanos?', say: 'Where each one is shechted, where its blood is put, and where and how long it is eaten. This perek is said every morning, before Pesukei Dezimrah.', ...all },
      { he: 'קדשי קדשים. שחיטתן בצפון.', en: 'Kodshei kodashim are shechted in the north.', say: 'These are the olah, the chatas and the asham, and also the two lambs of Shavuos (mishnah 5). Of the olah it says “on the side of the Mizbeach, to the north” (Vayikra 1:11). By the Rambam, the north goes from the wall of the Azarah to the Mizbeach, and from the Ulam to the eastern wall (Beis Habechirah 5:15-16).', ...north },
      { he: 'פר ושעיר של יום הכפורים.', en: 'The bull and the goat of Yom Kippur', ...Z('list/yk', ...HERD) },
      { he: 'שחיטתן בצפון. וקבול דמן בכלי שרת בצפון.', en: 'are shechted in the north, and their blood is received in a holy vessel in the north.', ...blood('goat', 0, 1) },
      { he: 'ודמן טעון הזיה על בין הבדים ועל הפרוכת ועל מזבח הזהב.', en: 'Their blood has to be sprinkled between the poles, toward the paroches, and on the golden Mizbeach.', say: 'He stands between the two poles of the Aron, and sprinkles once upward and seven times downward. The drops don’t touch the Kapores.', game: 'In Bayis Sheini, which the film shows, there was no Aron.', ...blood('inside1', .16, .93) },
      { he: 'מתנה אחת מהן מעכבת.', en: 'If one of these was left out, there is no kaparah.', ...blood('corners', 0, 1) },
      { he: 'שירי הדם היה שופך על יסוד מערבי של מזבח החיצון. אם לא נתן לא עכב:', en: 'The rest of the blood he poured on the western yesod of the outer Mizbeach. If he did not, it still counts.', say: 'The west is the side that he meets first when he comes out of the Heichal.', ...blood('pour', 0, 1) },
    ],
    2: [
      { he: 'פרים הנשרפים. ושעירים הנשרפים.', en: 'The bulls that are burned and the goats that are burned', say: 'The bull of the Kohen Gadol and the bull of the community, when they ruled wrongly, and the goats that are brought for avodah zarah by mistake. Nobody eats them.', ...Z('list/burnt', ...HERD) },
      { he: 'שחיטתן בצפון. וקבול דמן בכלי שרת בצפון.', en: 'are shechted in the north, and their blood is received in a holy vessel in the north.', ...north },
      { he: 'ודמן טעון הזיה על הפרוכת ועל מזבח הזהב.', en: 'Their blood has to be sprinkled toward the paroches and on the golden Mizbeach.', say: 'Seven times toward the paroches, and once on each corner of the golden Mizbeach. It isn’t brought into the Kodesh Hakodashim.', game: 'The film shows it as the Kohen Gadol does it on Yom Kippur.', ...blood('veil1', 0, 1) },
      { he: 'מתנה אחת מהן מעכבת.', en: 'If one of these was left out, there is no kaparah.', ...blood('corners', .5, 1) },
      { he: 'שירי הדם היה שופך על יסוד מערבי של מזבח החיצון. אם לא נתן לא עכב.', en: 'The rest of the blood he poured on the western yesod of the outer Mizbeach. If he did not, it still counts.', ...blood('pour', 0, 1) },
      { he: 'אלו ואלו נשרפין בבית הדשן:', en: 'These and those are burned at the place of the ash.', say: 'Also the bull and the goat of Yom Kippur. This is outside Yerushalayim, where the ash of the Mizbeach is taken.', ...C('burn/fire', ...PYRE) },
    ],
    3: [
      { he: 'חטאות הצבור והיחיד. אלו הן חטאות הצבור. שעירי ראשי חדשים. ושל מועדות.', en: 'The chataos of the community and of one person. These are the chataos of the community: the goats of Rosh Chodesh and of the yamim tovim.', ...Z('list/tzibur', ...HERD) },
      { he: 'שחיטתן בצפון וקבול דמן בכלי שרת בצפון.', en: 'They are shechted in the north, and their blood is received in a holy vessel in the north.', ...bowl(chatas) },
      { he: 'ודמן טעון ארבע מתנות על ארבע קרנות.', en: 'Their blood has to be put four times, on the four corners.', say: 'On the horns at the top of the Mizbeach, with his finger.', ...Z('altar/four', ...TOP) },
      { he: 'כיצד. עלה בכבש ופנה לסובב. ובא לו לקרן דרומית מזרחית.', en: 'How? He went up the ramp, turned to the sovev, and came to the southeastern corner,', say: 'The sovev is the ledge that goes around the Mizbeach. All turns are to the right, so he comes to this corner first.', ...chatas('zerikah', 0, 1) },
      { he: 'מזרחית צפונית.', en: 'the northeastern,', ...chatas('corner1', 0, 1) },
      { he: 'צפונית מערבית.', en: 'the northwestern,', ...chatas('corner2', 0, 1) },
      { he: 'מערבית דרומית.', en: 'and the southwestern.', ...chatas('corner3', 0, 1) },
      { he: 'שירי הדם היה שופך על יסוד דרומית.', en: 'The rest of the blood he poured on the southern yesod.', say: 'This is the side that he meets first when he comes down the ramp.', ...chatas('shirayim', 0, 1) },
      { he: 'ונאכלין לפנים מן הקלעים.', en: 'They are eaten inside the hangings,', say: 'In the Mishkan hangings went around the courtyard. In the Beis Hamikdash it is the wall of the Azarah.', ...Z('map/in', ...COURT) },
      { he: 'לזכרי כהונה. בכל מאכל.', en: 'by male kohanim, prepared in any way,', say: 'Roasted, boiled or cooked. Only the pesach has to be roasted.', ...court },
      { he: 'ליום ולילה. עד חצות:', en: 'for a day and a night, until midnight.', say: LATE, ...late },
    ],
    4: [
      { he: 'העולה קדשי קדשים.', en: 'The olah is kodshei kodashim.', ...Z('list/olah', ...HERD) },
      { he: 'שחיטתה בצפון. וקבול דמה בכלי שרת בצפון.', en: 'It is shechted in the north, and its blood is received in a holy vessel in the north.', ...bowl(olah) },
      { he: 'ודמה טעון שתי מתנות שהן ארבע.', en: 'Its blood has to be put twice, which is four times.', say: 'He throws it from the bowl on two corners that face each other, the northeastern and the southwestern. On each the blood goes to both sides, so there is blood on all four sides of the Mizbeach (so the Rambam, Maaseh Hakorbanos 5:6).', ...two },
      { he: 'וטעונה הפשט ונתוח.', en: 'It has to be skinned and cut into its pieces,', ...olah('flay', 0, 1) },
      { he: 'וכליל לאישים:', en: 'and all of it goes to the fire.', ...olah('haktarah', 0, 1) },
    ],
    5: [
      { he: 'זבחי שלמי צבור ואשמות.', en: 'The shelamim of the community, and the ashamos.', say: 'The shelamim of the community are the two lambs of Shavuos.', ...Z('list/atzeres', ...HERD) },
      { he: 'אלו הן אשמות. אשם גזילות. אשם מעילות. אשם שפחה חרופה. אשם נזיר. אשם מצורע. אשם תלוי.', en: 'These are the ashamos: for robbery, for using what is hekdesh, for a shifchah charufah, of a nazir, of a metzora, and the asham of doubt.', say: 'For robbery: he swore falsely about somebody’s money. For a shifchah charufah: he was with a half-freed maidservant who is promised to a Hebrew servant. A nazir brings it when he became tamei from a dead person. The asham of doubt is for somebody who isn’t sure whether he did an aveirah for which one brings a chatas.', ...Z('list/asham', Y, [.6, 6.4, 14.6], [.3, 5.9, 13.6], [0, 2, 0]) },
      { he: 'שחיטתן בצפון וקבול דמן בכלי שרת בצפון.', en: 'They are shechted in the north, and their blood is received in a holy vessel in the north.', ...bowl(asham) },
      { he: 'ודמן טעון שתי מתנות שהן ארבע.', en: 'Their blood has to be put twice, which is four times.', ...asham('zerikah', 0, 1) },
      { he: 'ונאכלין לפנים מן הקלעים. לזכרי כהונה בכל מאכל.', en: 'They are eaten inside the hangings, by male kohanim, prepared in any way,', ...court },
      { he: 'ליום ולילה עד חצות:', en: 'for a day and a night, until midnight.', ...late },
    ],
    6: [
      { he: 'התודה ואיל נזיר קדשים קלים.', en: 'The todah and the ram of a nazir are kodashim kalim.', say: 'Kodashim of a lighter kind. The nazir brings his ram when his days are over.', ...Z('list/todah', ...HERD) },
      { he: 'שחיטתן בכל מקום בעזרה.', en: 'They are shechted anywhere in the Azarah,', ...all },
      { he: 'ודמן טעון שתי מתנות שהן ארבע.', en: 'and their blood has to be put twice, which is four times.', ...two },
      { he: 'ונאכלים בכל העיר לכל אדם בכל מאכל', en: 'They are eaten in the whole city, by anybody, prepared in any way,', say: 'The city is Yerushalayim. The owner eats, and whoever he invites, when they are tahor.', ...city },
      { he: 'ליום ולילה עד חצות.', en: 'for a day and a night, until midnight.', ...C('eat/night', ...CITY) },
      { he: 'המורם מהם. כיוצא בהם.', en: 'What is taken up from them is like them,', say: 'The part of the kohen. From a todah the chest and the thigh, and four of its loaves, one of each kind. From the ram of a nazir also the cooked foreleg, a loaf and a wafer. They are eaten in the same place and for the same time.', ...of('korban-todah')('tenufah', 0, 1) },
      { he: 'אלא שהמורם נאכל לכהנים לנשיהם ולבניהם ולעבדיהם:', en: 'except that this part is eaten by the kohanim, their wives, their children and their slaves.', game: 'The film doesn’t show the whole family.', ...kohen },
    ],
    7: [
      { he: 'שלמים קדשים קלים.', en: 'Shelamim are kodashim kalim.', ...Z('list/shelamim', ...HERD) },
      { he: 'שחיטתן בכל מקום בעזרה.', en: 'They are shechted anywhere in the Azarah,', ...all },
      { he: 'ודמן טעון שתי מתנות שהן ארבע.', en: 'and their blood has to be put twice, which is four times.', ...shelamim('zerikah2', 0, 1) },
      { he: 'ונאכלין בכל העיר לכל אדם בכל מאכל', en: 'They are eaten in the whole city, by anybody, prepared in any way,', ...city },
      { he: 'לשני ימים ולילה אחד.', en: 'for two days and the night between them.', say: 'The day of the shechitah, the night after it, and the next day until sunset (Rambam, Maaseh Hakorbanos 10:6).' },
      { he: 'המורם מהם. כיוצא בהן.', en: 'What is taken up from them is like them,', say: 'The chest and the thigh.', ...shelamim('tenufah', 0, 1) },
      { he: 'אלא שהמורם נאכל לכהנים לנשיהם ולבניהם ולעבדיהם.', en: 'except that this part is eaten by the kohanim, their wives, their children and their slaves.', game: 'The film doesn’t show the whole family.', ...kohen },
    ],
    8: [
      { he: 'הבכור. והמעשר. והפסח. קדשים קלים.', en: 'The firstborn animal, the maaser and the pesach are kodashim kalim.', say: 'Maaser here is every tenth of the animals that were born in the year.', ...Z('list/light', ...HERD) },
      { he: 'שחיטתן בכל מקום בעזרה.', en: 'They are shechted anywhere in the Azarah,', ...all },
      { he: 'ודמן טעון מתנה אחת. ובלבד שיתן כנגד היסוד.', en: 'and their blood has to be put once, but it has to be above the yesod.', say: 'So not on the southeastern corner. The yesod went along the north and the west, and only one amah into the east and the south (Middos 3:1).', ...Z('altar/one', ...TOP) },
      { he: 'שינה באכילתן.', en: 'They are different in how they are eaten.' },
      { he: 'הבכור נאכל לכהנים.', en: 'The firstborn is eaten by the kohanim,', ...C('eat/bechor', ...CITY) },
      { he: 'והמעשר לכל אדם.', en: 'and the maaser by anybody.', say: 'It isn’t written anywhere that the kohanim get a part of it.', ...city },
      { he: 'ונאכלין בכל העיר לכל אדם. בכל מאכל. לשני ימים ולילה אחד.', en: 'They are eaten in the whole city, by anybody, prepared in any way, for two days and the night between them.', say: 'Rashi doesn’t have the words “by anybody” here, because the firstborn is only for the kohanim. As printed, they can only mean the maaser.' },
      { he: 'הפסח אינו נאכל אלא בלילה.', en: 'The pesach is eaten only at night,', ...pesach('son', 0, .5) },
      { he: 'ואינו נאכל אלא עד חצות.', en: 'and only until midnight,', say: 'This mishnah follows Rabbi Elazar ben Azaryah, who holds that the Torah itself gives the pesach only until midnight. By Rabbi Akiva the Torah gives it the whole night (57b). The Rambam rules that midnight is a fence of the chachamim here too (Korban Pesach 8:15).', ...pesach('son', .5, 1) },
      { he: 'ואינו נאכל אלא למנויו.', en: 'and only by those who were counted in,', say: 'Those who joined for it before it was shechted.', ...pesach('hallel', 0, 1) },
      { he: 'ואינו נאכל אלא צלי:', en: 'and only roasted.', ...pesach('roast', .45, 1) },
    ],
  },
  6: {
    2: [
      { he: 'חטאת העוף היתה נעשית על קרן דרומית מערבית.', en: 'The chatas of a bird was done at the southwestern corner.', ...pair('hazaah', 0, 1) },
      { he: 'בכל מקום היתה כשרה. אלא זה היה מקומה.', en: 'It was kosher anywhere, but this was its place.', say: 'The melikah is kosher anywhere. This corner is the place for sprinkling its blood (Bartenura, from the Gemara).', ...pair('melikah', 0, 1) },
      { he: 'ושלשה דברים היתה אותה הקרן משמשת מלמטן. ושלשה מלמעלן.', en: 'And three things were done at this corner below, and three above.', say: 'Below and above the red line in the middle of the Mizbeach.', ...Z('corner/all', ...SW) },
      { he: 'מלמטן חטאת העוף. וההגשות. ושירי הדם.', en: 'Below: the chatas of a bird, the bringing near, and the rest of the blood.', say: 'A minchah is brought near to this corner before the kemitzah. And here they pour out what is left of the blood of a chatas of the outer Mizbeach. By the Rambam: of the olah, the asham and the shelamim as well (Maaseh Hakorbanos 7:10).', ...Z('corner/below', ...SW) },
      { he: 'מלמעלן. ניסוך המים והיין.', en: 'Above: the pouring of the water and the wine,', say: 'The water on Sukkos, and the wine every day.', ...wine('pour', 0, 1) },
      { he: 'ועולת העוף. כשהיא רבה במזרח:', en: 'and the olah of a bird, when there were too many in the east.', say: 'Its real place is the southeastern corner, near the place of the ash, where the crop is thrown. When many kohanim are busy there, one comes to this corner.', ...Z('corner/east', 'zev-altar', [38, 27, 62], [34, 25, 56], [8, 3, 18]) },
    ],
    3: [
      { he: 'כל העולים למזבח. עולין דרך ימין. ומקיפין ויורדין דרך שמאל.', en: 'All who go up to the Mizbeach go up on the right, go around, and come down on the left.', say: 'Up on the eastern side of the ramp, and down on the western side. This is for whoever has to go around, such as with the blood of a chatas, or to lay the wood.', ...Z('way/round', ...WAYS) },
      { he: 'חוץ מן העולה לשלשה דברים אלו. שהיו עולים. וחוזרים לעקב:', en: 'Except whoever goes up for these three things. They went up, and came back the way they came.', say: 'The water, the wine, and the olah of a bird at the southwestern corner. If he went all around with them, the smoke could spoil the water and the wine, and the bird could die from it.', game: 'The film shows him stepping back with his face to the Mizbeach, after the Rambam’s Peirush. Rashi and the Bartenura say only that he goes back the way he came.', ...Z('way/back', ...WAYS) },
    ],
    4: [
      { he: 'חטאת העוף כיצד היתה נעשית.', en: 'How was the chatas of a bird done?', ...pair('first', 0, 1) },
      { he: 'הי\' מולק את ראשה ממול ערפה ואינו מבדיל.', en: 'He did melikah on its head from the back of the neck, and does not separate it.', say: 'He cuts with his fingernail. This was one of the hard avodos in the Mikdash. The head stays on the body.', game: 'The film doesn’t show it from close up.', ...pair('melikah', 0, 1) },
      { he: 'ומזה מדמה על קיר המזבח.', en: 'He sprinkles from its blood on the wall of the Mizbeach.', say: 'Not from a vessel and not with his finger, but with the bird itself.', ...pair('hazaah', 0, 1) },
      { he: 'שירי הדם היה מתמצה על היסוד.', en: 'The rest of the blood was pressed out on the yesod.', say: 'He holds the bird against the wall and presses, and the blood runs down to the yesod.', ...pair('mitzui', 0, 1) },
      { he: 'אין למזבח אלא דמה. וכולה לכהנים:', en: 'The Mizbeach gets only its blood, and all of it is for the kohanim.', ...pair('give', 0, 1) },
    ],
    5: [
      { he: 'עולת העוף כיצד היתה נעשית.', en: 'How was the olah of a bird done?', ...bird('take', 0, 1) },
      { he: 'עלה בכבש ופנה לסובב. בא לו לקרן דרומית מזרחית.', en: 'He went up the ramp, turned to the sovev, and came to the southeastern corner.', say: 'Its blood is put on the upper half of the Mizbeach, so he stands on the sovev. For an animal it is the other way around: the chatas above and the olah below.', ...bird.look('up', [-38, 16, 76.5], [36, 20, 34], [31, 18, 30], [14, 6, 14]) },
      { he: 'היה מולק את ראשה ממול ערפה. ומבדיל.', en: 'He did melikah on its head from the back of the neck, and separates it,', ...bird('melikah', 0, 1) },
      { he: 'וממצה את דמה על קיר המזבח.', en: 'and presses out its blood on the wall of the Mizbeach.', ...bird('mitzui', 0, 1) },
      { he: 'נטל את הראש. והקיף בית מליקתו למזבח.', en: 'He took the head, and pressed the place of the melikah to the Mizbeach,', say: 'So that the blood of the head comes out as well.', ...bird('mitzui', .5, 1) },
      { he: 'וספגו במלח. וזרקו על גבי האישים.', en: 'dried it with salt, and threw it on the fire.', ...bird('head', .4, 1) },
      { he: 'בא לו לגוף והסיר את המוראה. ואת הנוצה. ואת בני מעים היוצאים עמה. והשליכן לבית הדשן.', en: 'He came to the body, and took out the crop, the feathers, and the innards that come out with it, and threw them to the place of the ash.', say: 'With the crop he takes the skin and the feathers over it. The place of the ash was on the east of the ramp, on the ground.', ...bird('crop', 0, 1) },
      { he: 'שיסע ולא הבדיל. ואם הבדיל כשר.', en: 'He split it, and did not separate it. If he did separate it, it is kosher.', say: 'Between the wings.', ...bird('split', 0, 1) },
      { he: 'וספגו במלח. וזרקו על גבי האישים:', en: 'He dried it with salt, and threw it on the fire.', ...bird('burn', 0, 1) },
    ],
  },
  9: {
    6: [
      { he: 'וכולם שפקעו מעל גבי המזבח לא יחזיר.', en: 'All these, if they flew off the Mizbeach, he does not put back.', say: 'What became pasul but stays on the Mizbeach once it is there, and bones and sinews which the fire has eaten. He doesn’t have to put them back.', ...Z('jump/bones', ...FALL) },
      { he: 'וכן גחלת שפקעה מעל גבי המזבח.', en: 'And so with a coal that flew off the Mizbeach.', ...Z('jump/coal', ...FALL) },
      { he: 'אברים שפקעו מעל גבי המזבח קודם לחצות. יחזיר. ומועלין בהן.', en: 'Limbs that flew off the Mizbeach before midnight he puts back, and there is me’ilah for them.', say: 'Whoever uses them has done me’ilah. The mishnah means limbs that the fire has made as hard as dry wood, but not yet into coal. Limbs that still have real meat are put back also after midnight.', ...Z('jump/before', ...FALL) },
      { he: 'לאחר חצות לא יחזיר. ואין מועלין בהן', en: 'After midnight he does not put them back, and there is no me’ilah for them.', say: 'From midnight on they count as burned, so their mitzvah is done.', ...Z('jump/after', ...FALL) },
    ],
  },
  10: {
    1: [
      { he: 'כל התדיר מחבירו. קודם את חבירו.', en: 'Whatever is more often than another comes before the other.', game: 'The film shows one lamb for each of them.', ...Z('order/9', ...ROW) },
      { he: 'התמידים קודמין למוספין.', en: 'The temidin come before the musafim.', say: 'Every day before Shabbos and the special days.', ...Z('order/0', ...ROW) },
      { he: 'מוספי שבת קודמין למוספי ראש חדש.', en: 'The musafim of Shabbos come before the musafim of Rosh Chodesh.', say: 'When Rosh Chodesh falls on Shabbos.', ...Z('order/1', ...ROW) },
      { he: 'מוספי ראש חדש קודמין למוספי ראש השנה.', en: 'The musafim of Rosh Chodesh come before the musafim of Rosh Hashanah.', say: 'Rosh Hashanah is always Rosh Chodesh too.', ...Z('order/2', ...ROW) },
      { he: 'שנאמר (במדבר כח, כג) מלבד עולת הבקר אשר לעולת התמיד תעשו את אלה:', en: 'As it says: “Besides the olah of the morning, which is the olah of the tamid, you shall do these” (Bamidbar 28:23).', say: 'The olah of the morning is the tamid, so why does it say so again? To give the reason: it comes first because it is every day.' },
    ],
  },
  11: {
    4: [
      { he: 'אחד הבגד.', en: 'A garment,', say: 'Blood of a chatas splashed on it, and it says “you shall wash it in a holy place” (Vayikra 6:20).', ...Z('wash/cloth', ...ONE) },
      { he: 'ואחד השק. ואחד העור. טעונין כבוס במקום קדוש.', en: 'sackcloth and leather too have to be washed in a holy place.', say: 'In the Azarah.', ...Z('wash/sack', ...ONE) },
      { he: 'ושבירת כלי חרס. במקום קדוש.', en: 'And breaking a clay vessel is in a holy place,', say: 'A clay vessel in which a chatas was cooked is broken (Vayikra 6:21). Rashi there: what it soaked up can’t be taken out. By the Rambam only a chatas needs this (Maaseh Hakorbanos 8:14).', ...Z('wash/clay', ...ONE) },
      { he: 'ומריקה ושטיפה בכלי נחשת במקום קדוש.', en: 'and scouring and rinsing a copper vessel is in a holy place.', say: 'Scouring with hot water and rinsing with cold (mishnah 7).', ...Z('wash/copper', ...ONE) },
      { he: 'זה חומר בחטאת מקדשי קדשים:', en: 'In this a chatas is stricter than other kodshei kodashim.', say: 'This means the washing of the garment (Rashi, Bartenura).', ...Z('wash/cloth', ...ONE) },
    ],
  },
  12: {
    5: [
      { he: 'פרים הנשרפים. ושעירים הנשרפים בזמן שהם נשרפין כמצותן. נשרפין בבית הדשן ומטמאין בגדים.', en: 'The bulls that are burned and the goats that are burned: when they are burned as their mitzvah is, they are burned at the place of the ash, and make garments tamei.', say: 'Whoever is busy with burning them has to wash his garments (Vayikra 16:28). The place is outside Yerushalayim.', ...C('burn/fire', ...PYRE) },
      { he: 'ואם אינן נשרפין כמצותן. נשרפין בבית הבירה. ואינם מטמאין בגדים:', en: 'And if they are not burned as their mitzvah is, they are burned at the birah, and do not make garments tamei.', say: 'When they became pasul. If it happened before they left the Azarah, they are burned in the Azarah. If it happened after that, on Har Habayis. So rules the Rambam (Maaseh Hakorbanos 7:3-4), and by him the place on Har Habayis is the one called birah.', game: 'The film shows only the Azarah.', ...Z('map/burn', ...COURT) },
    ],
    6: [
      { he: 'היו סובלין אותם במוטות.', en: 'They carried them on poles.', game: 'The gate and the wall in the film are only a picture. The animal is wrapped up.', ...Z('poles/first', ...POLES) },
      { he: 'יצאו הראשונים חוץ לחומת העזרה. והאחרונים לא יצאו.', en: 'If the first ones went out of the wall of the Azarah, and the last ones had not gone out,', ...Z('poles/first', Y, [5, 6, 10], [4.4, 5.4, 9], [.6, 3, 0]) },
      { he: 'הראשונים מטמאין בגדים. והאחרונים אינן מטמאין בגדים עד שיצאו.', en: 'the garments of the first ones become tamei, and those of the last ones do not, until they go out.' },
      { he: 'יצאו אלו ואלו. אלו ואלו מטמאין בגדים.', en: 'If both went out, the garments of both become tamei.', ...Z('poles/all', ...POLES) },
      { he: 'רבי שמעון אומר אלו ואלו. אינן מטמאין בגדים. עד שיצת האור ברובן.', en: 'Rabbi Shimon says: the garments of neither become tamei, until the fire has caught most of it.', say: 'The halacha isn’t like Rabbi Shimon.', ...C('burn/fire', ...PYRE) },
      { he: 'ניתך הבשר. אין השורף מטמא בגדים:', en: 'Once the meat has dissolved, whoever burns it does not make his garments tamei.', say: 'Rashi and the Bartenura: when the burning is finished. The Rambam rules: once it is ash (Parah Adumah 5:4).', ...C('burn/melted', ...PYRE) },
    ],
  },
  14: {
    4: [
      { he: 'עד שלא הוקם המשכן. היו הבמות מותרות. ועבודה בבכורות.', en: 'Before the Mishkan was put up, bamos were allowed, and the avodah was done by the firstborn.', say: 'A bamah is a mizbeach that somebody builds in a place of his own. The firstborn served at Har Sinai (Shemos 24:5).', game: 'What a bamah looked like isn’t said here. The film shows a small one of stones.', ...C('bamah/first', ...HILL) },
      { he: 'משהוקם המשכן. נאסרו הבמות', en: 'Once the Mishkan was put up, bamos were forbidden,', ...M('whole/midbar', ...WHOLE) },
      { he: 'ועבודה בכהנים.', en: 'and the avodah was done by the kohanim.', ...M('kohanim', ...SERVE) },
      { he: 'קדשי קדשים נאכלים לפנים מן הקלעים.', en: 'Kodshei kodashim are eaten inside the hangings,', ...M('court', ...IN) },
      { he: 'קדשים קלים בכל מחנה ישראל:', en: 'and kodashim kalim in the whole camp of Yisrael.', ...M('camp/camp', ...CAMP) },
    ],
    5: [
      { he: 'באו לגלגל והותרו הבמות.', en: 'They came to Gilgal, and bamos were allowed.', say: 'The Mishkan stood there for fourteen years, while they conquered and divided the land. Yisrael were spread all over the land and there was no camp any more.', ...M('whole/gilgal', ...WHOLE) },
      { he: 'קדשי קדשים נאכלים לפנים מן הקלעים.', en: 'Kodshei kodashim are eaten inside the hangings,', ...M('court', ...IN) },
      { he: 'קדשים קלים בכל מקום:', en: 'and kodashim kalim anywhere.', ...M('camp/any', ...CAMP) },
    ],
    6: [
      { he: 'באו לשילה נאסרו הבמות.', en: 'They came to Shilo, and bamos were forbidden.', ...C('bamah/shut', ...HILL) },
      { he: 'לא היה שם תקרה אלא בית של אבנים מלמטן. ויריעות מלמעלן.', en: 'There was no ceiling there, but a house of stones below, and curtains above.', say: 'In one pasuk it is called a house (Shmuel I 1:24), and in another the Mishkan of Shilo (Tehillim 78:60). It stood for 369 years.', game: 'Apart from the stone walls, the film leaves everything as it was in the midbar. That is a guess.', ...SH('whole/shilo', 'zev-mishkan', [16, 24, 30], [13, 21, 27], [-14, 4, 2]) },
      { he: 'והיא היתה מנוחה.', en: 'And this was the “rest”.', say: 'It says “for you have not yet come to the rest and to the inheritance” (Devarim 12:9). Rest is Shilo, where the Mishkan didn’t travel any more.' },
      { he: 'קדשי קדשים נאכלים לפנים מן הקלעים.', en: 'Kodshei kodashim are eaten inside the hangings,', ...SH('court', ...IN) },
      { he: 'קדשים קלים ומעשר שני בכל הרואה:', en: 'and kodashim kalim and maaser sheni wherever one sees it.', say: 'In every place from which Shilo can be seen.', ...SH('camp/seen', ...CAMP) },
    ],
    7: [
      { he: 'באו לנוב ולגבעון הותרו הבמות.', en: 'They came to Nov and to Givon, and bamos were allowed.', say: 'When Shilo was destroyed they came to Nov, and when Nov was destroyed, to Givon. Both together stood for 57 years.', ...C('bamah/open', ...HILL) },
      { he: 'קדשי קדשים נאכלים לפנים מן הקלעים.', en: 'Kodshei kodashim are eaten inside the hangings,', game: 'The Rambam’s Peirush: they set up the Ohel Moed of the midbar there. The film shows it so.', ...M('court', ...IN) },
      { he: 'קדשים קלים בכל ערי ישראל:', en: 'and kodashim kalim in all the cities of Yisrael.', say: 'The Bartenura: and maaser sheni as well. In the gemara this is the view of Rabbi Shimon. By Rabbi Yehudah it was eaten in Nov and in Givon (119a).', ...C('eat/all', ...CITY) },
    ],
    8: [
      { he: 'באו לירושלים. נאסרו הבמות. ולא היה להם עוד היתר.', en: 'They came to Yerushalayim. Bamos were forbidden, and were never allowed again.', game: 'The film shows Bayis Rishon.', ...R('named/yerushalayim', [-94, 16, 67.5], [150, 150, 190], [130, 130, 168], [0, 30, 0]) },
      { he: 'והיא היתה נחלה.', en: 'And this was the “inheritance”.', say: 'The second word in the pasuk about the rest and the inheritance.' },
      { he: 'קדשי קדשים נאכלים לפנים מן הקלעים.', en: 'Kodshei kodashim are eaten inside the hangings,', say: 'Here this is the wall of the Azarah.', ...court },
      { he: 'קדשים קלים ומעשר שני לפנים מן החומה:', en: 'and kodashim kalim and maaser sheni inside the wall.', say: 'The wall of Yerushalayim.', ...city },
    ],
  },
} };
