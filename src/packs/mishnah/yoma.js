// Masechta Yoma. The Hebrew is the Vilna edition word for word (Mishnah, ed. Romm, Vilna 1913, public domain, as typed by Sefaria). tools/tests/mishnah.mjs compares it with the edition.
// That edition itself prints השם and ה׳ and never the Name, so nothing was changed. The English is our own.
// A mishnah is a list of lines: { he, en, say, game, ...what the film shows }, as src/engine/film.js describes it. A line that shows nothing new leaves the picture of the line before it.
//   say: a short explanation     game: where the game does otherwise than this mishnah, or can't show it
const ONE = 'yk-bull', SEED = 1;
const at = (step, more) => ({ mission: ONE, seed: SEED, step, ...more }), scene = (step, a, b) => at(step, { part: [a, b] }), look = (step, place, from, to, up = 0) => at(step, { view: { at: place, from, to, look: Array.isArray(up) ? up : [0, up, 0] } });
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
      { he: 'ואף הוא עשה מוכני לכיור שלא יהיו מימיו נפסלין בלינה.', en: 'He also made a machine for the Kiyor, so that its water would not become pasul overnight.', say: 'Water that stays in a kli shares overnight becomes pasul. With the machine, the Kiyor could spend the night down in the water of a pit.', game: 'The machine is not in the picture yet.', ...look('lots', 'kiyor', [7, 4.5, 6], [8.5, 6, 7]) },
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
} };
