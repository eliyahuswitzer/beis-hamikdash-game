// Masechta Bikkurim, perek 3: how the first fruits are set aside, brought up to Yerushalayim, and given. yoma.js explains how the lines are written.
// The Hebrew is the Vilna edition word for word (Mishnah, ed. Romm, Vilna 1913, public domain, as typed by Sefaria). Where the explanation names nobody it follows the Bartenura.
// As in that edition, our God and your God are written with a ק (3:2, 3:6).
import { of } from './lines.js';
const FIRST = of('mishnah-bikkurim').look, STREET = of('mishnah-bikkurim-city').look, UP = of('mishnah-bikkurim-up').look;
// Pictures of bikkurim-film.js, and where they are looked at from
const FIELD = ['bik-field', [-6.4, 5, 10.4], [-5.4, 4.4, 8.8], [.9, 2, -2.4]], CLOSE = ['bik-field', [-4.2, 3.8, 5.6], [-3.8, 3.4, 4.8], [-1, 2.2, 0]], SQUARE = ['bik-square', [-11, 11, 17], [-9.6, 9.6, 15], [1, 1, -2]], CALL = ['bik-square', [-7, 6.4, 6], [-5.4, 5.6, 4], [.4, 2.4, -8]];
const ROAD = ['bik-field', [10, 6.6, 15], [7, 5.4, 13], [-3, .8, 0]], FRUIT = ['bik-field', [0, 4.4, 11.4], [0, 3.8, 10.2], [0, 2.1, 0]], OX = ['bik-field', [-7.4, 3.4, 6.6], [-8.4, 3, 5.6], [-.6, 1.4, 0]], MEET = ['bik-field', [4, 7, 16], [1, 6, 14.6], [-3, 1, 0]];
const CITY = ['bik-street', [3.4, 7.4, -13], [2.6, 6.2, -10], [0, 1.4, 6]], HILL = ['bik-plaza', [5, 6.4, -13], [4, 5.4, -11.4], [0, 1.6, 6]], KING = ['bik-plaza', [-4, 3.6, -5.4], [-3.4, 3.2, -5.8], [0, 2, 3]], LEVI = ['bik-court', [16, 8, 7], [14, 7.2, 5.6], [0, 2.6, 0]];
const TWO = ['bik-yard', [.6, 4.2, 8], [.3, 3.8, 7], [0, 2.7, 0]], DOVES = ['bik-yard', [-3.4, 4.2, 5.6], [-3, 3.9, 4.9], [.4, 3, 0]], READ = ['bik-corner', [-7.4, 4.6, 9.6], [-6, 4.2, 8.8], [1.4, 2.5, 3.6]], DOWN = ['bik-corner', [-6, 4.4, 7], [-5, 3.8, 6], [1, 1, 2.4]], ROW = ['bik-yard', [.4, 4.4, 10], [.2, 4, 9], [0, 2.7, 0]], TABLE = ['bik-yard', [.4, 4.2, 7], [.2, 3.9, 6.2], [0, 2.7, 0]], LONG = ['bik-yard', [.4, 4.6, 8.6], [.2, 4.2, 7.8], [0, 2.8, 0]];
export default { id: 'bikkurim', name: 'Bikkurim', he: 'ביכורים', sefaria: 'Mishnah_Bikkurim', chapters: {
  3: {
    1: [
      { he: 'כיצד מפרישין הבכורים. יורד אדם בתוך שדהו.', en: 'How are bikkurim set aside? A person goes down into his field,', say: 'Bikkurim are the first fruits of the seven species for which the Land of Israel is praised: wheat, barley, grapes, figs, pomegranates, olives and dates.', game: 'A field near Yerushalayim, as a guess.', ...FIRST('field/walk', ...FIELD) },
      { he: 'ורואה תאנה שבכרה אשכול שביכר רמון שביכר', en: 'and sees a fig that ripened first, a cluster of grapes that ripened first, a pomegranate that ripened first.', say: 'It doesn’t have to be fully ripe yet. It only has to be a finished fruit by the time he brings it.', ...FIRST('field/see', ...FIELD) },
      { he: 'קושרו בגמי ואומר הרי אלו בכורים.', en: 'He ties a reed around it, and says: “These are bikkurim.”', say: 'After that he doesn’t have to say it again when he picks them.', ...FIRST('field/tie', ...CLOSE) },
      { he: 'ורבי שמעון אומר אף על פי כן חוזר וקורא אותם בכורים מאחר שיתלשו מן הקרקע:', en: 'Rabbi Shimon says: even so, he calls them bikkurim again after they are picked.', say: 'He holds that they must be called bikkurim when they are off the tree. The halacha doesn’t follow him.', ...FIRST('field/pick', ...CLOSE) },
    ],
    2: [
      { he: 'כיצד מעלין את הבכורים. כל העיירות שבמעמד. מתכנסות לעיר של מעמד.', en: 'How are the bikkurim brought up? All the towns of a ma’amad come together in the town of the ma’amad,', say: 'The people were divided into twenty-four ma’amados, like the twenty-four mishmaros of the kohanim. They come together in the town of the head of their ma’amad, because “with many people the King is honored” (Mishlei 14:28).', game: 'What the town and its square looked like is a guess.', ...FIRST('square/come', ...SQUARE) },
      { he: 'ולנין ברחובה של עיר.', en: 'and sleep in the square of the town.', ...FIRST('square/sleep', ...SQUARE) },
      { he: 'ולא היו נכנסין לבתים.', en: 'And they did not go into the houses.', say: 'Somebody who died might be in a house, and then they would become tamei.', ...FIRST('square/houses', ...SQUARE) },
      { he: 'ולמשכים היה הממונה אומר. קומו ונעלה ציון אל בית ה\' אלקינו:', en: 'And early in the morning the one in charge said: “Get up, and let us go up to Tzion, to the house of Hashem our God.”', say: 'The words are like Yirmiyahu 31:5 (31:6 in some editions). There it says “to Hashem our God”, without “the house of”. On the way they said “I was happy when they said to me: let us go to the house of Hashem” (Tehillim 122:1).', ...FIRST('square/call', ...CALL) },
    ],
    3: [
      { he: 'הקרובים מביאים התאנים והענבים. והרחוקים מביאים גרוגרות וצמוקים.', en: 'Those who live near bring figs and grapes, and those who live far away bring dried figs and raisins.', say: 'Fresh fruit would not last such a long way.', ...FIRST('way/fruit', ...FRUIT) },
      { he: 'והשור הולך לפניהם. וקרניו מצופות זהב ועטרת של זית בראשו', en: 'And the ox walks before them, with its horns covered in gold and a wreath of olive on its head.', say: 'They bring it as a korban shelamim. Why olive? Some say because no tree of the seven species is as beautiful, with leaves as fresh. Others say because in the pasuk it stands closest to the word “land” (Devarim 8:8). The Rambam says that the wreath shows that bikkurim are only of the seven species (Bikkurim 4:16).', ...FIRST('way/ox', ...OX) },
      { he: 'החליל מכה לפניהם. עד שמגיעים קרוב לירושלם.', en: 'The flute plays before them until they come near Yerushalayim.', ...FIRST('way/flute', ...ROAD) },
      { he: 'הגיעו קרוב לירושלם שלחו לפניהם.', en: 'When they came near Yerushalayim, they sent messengers ahead of them,', ...FIRST('way/send', ...ROAD) },
      { he: 'ועטרו את בכוריהם.', en: 'and decorated their bikkurim.', say: 'Whoever had dried figs put fresh figs around them, and whoever had raisins put fresh grapes around them. Whoever had fresh fruit put the best on top.', ...FIRST('way/crown', ...ROAD) },
      { he: 'הפחות הסגנים והגזברים יוצאים לקראתם.', en: 'The governors, the deputies and the treasurers go out to meet them.', say: 'The Bartenura says that these were the deputies of the kohanim, and those in charge of hekdesh.', game: 'How they are dressed is a guess. The garments of the avodah are not worn outside the Mikdash (Yoma 69a).', ...FIRST('meet/many', ...MEET) },
      { he: 'לפי כבוד הנכנסים היו יוצאים.', en: 'They went out according to the honor of those who came in.', say: 'For many people many went out, and for a few people a few.', ...FIRST('meet/few', ...MEET) },
      { he: 'וכל בעלי אומניות שבירושלם עומדים לפניהם.', en: 'And all the craftsmen in Yerushalayim stand up before them,', say: 'People who are at work don’t have to stand up for a talmid chacham. But for those who bring bikkurim they did stand up, because a mitzvah is dear when it is being done. The Rambam gives another reason: these are many people, and the honor of the community is different.', game: 'What the street looked like is a guess.', ...STREET('street/walk', ...CITY) },
      { he: 'ושואלין בשלומם. אחינו אנשי המקום פלוני באתם לשלום:', en: 'and greet them: “Our brothers, people of such and such a place, you have come in peace!”', ...STREET('street/greet', ...CITY) },
    ],
    4: [
      { he: 'החליל מכה לפניהם עד שמגיעין להר הבית.', en: 'The flute plays before them until they come to Har Habayis.', ...UP('mount/flute', ...HILL) },
      { he: 'הגיעו להר הבית. אפילו אגריפס המלך. נוטל הסל על כתפו. ונכנס עד שמגיע לעזרה.', en: 'When they came to Har Habayis, even King Agrippas takes his basket on his shoulder, and goes in until he comes to the Azarah.', say: 'Until here somebody else could carry it for him (Rambam, Bikkurim 3:12). From here he has to carry it himself, because it says “And the kohen shall take the basket from your hand” (Devarim 26:4).', ...UP('mount/king', ...KING) },
      { he: 'הגיע לעזרה. ודברו הלוים בשיר ארוממך ה\' כי דליתני ולא שמחת אויבי לי (תהלים ל, ב):', en: 'When he came to the Azarah, the Leviim sang: “I praise You, Hashem, because You have lifted me up, and did not let my enemies be happy over me” (Tehillim 30:2).', ...UP('leviim', ...LEVI) },
    ],
    5: [
      { he: 'הגוזלות שעל גבי הסלים היו עולות.', en: 'The young doves on the baskets were brought as olos,', say: 'They hung outside the baskets, behind them or at the sides, and not right on top of them, so that they wouldn’t make the fruit dirty.', ...UP('doves/hang', ...DOVES) },
      { he: 'ומה שבידם נותנים לכהנים:', en: 'and what is in their hands they give to the kohanim.', say: 'The Rambam explains that these are doves that they carried in their hands (Bikkurim 3:9). The Bartenura thinks that these are the bikkurim themselves.', game: 'The film follows the Rambam.', ...UP('doves/hand', ...TWO) },
    ],
    6: [
      { he: 'עודהו הסל על כתפו. קורא מהגדתי היום לה\' אלקיך (דברים כו, ג) עד שגומר כל הפרשה.', en: 'While the basket is still on his shoulder, he reads from “I say today to Hashem your God” (Devarim 26:3) until he finishes the whole parshah.', ...UP('read/shoulder', ...READ) },
      { he: 'ר\' יהודה אומר עד ארמי אובד אבי.', en: 'Rabbi Yehudah says: until “Arami oved avi” (26:5).', say: '“An Arami wanted to destroy my father”, as Rashi explains it. The Bartenura and the Rambam both write that the halacha doesn’t follow Rabbi Yehudah. Yet the Rambam describes it as in the next lines: he takes the basket down when he comes to these words (Bikkurim 3:12). The Tosafos Yom Tov asks what, then, they disagree about.', ...UP('read/yehudah', ...READ) },
      { he: 'הגיע לארמי אובד אבי. מוריד הסל מעל כתפו ואוחזו בשפתותיו.', en: 'When he comes to “Arami oved avi”, he takes the basket down from his shoulder, and holds it by its edge.', ...UP('read/down', ...READ) },
      { he: 'וכהן מניח ידו תחתיו ומניפו וקורא מארמי אובד אבי עד שהוא גומר כל הפרשה.', en: 'And a kohen puts his hand under it, and waves it, and the one who brought it reads from “Arami oved avi” until he finishes the whole parshah.', say: 'The Bartenura learns from here that the kohen holds the basket from below, and the owner holds it by the edge above. He adds that the Sifrei has a second waving, after the reading.', ...UP('read/wave', ...READ) },
      { he: 'ומניחו בצד המזבח', en: 'And he puts it down beside the Mizbeach,', say: 'At its south-western corner. The Rambam adds: on the southern side of that corner (Bikkurim 3:12).', ...UP('read/put', ...DOWN) },
      { he: 'והשתחוה ויצא:', en: 'and he bowed down, and went out.', ...UP('read/bow', ...READ) },
    ],
    7: [
      { he: 'בראשונה כל מי שיודע לקרות קורא.', en: 'At first, whoever knew how to read, read it.', say: 'It has to be said in Hebrew, in the words of the Torah (Rambam, Bikkurim 3:10).', ...UP('prompt/can', ...ROW) },
      { he: 'וכל מי שאינו יודע לקרות מקרין אותו.', en: 'And whoever did not know how to read, it was read to him.', say: 'He said it after the one who read.', game: 'Who read it to him isn’t written. The film shows a kohen, as a guess.', ...UP('prompt/both', ...ROW) },
      { he: 'נמנעו מלהביא.', en: 'So they held back from bringing bikkurim,', say: 'They were ashamed that they didn’t know how to read.', ...UP('prompt/stay', ...ROW) },
      { he: 'התקינו שיהו מקרין את מי שיודע. ואת מי שאינו יודע:', en: 'and it was decided that it is read both to those who know how and to those who don’t.', say: 'So that those who couldn’t read wouldn’t be ashamed (Rambam, Bikkurim 3:11).', ...UP('prompt/all', ...ROW) },
    ],
    8: [
      { he: 'העשירים מביאים בכוריהם בקלתות של כסף ושל זהב.', en: 'The rich bring their bikkurim in baskets of silver and of gold,', say: 'Baskets that are covered with silver or gold.', game: 'The table is only there to show the baskets.', ...UP('baskets/rich', ...TABLE) },
      { he: 'והעניים מביאין אותם בסלי נצרים של ערבה קלופה.', en: 'and the poor bring them in baskets woven from peeled branches of willow.', ...UP('baskets/poor', ...TABLE) },
      { he: 'והסלים והבכורים ניתנין לכהנים:', en: 'And the baskets and the bikkurim are given to the kohanim.', say: 'This is about the baskets of the poor. The rich got their baskets of silver and gold back. From this people say: “Poverty follows the poor” (Bava Kama 92a; Rambam, Bikkurim 3:8).', ...UP('baskets/give', ...TABLE) },
    ],
    9: [
      { he: 'רבי שמעון בן ננס אומר מעטרין את הבכורים חוץ משבעת המינים.', en: 'Rabbi Shimon ben Nannas says: bikkurim may be decorated with other fruits than the seven species.', say: 'With beautiful fruits such as quinces and esrogim, and even with fruits that grew outside of the Land (Bartenura).', ...UP('baskets/other', ...TABLE) },
      { he: 'רבי עקיבא אומר אין מעטרין את הבכורים אלא משבעת המינים:', en: 'Rabbi Akiva says: bikkurim are decorated only with the seven species.', say: 'The halacha follows Rabbi Akiva (Rambam, Bikkurim 2:18). The Bartenura adds: and only with fruit that grew in the Land.', ...UP('baskets/seven', ...TABLE) },
    ],
    10: [
      { he: 'רבי שמעון אומר שלש מדות בבכורים. הבכורים ותוספת הבכורים. ועיטור הבכורים.', en: 'Rabbi Shimon says: there are three parts to bikkurim: the bikkurim, what is added to the bikkurim, and the decoration of the bikkurim.', say: 'The bikkurim themselves are the fruit that ripened first.', ...UP('baskets/three', ...LONG) },
      { he: 'תוספת הבכורים. מין במינו.', en: 'What is added is of the same species.', say: 'When he picks the first fig, he adds other figs to it.', ...UP('baskets/part2', ...LONG) },
      { he: 'ועיטור הבכורים. מין בשאינו מינו.', en: 'The decoration is of another species.', say: 'For example, grapes around a basket of figs. Rabbi Shimon allows other fruits than the seven species too, but the halacha doesn’t follow him in this (3:9).', ...UP('baskets/part3', ...LONG) },
      { he: 'תוספת הבכורים נאכלת בטהרה. ופטורה מן הדמאי.', en: 'What is added is eaten in taharah, and is exempt from demai.', say: 'Demai is produce of somebody who may not have taken off maaser. The Bartenura: this is when a kohen got it from somebody like that who brought bikkurim. What is added is like the bikkurim themselves.', ...UP('baskets/part2', ...LONG) },
      { he: 'ועטור הבכורים חייב בדמאי:', en: 'And the decoration is liable for demai.', say: 'Rabbi Shimon holds that the decoration isn’t bikkurim, so the kohen treats it like other fruit that he got from such a person.', ...UP('baskets/part3', ...LONG) },
    ],
    11: [
      { he: 'אימתי אמרו תוספת הבכורים כבכורים. בזמן שהיא באה מן הארץ.', en: 'When did they say that what is added is like the bikkurim? When it comes from the Land.', ...UP('baskets/land', ...TABLE) },
      { he: 'ואם אינה באה מן הארץ אינה כבכורים:', en: 'And if it does not come from the Land, it is not like the bikkurim.', say: 'For example, when he added fruit from the other side of the Yarden.' },
    ],
    12: [
      { he: 'למה אמרו הבכורים כנכסי כהן. שהוא קונה מהם עבדים וקרקעות. ובהמה טמאה.', en: 'Why did they say that bikkurim are like the property of the kohen? Because he may buy servants with them, and land, and animals that aren’t kosher.', say: 'He may sell them to a kohen who is tahor, and use the money for whatever he wants (Tosafos Yom Tov).', ...UP('owns/buy', ...TABLE) },
      { he: 'ובעל חוב נוטלן בחובו.', en: 'Somebody he owes money to may take them for the debt,', ...UP('owns/debt', ...TABLE) },
      { he: 'והאשה בכתובתה כספר תורה.', en: 'and a woman for her kesubah, like a sefer Torah.', say: 'A sefer Torah, too, may be taken for a debt or for a kesubah. Another explanation: he may also buy a sefer Torah with bikkurim. So writes the Rambam (Bikkurim 4:14).', ...UP('owns/kesubah', ...TABLE) },
      { he: 'ורבי יהודה אומר אין נותנים אותם אלא לחבר בטובה.', en: 'Rabbi Yehudah says: they are given only to a chaver, as a favor.', say: 'By the Bartenura, a chaver is a kohen who is careful to eat even ordinary food in taharah, and Rabbi Yehudah speaks of a kohen who gives his bikkurim to another. The Rambam explains it as a talmid chacham. No avodah is done with bikkurim, so Rabbi Yehudah is afraid that others may not be careful with them.', ...UP('share/one', ...TWO) },
      { he: 'וחכמים אומרים נותנין אותם לאנשי משמר והם מחלקין ביניהם כקדשי המקדש:', en: 'And the chachamim say: they are given to the people of the mishmar, and they share them among themselves, like the kodashim of the Mikdash.', say: 'They are brought into the Azarah, so all of the kohanim are careful with them. The halacha follows the chachamim.', ...UP('share/all', ...LONG) },
    ],
  },
} };
