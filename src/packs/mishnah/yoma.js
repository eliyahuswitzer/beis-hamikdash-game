// Masechta Yoma. The Hebrew is the Vilna edition word for word (Mishnah, ed. Romm, Vilna 1913, public domain, as typed by Sefaria). tools/tests/mishnah.mjs compares it with the edition.
// That edition itself prints השם and ה׳ and never the Name, so nothing was changed. The English is our own.
// A mishnah is a list of lines: { he, en, say, game, ...what the film shows }, as src/engine/film.js describes it. A line that shows nothing new leaves the picture of the line before it.
//   say: a short explanation     game: where the game does otherwise than this mishnah, or can't show it
const SEED = 1;
// What a line shows, from one mission. of('yk-bull')('lots', 0, .5) is half of the scene of that step. of('yk-bull').look('lots', place, from, to, up) looks at a place while the step waits: `up` is how much higher than the place, or [east, up, south] from it.
const of = mission => { const at = (step, more) => ({ mission, seed: SEED, step, ...more }), f = (step, a, b) => at(step, { part: [a, b] }); f.look = (step, place, from, to, up = 0) => at(step, { view: { at: place, from, to, look: Array.isArray(up) ? up : [0, up, 0] } }); return f; };
const scene = of('yk-bull'), look = scene.look, blood = of('yk-blood'), goat = of('yk-goat'), lead = of('yk-lead'), end = of('yk-end');
const OUTSIDE = 'He is behind the paroches. The film stays outside.';
const ORDER = 'The order of the words is a machlokes. This mishnah says “avisi, pashati, chatasi”. The game follows the Rambam, who has “chatasi, avisi, pashati”.';
export default { name: 'Yoma', sefaria: 'Mishnah_Yoma', chapters: {
  3: {
    8: [
      { he: 'בא לו אצל פרו. ופרו היה עומד בין האולם ולמזבח.', en: 'He came to his bull. His bull was standing between the Ulam and the Mizbeach.', say: 'He has just changed into white linen. The bull is his own korban, a chatas for himself and his household.', ...look('viduy1', 'yk-bull', [30, 17, 20], [17, 9, 13]) },
      { he: 'ראשו לדרום ופניו למערב', en: 'Its head was to the south, and its face to the west.', say: 'It stands from north to south, and its head is turned to face the Heichal.', ...look('viduy1', 'yk-bull', [8, 4.5, 8], [5.5, 2.6, 7]) },
      { he: 'והכהן עומד במזרח ופניו למערב וסומך שתי ידיו עליו ומתודה.', en: 'The kohen stood in the east, facing west. He leaned both his hands on it and said viduy.', ...scene('viduy1', 0, .3) },
      { he: 'וכך היה אומר. אנא השם עויתי. פשעתי. חטאתי לפניך אני וביתי.', en: 'This is what he said: “Ana Hashem, I have done wrong, I have rebelled, I have sinned before You, I and my household.', say: 'He said the Name itself. We only write and say “Hashem”.', game: ORDER, ...scene('viduy1', .3, .42) },
      { he: "אנא השם. כפר נא לעונות. ולפשעים. ולחטאים. שעויתי. ושפשעתי. ושחטאתי לפניך אני וביתי. ככתוב בתורת משה עבדך (ויקרא טז, ל) כי ביום הזה יכפר עליכם וגו'.", en: 'Ana Hashem, please forgive the wrongs, the rebellions and the sins that I have done before You, I and my household. As it is written in the Torah of Moshe Your servant: “For on this day He will atone for you…”', ...scene('viduy1', .42, .51) },
      { he: 'והן עונין אחריו ברוך שם כבוד מלכותו לעולם ועד:', en: 'And they answer after him: “Baruch shem kevod malchuso le’olam va’ed.”', say: 'They fall on their faces when they hear the Name. This mishnah tells only what they say.', ...scene('viduy1', .51, 1) },
    ],
    9: [
      { he: 'בא לו למזרח העזרה לצפון המזבח.', en: 'He came to the east of the Azarah, to the north of the Mizbeach.', ...look('lots', 'yk-lots', [26, 20, -16], [15, 10, -12]) },
      { he: 'הסגן מימינו וראש בית אב משמאלו.', en: 'The segan was on his right, and the head of the beis av on his left.', say: 'The segan is the second to the Kohen Gadol. The beis av is the family of kohanim whose day it is.', ...look('lots', 'yk-lots', [6.5, 4.2, 0], [5, 3.2, 0], .8) },
      { he: 'ושם שני שעירים', en: 'Two goats were there,', ...look('lots', 'yk-lots', [-3.5, 5.5, 4.5], [-2.5, 4.2, 3.4]) },
      { he: 'וקלפי היתה שם. ובה שני גורלות', en: 'and a box was there, with two lots in it.', say: 'Kalpi is a box for drawing lots.', ...look('lots', 'yk-lots', [1.6, 2.2, 2.4], [1, 1.5, 1.7]) },
      { he: 'של אשכרוע היו. ועשאן בן גמלא של זהב. והיו מזכירין אותו לשבח:', en: 'They were of boxwood. Ben Gamla made them of gold, and he was remembered for praise.', say: 'Ben Gamla was a Kohen Gadol.', game: 'The lots in the game are the golden ones.' },
    ],
    10: [
      { he: 'בן קטין עשה שנים עשר דד לכיור שלא היו לו אלא שנים.', en: 'Ben Katin made twelve spouts for the Kiyor, which had had only two.', say: 'Now twelve kohanim could wash at the same time.', ...look('lots', 'kiyor', [4.6, 2.4, 4.2], [3.4, .9, 3.4]) },
      { he: 'ואף הוא עשה מוכני לכיור שלא יהיו מימיו נפסלין בלינה.', en: 'He also made a machine for the Kiyor, so that its water would not become pasul overnight.', say: 'Water that stays in a kli shares overnight becomes pasul. With the machine, the Kiyor could spend the night down in the water of a pit. It was a wheel (Yoma 37a).', ...look('lots', 'kiyor', [7, 4.5, 6], [8.5, 6, 7]) },
      { he: 'מונבז המלך היה עושה כל ידות הכלים של יום הכפורים של זהב.', en: 'King Munbaz made all the handles of the kelim of Yom Kippur of gold.', game: 'The kelim with their golden handles are not in the picture yet.', ...look('lots', 'fire', [34, 12, 30], [28, 9, 22]) },
      { he: 'הילני אמו עשתה נברשת של זהב על פתחו של היכל.', en: 'Helene, his mother, made a golden lamp over the entrance of the Heichal.', game: 'The entrance is shown, but the lamp is not made yet.', ...look('lots', 'heichalOut', [6, 6, 3], [3.5, 7, 0], [-9, 9, 0]) },
      { he: 'ואף היא עשתה טבלא של זהב. שפרשת סוטה כתובה עליה.', en: 'She also made a golden tablet, with the parshah of sotah written on it.', say: 'So the kohen who wrote a scroll for a sotah could look at it, and didn’t need to bring a sefer Torah.', game: 'The tablet is not in the picture yet.' },
      { he: 'נקנור נעשו נסים לדלתותיו. והיו מזכירין אותו לשבח:', en: 'Nikanor: miracles happened to his doors, and he was remembered for praise.', say: 'He brought the doors by sea from Alexandria. In a storm one of them was thrown overboard, and it came up again at the shore of Akko (Yoma 38a).', ...look('lots', [0, 0, 67.5], [62, 16, 9], [44, 13, 3], 10) },
    ],
    11: [
      { he: 'ואלו לגנאי', en: 'And these were remembered for blame:', ...look('lots', 'fire', [70, 45, 45], [58, 36, 38]) },
      { he: 'של בית גרמו. לא רצו ללמד על מעשה לחם הפנים.', en: 'The family of Garmu did not want to teach how to make the lechem hapanim.', say: 'They gave a reason: they knew that the Beis Hamikdash would be destroyed, and were afraid that somebody unworthy would learn it and use it for avodah zarah (Yoma 38a).', ...look('lots', 'innerAltar', [.5, 3.4, -1], [-1.5, 2.6, -2.6], [-6.5, 0, -7]) },
      { he: 'של בית אבטינס לא רצו ללמד על מעשה הקטורת.', en: 'The family of Avtinas did not want to teach how to make the ketores.', say: 'Their smoke went up as straight as a stick, and other craftsmen could not do that. They gave the same reason as Garmu (Yoma 38a).', ...look('lots', 'innerAltar', [5.5, 3.2, 3.4], [4, 2.2, 2.4]) },
      { he: 'הגרוס בן לוי היה יודע פרק בשיר. ולא רצה ללמד.', en: 'Hugras ben Levi knew a special way of singing, and did not want to teach it.', say: 'He sang from the duchan, where the Leviim stand.', ...look('lots', 'courtYisrael', [-13, 6, 24], [-12.5, 4.4, 18], [-6, 1.5, 0]) },
      { he: 'בן קמצר לא רצה ללמד על מעשה הכתב.', en: 'Ben Kamtzar did not want to teach his way of writing.', say: 'He held four pens between his fingers, and wrote a word of four letters at once (Yoma 38b).', game: 'This is told and not shown, on purpose.' },
      { he: 'על הראשונים נאמר זכר צדיק לברכה. ועל אלו נאמר ושם רשעים ירקב:', en: 'Of the first ones it is said: “The memory of a tzaddik is for a blessing.” And of these it is said: “and the name of the wicked will rot.”', say: 'Both halves are one pasuk, Mishlei 10:7.', ...look('lots', 'fire', [50, 30, 34], [66, 42, 44]) },
    ],
  },
  4: {
    1: [
      { he: 'טרף בקלפי', en: 'He put his hands quickly into the box,', say: 'Quickly, so that he can’t feel which lot is which.', ...scene('lots', 0, .5) },
      { he: 'והעלה שני גורלות.', en: 'and brought up two lots.', ...scene('lots', .5, 1) },
      { he: 'אחד כתוב עליו לשם. ואחד כתוב עליו לעזאזל.', en: 'On one was written “for Hashem”, and on the other “for Azazel”.', say: 'The one goat will be a chatas, and the other will be sent to the desert.', game: 'The writing on the lots is not shown, on purpose.', ...scene('raise', 0, .1) },
      { he: 'הסגן בימינו. וראש בית אב משמאלו.', en: 'The segan was on his right, and the head of the beis av on his left.', ...look('raise', 'yk-lots', [6.5, 4.2, 0], [5, 3.2, 0], .8) },
      { he: 'אם של שם עלה בימינו הסגן אומר לו אישי כהן גדול הגבה ימינך.', en: 'If the one for Hashem came up in his right hand, the segan says to him: “My master, Kohen Gadol, raise your right hand!”', ...scene('raise', 0, .28) },
      { he: 'ואם של שם עלה בשמאלו. ראש בית אב אומר לו אישי כהן גדול הגבה שמאלך.', en: 'And if the one for Hashem came up in his left hand, the head of the beis av says to him: “My master, Kohen Gadol, raise your left hand!”', game: 'In this film it comes up in his right hand. When you play it yourself, it can be either one.' },
      { he: "נתנו על שני השעירים ואומר לה' חטאת.", en: 'He put them on the two goats, and said: “For Hashem, a chatas.”', game: 'The scene shows him saying it. Putting the lots on the goats is not shown yet.', ...scene('raise', .28, .55) },
      { he: "ר' ישמעאל אומר לא היה צריך לומר חטאת אלא לה'.", en: 'Rabbi Yishmael says: he did not need to say “a chatas”, only “for Hashem”.', game: 'The game follows the first opinion, as the Rambam does.' },
      { he: 'והן עונין אחריו ברוך שם כבוד מלכותו לעולם ועד:', en: 'And they answer after him: “Baruch shem kevod malchuso le’olam va’ed.”', ...scene('raise', .55, 1) },
    ],
    2: [
      { he: 'קשר לשון של זהורית בראש שעיר המשתלח', en: 'He tied a strip of red wool on the head of the goat that is sent away,', ...scene('wool', 0, 1) },
      { he: 'והעמידו כנגד בית שלוחו', en: 'and stood it facing the place from which it will be sent,', say: 'Toward the gate by which it will leave.', ...look('viduy2', 'yk-azazel', [-7, 4.4, 5], [-5.4, 3, 4]) },
      { he: 'ולנשחט כנגד בית שחיטתו.', en: 'and the one to be shechted, at the place of its shechitah.', say: 'The Gemara asks what this is about, and answers: about tying. This goat has wool too, tied at the place of shechitah, the neck, so that the goats don’t get mixed up (Yoma 41b, with Rashi).', game: 'The wool on this goat is not in the picture yet.', ...look('viduy2', 'yk-goat', [6, 4, 6], [4.6, 2.8, 4.8]) },
      { he: 'בא לו אצל פרו שנייה. וסומך שתי ידיו עליו ומתודה.', en: 'He came to his bull a second time, leaned both his hands on it, and said viduy.', ...scene('viduy2', 0, .3) },
      { he: 'וכך היה אומר. אנא השם. עויתי. פשעתי. חטאתי לפניך אני וביתי. ובני אהרן עם קדושך.', en: 'This is what he said: “Ana Hashem, I have done wrong, I have rebelled, I have sinned before You, I and my household and the sons of Aharon, Your holy people.', say: 'The first viduy was for himself and his household. Now he adds all the kohanim.', game: ORDER, ...scene('viduy2', .3, .42) },
      { he: "אנא השם. כפר נא לעונות. ולפשעים. ולחטאים. שעויתי. ושפשעתי. ושחטאתי לפניך אני וביתי. ובני אהרן עם קדושך. ככתוב בתורת משה עבדך (ויקרא טז, ל) כי ביום הזה יכפר עליכם לטהר אתכם מכל חטאתיכם לפני ה' תטהרו", en: 'Ana Hashem, please forgive the wrongs, the rebellions and the sins that I have done before You, I and my household and the sons of Aharon, Your holy people. As it is written in the Torah of Moshe Your servant: “For on this day He will atone for you, to purify you; from all your sins you will be pure before Hashem.”', ...scene('viduy2', .42, .51) },
      { he: 'והן עונין אחריו ברוך שם כבוד מלכותו לעולם ועד:', en: 'And they answer after him: “Baruch shem kevod malchuso le’olam va’ed.”', ...scene('viduy2', .51, 1) },
    ],
    3: [
      { he: 'שחטו וקבל במזרק את דמו.', en: 'He shechted it and received its blood in a mizrak.', say: 'A mizrak is the bowl for the blood.', ...scene('dam', 0, 1) },
      { he: 'ונתנו למי שהוא ממרס בו על הרובד הרביעי שבהיכל כדי שלא יקרוש', en: 'He gave it to the one who stirs it on the fourth terrace of the Heichal, so that it would not thicken.', say: 'The blood has to wait, because the ketores comes first.', game: 'The words “of the Heichal” can’t mean inside, because nobody may be in there during the ketores. The Rambam writes “of the Heichal, on the outside”, and that is what you see.', ...scene('give', 0, 1) },
      { he: 'נטל מחתה ועלה לראש המזבח.', en: 'He took a pan, and went up to the top of the Mizbeach.', ...look('coals', 'fire', [16, 9, 20], [9, 5, 12]) },
      { he: 'ופנה גחלים אילך ואילך. וחותה מן המעוכלות הפנימיות.', en: 'He moved the coals to this side and that, and scooped from the inner ones that had burned through.', say: 'The Rambam adds from which side: near the west, “from before Hashem”.', ...scene('coals', 0, 1) },
      { he: 'וירד והניחה על הרובד הרביעי שבעזרה:', en: 'He came down, and put it on the fourth terrace in the Azarah.', game: 'Putting the pan down is not shown yet. Here you see the place.', ...look('in', 'yk-stirAt', [16, 7, 10], [11, 4.6, 7]) },
    ],
  },
  5: {
    1: [
      { he: 'הוציאו לו את הכף ואת המחתה.', en: 'They brought out to him the kaf and the pan.', say: 'The kaf is a spoon for the ketores. In the pan are the coals that he scooped before.', ...look('in', 'yk-paroches', [3.4, 1, 7], [3.2, .7, 5], [2.8, -.4, 0]) },
      { he: 'וחפן מלא חפניו. ונתן לתוך הכף.', en: 'He filled both his hands, and put it into the kaf.', say: 'He fills his hands with the ketores of this day, which is ground finer than on other days.', game: 'The film doesn’t show him filling his hands yet.' },
      { he: 'הגדול לפי גדלו. והקטן לפי קטנו. וכך היתה מדתה.', en: 'A man with large hands by his size, and a man with small hands by his. That was its measure.' },
      { he: 'נטל את המחתה בימינו. ואת הכף בשמאלו.', en: 'He took the pan in his right hand, and the kaf in his left.', say: 'The ketores is the main thing, and should be in the right hand. But the pan is heavy and hot (Rambam, Avodas Yom Hakippurim 4:1).' },
      { he: 'היה מהלך בהיכל עד שמגיע לבין שתי הפרוכת המבדילות בין הקדש ובין קדש הקדשים. וביניהן אמה.', en: 'He walked through the Heichal until he came between the two curtains that divide the Kodesh from the Kodesh Hakodashim, with one amah between them.', ...look('in', 'yk-paroches', [40, 5, 1.6], [16, 3.4, 1.6], [0, .6, 1.6]) },
      { he: "ר' יוסי אומר לא היתה שם אלא פרוכת אחת בלבד. שנאמר (שמות כו, לג) והבדילה הפרוכת לכם בין הקדש ובין קדש הקדשים.", en: 'Rabbi Yose says: there was only one curtain there, because it says: “and the paroches will divide for you between the Kodesh and the Kodesh Hakodashim.”', game: 'The film looks from the Heichal, so you see only the outer side. It doesn’t decide between the two opinions.' },
      { he: 'החיצונה היתה פרופה מן הדרום והפנימית מן הצפון', en: 'The outer one was folded open at the south, and the inner one at the north.', say: 'So nobody could see in, even where the curtains were open.', game: 'The folded edge is not in the picture yet.', ...look('in', 'yk-paroches', [13, 2.6, 3], [9, 2, 6], [0, .4, 8]) },
      { he: 'מהלך ביניהן עד שמגיע לצפון. הגיע לצפון. הופך פניו לדרום. מהלך לשמאלו עם הפרוכת עד שהוא מגיע לארון', en: 'He walks between them until he comes to the north. At the north he turns his face to the south, and walks with the curtain on his left until he comes to the Aron.', game: 'From here only the text tells what happens. The film stays outside the paroches, because the Kodesh Hakodashim is never shown.', ...end('fetch', 0, .14) },
      { he: 'הגיע לארון. נותן את המחתה בין שני הבדים', en: 'He came to the Aron, and puts the pan between the two poles.', say: 'In the second Beis Hamikdash there was no Aron, and he put it on the stone there, the even hashesiyah. The next mishnah tells about it.', ...end('fetch', .14, .3) },
      { he: 'צבר את הקטורת על גבי גחלים. ונתמלא כל הבית כולו עשן', en: 'He heaped the ketores on the coals, and the whole house filled with smoke.', ...end('fetch', .3, .5) },
      { he: 'יצא ובא לו בדרך בית כניסתו', en: 'He went out, the same way that he had come in.', say: 'He walks backward, slowly, with his face to the holy (Rambam 4:1).', ...scene('daven', 0, .08) },
      { he: 'ומתפלל תפלה קצרה בבית החיצון', en: 'He says a short tefillah in the outer house,', say: 'The outer house is the Heichal. The words that you see are from the tefillah as the Rambam has it.', ...scene('daven', .08, 1) },
      { he: 'ולא היה מאריך בתפלתו. שלא להבעית את ישראל:', en: 'and he did not make it long, so as not to frighten Yisrael.', say: 'If he stayed in, they would think that he had died there (Rambam 4:1).', ...look('leave', 'heichalOut', [48, 9, 16], [30, 5, 8], 3) },
    ],
    3: [
      { he: 'נטל את הדם ממי שהיה ממרס בו.', en: 'He took the blood from the one who was stirring it.', say: 'This is the blood of his own bull, which has been stirred since before the ketores.', ...blood('take', 0, 1) },
      { he: 'נכנס למקום שנכנס. ועמד במקום שעמד.', en: 'He went in to the place where he had gone in, and stood in the place where he had stood.', say: 'That is, in the Kodesh Hakodashim, where he offered the ketores.', ...blood.look('inside1', 'yk-paroches', [15, 4, 6], [9, 2.4, 4], -.2) },
      { he: 'והזה ממנו אחת למעלה ושבע למטה.', en: 'He sprinkled from it once upward and seven times downward.', game: OUTSIDE, ...blood('inside1', 0, .16) },
      { he: 'ולא היה מתכוין להזות לא למעלה. ולא למטה. אלא כמצליף', en: 'He did not aim to sprinkle up or down, but moved like someone who whips.', say: 'Rav Yehuda showed how, with his hand (Yoma 54b).' },
      { he: 'וכך היה מונה. אחת. אחת ואחת. אחת ושתים. אחת ושלש. אחת וארבע. אחת וחמש. אחת ושש. אחת ושבע.', en: 'And this is how he counted: one; one and one; one and two; one and three; one and four; one and five; one and six; one and seven.', say: 'He says the first one again each time, so that he doesn’t count it as one of the seven by mistake (Rambam 3:5).', ...blood('inside1', .16, .93) },
      { he: 'יצא והניחו על כן הזהב שבהיכל:', en: 'He came out, and put it on the golden stand in the Heichal.', ...blood('stand1', 0, 1) },
    ],
    4: [
      { he: 'הביאו לו את השעיר.', en: 'They brought him the goat.', say: 'This is the goat whose lot said “for Hashem”.', ...blood.look('goat', 'yk-goat', [8, 4.6, 7], [5, 3, 5]) },
      { he: 'שחטו וקבל במזרק את דמו.', en: 'He shechted it and received its blood in a mizrak.', ...blood('goat', 0, 1) },
      { he: 'נכנס למקום שנכנס ועמד במקום שעמד והזה ממנו אחת למעלה. ושבע למטה. ולא היה מתכוין להזות. לא למעלה ולא למטה. אלא כמצליף', en: 'He went in to the place where he had gone in, stood where he had stood, and sprinkled from it once upward and seven times downward. He did not aim to sprinkle up or down, but moved like someone who whips.', game: OUTSIDE, ...blood('inside2', 0, .16) },
      { he: "וכך היה מונה אחת. אחת ואחת. אחת ושתים וכו'.", en: 'And this is how he counted: one; one and one; one and two, and so on.', ...blood('inside2', .16, .93) },
      { he: 'יצא והניחו על כן השני שהיה בהיכל.', en: 'He came out, and put it on the second stand in the Heichal.', ...blood('stand2', 0, 1) },
      { he: 'רבי יהודה אומר לא היה שם אלא כן אחד בלבד.', en: 'Rabbi Yehuda says: there was only one stand there.', game: 'There are two stands in the film, as the first opinion and the Rambam say.' },
      { he: "נטל דם הפר. והניח דם השעיר והזה ממנו על הפרוכת. שכנגד הארון מבחוץ. אחת למעלה ושבע למטה. ולא היה מתכוין וכו'. וכך היה מונה וכו'.", en: 'He took the bull’s blood and put down the goat’s, and sprinkled from it on the curtain opposite the Aron, from outside, once upward and seven times downward. He did not aim, and so on, and this is how he counted, and so on.', ...blood('veil1', 0, 1) },
      { he: 'נטל דם השעיר. והניח דם הפר.', en: 'He took the goat’s blood and put down the bull’s,', ...blood('swap', 0, 1) },
      { he: "והזה ממנו על הפרוכת שכנגד הארון מבחוץ. אחת למעלה ושבע למטה וכו'.", en: 'and sprinkled from it on the curtain opposite the Aron, from outside, once upward and seven times downward, and so on.', say: 'That makes 32 hazayos: eight, four times.', ...blood('veil2', 0, 1) },
      { he: 'עירה דם הפר לתוך דם השעיר.', en: 'He poured the bull’s blood into the goat’s blood,', ...blood('mix', 0, .5) },
      { he: 'ונתן את המלא בריקן:', en: 'and put the full one back into the empty one.', say: 'So that the two mix well (Rambam 4:2).', ...blood('mix', .5, 1) },
    ],
    5: [
      { he: 'ויצא אל המזבח אשר לפני ה\' זה מזבח הזהב.', en: '“And he will go out to the Mizbeach that is before Hashem”: that is the golden Mizbeach.', say: 'The pasuk is Vayikra 16:18.', ...blood.look('corners', 'yk-gold', [9, 4.4, 6], [5, 2.8, 4]) },
      { he: 'התחיל מחטא ויורד', en: 'He began to put the blood on its corners, going downward.' },
      { he: 'מהיכן הוא מתחיל. מקרן מזרחית צפונית. צפונית מערבית.', en: 'Where does he begin? At the northeast corner, then the northwest,', ...blood('corners', 0, .5) },
      { he: 'מערבית דרומית. דרומית מזרחית.', en: 'the southwest, and the southeast.', ...blood('corners', .5, 1) },
      { he: 'מקום שהוא מתחיל בחטאת על מזבח החיצון משם היה גומר על מזבח הפנימי.', en: 'The place where he begins with a chatas on the outer Mizbeach is where he finished on the inner one.', say: 'On the outer Mizbeach the blood of a chatas begins at the southeast.', ...blood.look('top', 'yk-gold', [5, 3.4, 5], [3.4, 2, 3.6]) },
      { he: "ר' אליעזר אומר במקומו היה עומד ומחטא", en: 'Rabbi Eliezer says: he stood in his place and put on the blood.', say: 'The golden Mizbeach is only one amah wide, so he could reach every corner.', game: 'In the film he goes around it, as the first opinion and the Rambam say.' },
      { he: 'ועל כולן היה נותן מלמטה למעלה. חוץ מזו שהיתה לפניו שעליה היה נותן מלמעלה למטה:', en: 'On all of them he put it from below upward, except the one that was in front of him, where he put it from above downward.', say: 'So that his clothes would not get dirty (Rambam 4:2).', ...blood('corners', .75, 1) },
    ],
    6: [
      { he: 'הזה על טהרו של מזבח שבע פעמים', en: 'He sprinkled on the clear part of the Mizbeach seven times.', say: 'He moves the coals and the ash aside until the gold shows, and sprinkles there (Rambam 4:2). The Gemara also has an explanation that it means the middle (Yoma 59a).', ...blood('top', 0, 1) },
      { he: 'ושירי הדם היה שופך על יסוד מערבי של מזבח החיצון.', en: 'He poured what was left of the blood on the western yesod of the outer Mizbeach.', say: 'With the four corners and these seven, there were 43 hazayos in all.', ...blood('pour', 0, 1) },
      { he: 'ושל מזבח החיצון היה שופך על יסוד דרומי.', en: 'And what was left from the outer Mizbeach, he poured on the southern yesod.', say: 'This is about every chatas whose blood goes on the outer Mizbeach.', ...blood.look('pour', 'yesod', [-9, 6, 12], [-6, 4, 8]) },
      { he: 'אלו ואלו מתערבין באמה. ויוצאין לנחל קדרון', en: 'These and those mix in the channel, and go out to Nachal Kidron.', say: 'The channel is the amah, which carries water through the Azarah.', game: 'The channel and the valley are not shown.' },
      { he: 'ונמכרין לגננין לזבל ומועלין בהן:', en: 'They are sold to gardeners as fertilizer, and me’ilah applies to them.', say: 'Me’ilah is using something of hekdesh for oneself. So nobody may take it without paying.' },
    ],
  },
  6: {
    2: [
      { he: 'בא לו אצל שעיר המשתלח. וסומך שתי ידיו עליו ומתוודה.', en: 'He came to the goat that is sent away, leaned both his hands on it, and said viduy.', ...goat('viduy3', 0, .3) },
      { he: 'וכך היה אומר. אנא השם. עוו פשעו חטאו לפניך עמך בית ישראל.', en: 'This is what he said: “Ana Hashem, they have done wrong, they have rebelled, they have sinned before You, Your people, the house of Yisrael.', say: 'The first two viduyim were for himself, his household and the kohanim. This one is for all of Yisrael.', game: 'The game follows the Rambam, who begins with “chatu”.', ...goat('viduy3', .3, .42) },
      { he: "אנא בשם. כפר נא לעונות. ולפשעים. ולחטאים. שעוו. ושפשעו. ושחטאו. לפניך עמך בית ישראל. ככתוב בתורת משה עבדך לאמר (ויקרא טז, ל) כי ביום הזה יכפר עליכם לטהר אתכם מכל חטאתיכם לפני ה' תטהרו.", en: 'Ana Hashem, please forgive the wrongs, the rebellions and the sins that Your people, the house of Yisrael, have done before You. As it is written in the Torah of Moshe Your servant: “For on this day He will atone for you, to purify you; from all your sins you will be pure before Hashem.”', ...goat('viduy3', .42, .51) },
      { he: 'והכהנים והעם העומדים בעזרה. כשהיו שומעים שם המפורש שהוא יוצא מפי כהן גדול היו כורעים ומשתחוים. ונופלים על פניהם.', en: 'When the kohanim and the people who stood in the Azarah heard the Name come from the mouth of the Kohen Gadol, they knelt, bowed, and fell on their faces.', ...goat('viduy3', .51, .72) },
      { he: 'ואומרים ברוך שם כבוד מלכותו לעולם ועד:', en: 'And they said: “Baruch shem kevod malchuso le’olam va’ed.”', ...goat('viduy3', .72, 1) },
    ],
    3: [
      { he: 'מסרו למי שהיה מוליכו.', en: 'He gave it to the one who was to lead it.', say: 'A man who was prepared for it ahead of time (Vayikra 16:21).', ...goat('send', 0, 1) },
      { he: 'הכל כשרין להוליכו. אלא שעשו הכהנים גדולים קבע ולא היו מניחין את ישראל להוליכו.', en: 'Everybody is kasher to lead it. But the Kohanim Gedolim made it a fixed rule, and did not let a Yisrael lead it.', game: 'The man in the film is a kohen.', ...goat.look('send', 'yk-ishAt', [6, 4, 6], [4, 3.2, 4], 2.4) },
      { he: 'אמר רבי יוסי מעשה והוליכו ערסלא. וישראל היה:', en: 'Rabbi Yose said: it happened that Arsela led it, and he was a Yisrael.' },
    ],
    4: [
      { he: 'וכבש עשו לו מפני הבבליים.', en: 'They made a raised way for him, because of the Bavliyim.', say: 'The Gemara says that these were really people from Alexandria (Yoma 66b).', game: 'How it looked and how long it was is our guess.', ...lead.look('gate', 'yk-gate', [70, 26, 34], [44, 13, 20], [16, 2, 0]) },
      { he: 'שהיו מתלשים בשערו ואומרים לו טול וצא טול וצא.', en: 'They used to pull at his hair and tell him: “Take it and go! Take it and go!”', ...lead('push', 0, 1) },
      { he: 'מיקירי ירושלם היו מלוין אותו עד סוכה הראשונה.', en: 'Some of the important people of Yerushalayim went with him to the first booth.', ...lead.look('one', 'yk-b0At', [-22, 9, -12], [-14, 5, -8], 2) },
      { he: 'עשר סוכות מירושלם ועד צוק. תשעים ריס. שבעה ומחצה לכל מיל:', en: 'There were ten booths from Yerushalayim to the cliff, ninety ris, with seven and a half to every mil.', say: 'Ninety ris are twelve mil.', game: 'The film has all ten booths, but a much shorter way.', ...lead.look('one', 'yk-b0At', [-20, 50, -50], [40, 80, -30], [110, 0, 90]) },
    ],
    5: [
      { he: 'על כל סוכה וסוכה אומרים לו הרי מזון והרי מים', en: 'At every booth they say to him: “Here is food, and here is water.”', say: 'Nobody ever needed it. But a man who has bread in his basket isn’t like a man who has none (Yoma 67a).', ...lead('one', 0, 1) },
      { he: 'ומלוין אותו מסוכה לסוכה.', en: 'And they go with him from booth to booth,', ...lead.look('b5', 'yk-by4', [13, 8, -15], [9, 5, -11], 2) },
      { he: 'חוץ מאחרונה שבהן. שאינו מגיע עמו לצוק אלא עומד מרחוק ורואה את מעשיו:', en: 'except from the last of them. That one does not come with him to the cliff, but stands far off and sees what he does.', ...lead('two', 0, 1) },
    ],
    6: [
      { he: 'מה היה עושה. חולק לשון של זהורית. חציו קשר בסלע. וחציו קשר בין שתי קרניו.', en: 'What did he do? He divided the strip of red wool. Half he tied to the rock, and half he tied between its horns.', say: 'If all of it were on the rock, he might see it turn white, be satisfied, and not finish the mitzvah (Yoma 67a).', ...lead('wool', 0, .5) },
      { he: 'ודחפו לאחוריו. והוא מתגלגל ויורד ולא היה מגיע לחצי ההר עד שנעשה אברים אברים.', en: 'He pushed it backward, and it rolled down, and before it came halfway down the mountain it was in pieces.', game: 'This is told and not shown, on purpose.', ...lead('wool', .5, 1) },
      { he: 'בא וישב לו תחת סוכה אחרונה עד שתחשך', en: 'He came and sat under the last booth until dark.', ...lead.look('dark', 'yk-lastSeat', [-12, 5, -14], [-8, 3.4, -10], 2) },
      { he: "ומאימתי מטמא בגדים. משיצא חוץ לחומת ירושלם. ר' שמעון אומר משעת דחייתו לצוק:", en: 'And from when does it make clothes tamei? From when he goes out of the wall of Yerushalayim. Rabbi Shimon says: from the time that he pushes it off the cliff.', say: 'The man who leads the goat becomes tamei, and so do the clothes that he wears (Vayikra 16:26).' },
    ],
    7: [
      { he: 'בא לו אצל פר ושעיר הנשרפין. קרען והוציא את אימוריהן. נתנן במגיס. והקטירן על גבי המזבח.', en: 'He came to the bull and the goat that are burned. He cut them open and took out their eimurim, put them in a bowl, and burned them on the Mizbeach.', say: 'Eimurim are the parts that go on the Mizbeach. These are the bull and the goat whose blood he brought inside.', game: 'The film shows the Mizbeach, and not the cutting. By the Rambam the eimurim are burned later, after he puts on the golden garments (4:2).', ...goat.look('wait', 'fire', [22, 13, 24], [14, 8, 16]) },
      { he: 'קלען במקלעות והוציאן לבית השריפה', en: 'He braided them together, and had them taken out to the place of burning.', say: 'The meat is left on the skin and the large pieces are joined like a braid (Yoma 67b, Rambam 3:7).', game: 'You see the gates to the east. The place of burning, outside the city, is not in the game yet.', ...goat.look('wait', 'nikanorOut', [-30, 9, 0], [-20, 6, 0], [30, 2, 0]) },
      { he: "ומאימתי מטמאין בגדים משיצאו חוץ לחומת העזרה. ר' שמעון אומר משיצית האור ברובן:", en: 'And from when do they make clothes tamei? From when they go out of the wall of the Azarah. Rabbi Shimon says: from when the fire has caught most of them.' },
    ],
    8: [
      { he: 'אמרו לו לכהן גדול. הגיע שעיר למדבר', en: 'They said to the Kohen Gadol: “The goat has reached the desert.”', ...goat.look('wait', 'yk-azazel', [9, 5, 8], [6, 3.6, 5], 1) },
      { he: 'ומניין היו יודעין שהגיע שעיר למדבר. דרכיות היו עושין ומניפין בסודרין. ויודעין שהגיע שעיר למדבר.', en: 'And how did they know that the goat had reached the desert? They made lookout posts and waved scarves, and so they knew that the goat had reached the desert.', ...lead('signal', 0, 1) },
      { he: "אמר ר' יהודה והלא סימן גדול היה להם. מירושלים ועד בית חדודו שלשה מילין. הולכין מיל. וחוזרין מיל. ושוהין כדי מיל. ויודעין שהגיע שעיר למדבר.", en: 'Rabbi Yehuda said: but they had a great sign! From Yerushalayim to Beis Chadudo is three mil. They go a mil, come back a mil, and wait the time of a mil, and know that the goat has reached the desert.', say: 'By Rabbi Yehuda the mitzvah is done as soon as the goat reaches the desert (Yoma 68b).', ...lead.look('signal', 'yk-edge', [16, 16, 14], [10, 12, 9], [-60, -2, 0]) },
      { he: "ר' ישמעאל אומר והלא סימן אחר היה להם. לשון של זהורית היה קשור על פתחו של היכל. וכשהגיע שעיר למדבר. היה הלשון מלבין שנאמר (ישעיה א, יח) אם יהיו חטאיכם כשנים כשלג ילבינו:", en: 'Rabbi Yishmael says: but they had another sign! A strip of red wool was tied on the entrance of the Heichal, and when the goat reached the desert the strip turned white, as it says: “If your sins are like scarlet, they will become white as snow.”', game: 'You see the entrance. The wool on it is not in the picture yet.', ...goat.look('wait', 'heichalOut', [6, 6, 3], [3.5, 7, 0], [-9, 9, 0]) },
    ],
  },
  7: {
    1: [
      { he: 'בא לו כהן גדול לקרות אם רצה לקרות בבגדי בוץ קורא ואם לא קורא באצטלית לבן משלו', en: 'The Kohen Gadol came to read. If he wanted to read in the linen garments, he reads in them. If not, he reads in a white robe of his own.', say: 'Reading is not an avodah, so he doesn’t need the garments of kehunah for it.', game: 'In the film he wears the linen garments.', ...goat.look('sefer', 'yk-read', [20, 8, 12], [12, 5, 8], 2) },
      { he: 'חזן הכנסת נוטל ספר תורה ונותנו לראש הכנסת. וראש הכנסת נותנו לסגן. והסגן נותנו לכהן גדול.', en: 'The chazan of the shul takes a sefer Torah and gives it to the head of the shul. The head of the shul gives it to the segan, and the segan gives it to the Kohen Gadol.', ...goat('sefer', 0, .85) },
      { he: 'וכהן גדול עומד ומקבל', en: 'The Kohen Gadol stands up to receive it,', ...goat('sefer', .85, 1) },
      { he: 'וקורא עומד וקורא אחרי מות ואך בעשור', en: 'and reads standing. He reads “Acharei mos” and “Ach be’asor”.', say: 'Vayikra 16, and Vayikra 23:26–32.', ...goat('read', 0, .6) },
      { he: 'וגולל ספר תורה ומניחו בחיקו. ואומר יותר ממה שקראתי לפניכם כתוב כאן.', en: 'He rolls up the sefer Torah, puts it in his lap, and says: “More than what I have read before you is written here.”', say: 'So that nobody says that something is missing in the sefer Torah (Yoma 70a).', ...goat('read', .6, .79) },
      { he: 'ובעשור שבחומש הפקודים קורא על פה.', en: '“Uve’asor”, in Chumash Hapekudim, he reads by heart.', say: 'That is Bamidbar 29:7–11. The people should not have to wait while the sefer is rolled so far (Yoma 70a).', ...goat('read', .79, 1) },
      { he: 'ומברך עליה שמנה ברכות. על התורה. ועל העבודה. ועל ההודאה. ועל מחילת העון ועל המקדש בפני עצמו ועל ישראל בפני עצמן (ועל ירושלים בפני עצמה) ועל הכהנים בפני עצמן ועל שאר התפלה:', en: 'And he says eight brachos on it: on the Torah, on the avodah, on thanks, on forgiveness of sin, on the Mikdash by itself, on Yisrael by itself, (on Yerushalayim by itself,) on the kohanim by themselves, and on the rest of the tefillah.', say: 'The words about Yerushalayim are in brackets in this edition. With them there would be nine.', ...goat.look('read', 'yk-read', [16, 6, -9], [10, 4, -5], 2) },
    ],
    3: [
      { he: 'אם בבגדי בוץ קורא קדש ידיו ורגליו פשט. ירד וטבל. עלה ונסתפג.', en: 'If he read in the linen garments, he washed his hands and feet and took them off. He went down and immersed, came up and dried himself.', game: 'All that you see is the linen sheet, as the people did. The washing comes in the next line.', ...end('gold1', 0, 1) },
      { he: 'הביאו לו בגדי זהב ולבש וקדש ידיו ורגליו ויצא.', en: 'They brought him the golden garments. He put them on, washed his hands and feet, and went out.', ...end('washGold', 0, 1) },
      { he: 'ועשה את אילו ואת איל העם. ואת שבעת כבשים תמימים בני שנה. דברי רבי אליעזר.', en: 'He offered his own ram and the ram of the people, and the seven perfect lambs in their first year. These are the words of Rabbi Eliezer.', game: 'The film shows the limbs of the two rams going on the fire. In the game the seven lambs were already offered in the morning, as the Rambam says.', ...end('burn', 0, 1) },
      { he: 'רבי עקיבא אומר עם תמיד של שחר היו קרבין. ופר העולה ושעיר הנעשה בחוץ. היו קרבין עם תמיד של בין הערבים:', en: 'Rabbi Akiva says: they were offered with the morning tamid, and the bull of the olah and the goat that is done outside were offered with the afternoon tamid.', say: 'The Rambam puts the bull and the lambs of the musaf in the morning, and this goat in the afternoon (4:1–2).', ...end.look('white', 'fire', [24, 14, 22], [32, 19, 28]) },
    ],
    4: [
      { he: 'קדש ידיו ורגליו. ופשט. וירד וטבל. ועלה ונסתפג. הביאו לו בגדי לבן ולבש. וקדש ידיו ורגליו.', en: 'He washed his hands and feet and undressed, went down and immersed, came up and dried himself. They brought him white garments, he put them on, and washed his hands and feet.', say: 'White again, because he is going into the Kodesh Hakodashim once more.', ...end('white', 0, 1) },
      { he: 'נכנס להוציא את הכף. ואת המחתה.', en: 'He went in to bring out the kaf and the pan.', game: OUTSIDE, ...end('fetch', 0, 1) },
      { he: 'קדש ידיו ורגליו. ופשט וירד וטבל. עלה ונסתפג הביאו לו בגדי זהב ולבש. וקדש ידיו ורגליו.', en: 'He washed his hands and feet and undressed, went down and immersed, came up and dried himself. They brought him the golden garments, he put them on, and washed his hands and feet.', say: 'This is his fifth immersion. For every one he washes twice, ten times in all (Yoma 3:3).', ...end('gold2', 0, 1) },
      { he: 'ונכנס להקטיר קטורת של בין הערבים.', en: 'He went in to offer the afternoon ketores,', ...end('ketores', 0, 1) },
      { he: 'ולהטיב את הנרות.', en: 'and to take care of the lamps.', ...end('lamps', 0, 1) },
      { he: 'וקדש ידיו ורגליו. ופשט. הביאו לו בגדי עצמו. ולבש.', en: 'He washed his hands and feet and undressed. They brought him his own clothes, and he put them on.', ...end.look('nashim', 'yk-read', [9, 3.6, 5], [6, 3, 3.4], 2) },
      { he: 'ומלוין אותו עד ביתו.', en: 'And they walk with him to his house.', ...end.look('home', 'yk-walk', [20, 8, 14], [14, 5, 10], 2) },
      { he: 'ויום טוב היה עושה לאוהביו. בשעה שיצא בשלום מן הקדש:', en: 'And he made a yom tov for those who loved him, when he came out of the holy in peace.', ...end.look('home', 'yk-walk', [12, 4.4, -9], [16, 9, -14], 2) },
    ],
  },
} };
