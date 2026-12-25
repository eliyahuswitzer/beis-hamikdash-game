// The Hebrew words of the game, and how a line gets its Hebrew. `WORDS` is the list for the default mode, English with the Hebrew words
// in Hebrew letters, and `BOOKS` turns a citation around. The whole lines in Hebrew are in he.js, which load() fetches when they are needed.
//   hebrew(text)       the whole line in Hebrew, or the English when there is none yet (missing() lists those)
//   mixed(text)        the English line with its Hebrew words in Hebrew letters
//   translate(text, m) m is 'en', 'he' or 'mixed'
// Both take the finished line, with its blanks already filled in, so nothing in the data or the engine has to change its English.
let HE = {}, FILLED = [], coming = null;
export const load = () => coming ||= import('./he.js').catch(e => { coming = null; throw e; });
export function give(lines) { HE = lines; memo.clear(); lost.clear(); FILLED = blanks(); }
// The words that the default mode shows in Hebrew letters. Names of people stay in English letters, and so do words that are also plain English.
export const WORDS = {
  'Beis Hamikdash': 'בית המקדש', 'Beis HaMikdash': 'בית המקדש', 'Mikdash': 'מקדש', 'Mishkan': 'משכן', 'Bayis Rishon': 'בית ראשון', 'Bayis Sheini': 'בית שני',
  'Bayis Shlishi': 'בית שלישי', 'Rishon': 'ראשון', 'Sheini': 'שני', 'Shlishi': 'שלישי', 'Har Habayis': 'הר הבית', 'Har HaBayis': 'הר הבית',
  'Har HaZeisim': 'הר הזיתים', 'Yerushalayim': 'ירושלים', 'Galil': 'גליל', 'Azarah': 'עזרה', 'Ezras Nashim': 'עזרת נשים', 'Ezras Yisrael': 'עזרת ישראל',
  'Ezras Kohanim': 'עזרת כהנים', 'Cheil': 'חיל', 'soreg': 'סורג', 'duchan': 'דוכן', 'Heichal': 'היכל', 'Ulam': 'אולם',
  'Kodesh Hakodashim': 'קודש הקודשים', 'Mizbeach': 'מזבח', 'yesod': 'יסוד', 'sovev': 'סובב', 'shitin': 'שיתין', 'Kiyor': 'כיור',
  'Shulchan': 'שולחן', 'menorah': 'מנורה', 'Shaar Nikanor': 'שער ניקנור', 'Shaar HaKorban': 'שער הקרבן', 'Shaar HaNitzotz': 'שער הניצוץ', 'Shaar HaMayim': 'שער המים',
  'Shaar HaBechoros': 'שער הבכורות', 'Shaar HaDelek': 'שער הדלק', 'Shaar Tadi': 'שער טדי', 'Beis HaMoked': 'בית המוקד', 'Lishkas HaGazis': 'לשכת הגזית', 'Lishkas HaMelach': 'לשכת המלח',
  'Lishkas HaParvah': 'לשכת הפרווה', 'Lishkas HaMedichin': 'לשכת המדיחין', 'Lishkas HaEitz': 'לשכת העץ', 'Lishkas HaGolah': 'לשכת הגולה', 'Parvah': 'פרווה', 'Medichin': 'מדיחין',
  'Eitz': 'עץ', 'Golah': 'גולה', 'Gazis': 'גזית', 'Nikanor': 'ניקנור', 'Kiponus': 'קיפונוס', 'Tadi': 'טדי',
  'Chuldah': 'חולדה', 'Kohen Gadol': 'כהן גדול', 'Kohen': 'כהן', 'kohen': 'כהן', 'Kohanim': 'כהנים', 'kohanim': 'כהנים',
  "Levi'im": 'לוויים', 'Levi’im': 'לוויים', 'Leviim': 'לוויים', 'Yisrael': 'ישראל', 'Sanhedrin': 'סנהדרין', 'memuneh': 'ממונה',
  'segan': 'סגן', 'beis av': 'בית אב', 'Beis din': 'בית דין', 'beis din': 'בית דין', "Kana'im": 'קנאים', 'Chachamim': 'חכמים',
  'Gemara': 'גמרא', 'Mishnah': 'משנה', 'Torah': 'תורה', 'Rambam': 'רמב״ם', 'Rashi': 'רש״י', 'Bartenura': 'ברטנורא',
  'korban': 'קרבן', 'Korban': 'קרבן', 'korbanos': 'קרבנות', 'olah': 'עולה', 'Olah': 'עולה', 'olas nedavah': 'עולת נדבה',
  'shelamim': 'שלמים', 'Shelamim': 'שלמים', 'todah': 'תודה', 'Todah': 'תודה', 'chatas': 'חטאת', 'Chatas': 'חטאת',
  'asham': 'אשם', 'Asham': 'אשם', 'minchah': 'מנחה', 'musaf': 'מוסף', 'tamid': 'תמיד', 'nesachim': 'נסכים',
  'chavitin': 'חביתין', 'ketores': 'קטורת', 'Hakter': 'הקטר', 'Hatzbiu': 'הצביעו', 'kodshei kodashim': 'קודשי קודשים', 'Kodshei kodashim': 'קודשי קודשים',
  'kodashim kalim': 'קודשים קלים', 'zevachim': 'זבחים', 'semichah': 'סמיכה', 'shechitah': 'שחיטה', 'Shechitah': 'שחיטה', 'kemitzah': 'קמיצה',
  'kometz': 'קומץ', 'levonah': 'לבונה', 'tenufah': 'תנופה', 'viduy': 'וידוי', 'emurim': 'אימורים', 'mizrak': 'מזרק',
  'kli shares': 'כלי שרת', 'kli': 'כלי', 'teni': 'טני', 'kuz': 'כוז', 'bazach': 'בזך', 'kaf': 'כף',
  'kav': 'קב', 'lechem hapanim': 'לחם הפנים', 'terumas hadeshen': 'תרומת הדשן', 'payis': 'פיס', 'Terumas hadeshen': 'תרומת הדשן', 'goral': 'גורל',
  'goralos': 'גורלות', 'avodah': 'עבודה', 'avodos': 'עבודות', 'Avodah': 'עבודה', 'shir of the day': 'שיר of the day', 'begin the shir': 'begin the שיר',
  'Shir HaMaalos': 'שיר המעלות', 'Shema': 'שמע', 'brachah': 'ברכה', 'mitzvah': 'מצווה', 'mitzvas asei': 'מצוות עשה', 'asei': 'עשה',
  'lo saaseh': 'לא תעשה', 'lav': 'לאו', 'malkus': 'מלקות', 'Malkus': 'מלקות', 'makkas mardus': 'מכת מרדות', 'Makkas mardus': 'מכת מרדות',
  'misah bidei shamayim': 'מיתה בידי שמיים', 'Misah bidei shamayim': 'מיתה בידי שמיים', 'misah': 'מיתה', 'kares': 'כָּרֵת', 'Kares': 'כָּרֵת', 'chayav': 'חייב',
  "me'ilah": 'מעילה', "Me'ilah": 'מעילה', 'hekdesh': 'הֶקְדֵּשׁ', 'assur': 'אסור', 'tahor': 'טהור', 'tamei': 'טמא',
  'tevul yom': 'טבול יום', 'mechusar kippurim': 'מחוסר כיפורים', 'metzora': 'מצורע', 'metzoraim': 'מצורעים', 'Nezirim': 'נזירים', 'zav': 'זב',
  'sheretz': 'שרץ', 'av hatumah': 'אב הטומאה', 'nidui': 'נידוי', 'rasha': 'רשע', 'aveirah': 'עבירה', 'teshuvah': 'תשובה',
  'lashon hara': 'לשון הרע', 'Olam Haba': 'עולם הבא', 'halachah': 'הלכה', 'kedushah': 'קדושה', 'kavanah': 'כוונה', 'kaparah': 'כפרה',
  'Shelo lishmah': 'שלא לשמה', 'shelo lishmah': 'שלא לשמה', 'Chutz lizmano': 'חוץ לזמנו', 'Chutz limkomo': 'חוץ למקומו', 'pigul': 'פיגול', 'Pigul': 'פיגול',
  'pasul': 'פסול', 'nosar': 'נותר', 'kosher': 'כשר', 'kezayis': 'כזית', "revi'is": 'רביעית', 'perutah': 'פרוטה',
  'ir miklat': 'עיר מקלט', 'dam hanefesh': 'דם הנפש', 'dam hatamtzis': 'דם התמצית', 'chelev': 'חֵלֶב', 'chametz': 'חמץ', 'nedavah': 'נדבה',
  'a mum': 'a מום', 'no mum': 'no מום', 'gedi': 'גדי', 'parah adumah': 'פרה אדומה', 'kesones': 'כתונת', 'michnasayim': 'מכנסיים',
  'migbaas': 'מגבעת', 'avnet': 'אבנט', 'choshen': 'חושן', 'eiphod': 'אפוד', 'amah': 'אמה', 'amos': 'אמות',
  'tefachim': 'טפחים', 'shita': 'שיטה', 'shitos': 'שיטות', 'shalom': 'שלום', 'Hashem': 'ה׳', 'Shabbos': 'שבת',
  'Rosh Chodesh': 'ראש חודש', 'Erev Pesach': 'ערב פסח', 'Pesach': 'פסח', 'Shavuos': 'שבועות', 'Rosh Hashanah': 'ראש השנה', 'Yom Kippur': 'יום כיפור',
  'Yom Tov': 'יום טוב', 'Sukkos': 'סוכות', 'Chanukah': 'חנוכה', 'Lashem haaretz umeloah': 'לה׳ הארץ ומלואה', 'Gadol Hashem': 'גדול ה׳', 'Levi': 'לוי',
  'a levi': 'a לוי', 'Yoma': 'יומא', 'Middos': 'מידות', 'Shekalim': 'שקלים', 'Tosafos Yom Tov': 'תוספות יום טוב', 'Kesef Mishneh': 'כסף משנה',
  'Beis HaBechirah': 'בית הבחירה', 'asham taluy': 'אשם תלוי', 'asham vadai': 'אשם ודאי', 'Taluy': 'תלוי', 'ashamos': 'אשמות', 'olos': 'עולות',
  'menachos': 'מנחות', "chatas ha'of": 'חטאת העוף', "olas ha'of": 'עולת העוף', 'melikah': 'מליקה', "par he'elem davar": 'פר העלם דבר', 'beis hadeshen': 'בית הדשן',
  'nazir': 'נזיר', 'nezirim': 'נזירים', 'tzibbur': 'ציבור', 'shevet': 'שבט', 'melachah': 'מלאכה', 'reshus': 'רשות',
  'rosh yeshivah': 'ראש ישיבה', 'omer': 'עומר', 'seah': 'סאה', 'hin': 'הין', 'paroches': 'פרוכת', 'Tehillim': 'תהילים',
  'tzaraas': 'צרעת', 'meis mitzvah': 'מת מצווה', 'yetzer hara': 'יצר הרע', 'Rasha': 'רשע', 'Shamayim': 'שמיים', 'Klal Yisrael': 'כלל ישראל',
  'Eretz Yisrael': 'ארץ ישראל', 'Mitzrayim': 'מצרים', 'challah': 'חלה', 'challos': 'חלות', 'midrash': 'מדרש', 'talmidim': 'תלמידים',
  'chassidim': 'חסידים', 'sotah': 'סוטה', 'hagashah': 'הגשה', 'pasuk': 'פסוק', 'Adar': 'אדר', 'Baytosim': 'בייתוסים',
  'Chashmonaim': 'חשמונאים', 'Lishkas HaMetzoraim': 'לשכת המצורעים', 'Gagos Tzerifin': 'גגות צריפין', 'selaim': 'סלעים', 'semichos': 'סמיכות', 'Semichah': 'סמיכה',
  'Beis Avtinas': 'בית אבטינס', 'bechor': 'בכור', 'maaser': 'מעשר', 'Maaser': 'מעשר', 'Teshuvah': 'תשובה', 'onaas devarim': 'אונאת דברים',
  'shochet': 'שוחט', 'Baruch Hashem': 'ברוך ה׳', 'Aron': 'ארון', 'Ohel Moed': 'אוהל מועד', 'Kodesh HaKodashim': 'קודש הקודשים', 'Kodesh': 'קודש',
  'Machaneh Leviyah': 'מחנה לוויה', 'Machaneh Shechinah': 'מחנה שכינה', 'Machaneh Yisrael': 'מחנה ישראל', 'techeiles': 'תכלת', 'argaman': 'ארגמן', 'tolaas shani': 'תולעת שני',
  'tachash': 'תחש', 'kapores': 'כפורת', 'keruvim': 'כרובים', 'aron': 'ארון', 'midbar': 'מדבר', 'shulchan': 'שולחן',
  'kiyor': 'כיור', 'baraisa': 'ברייתא', 'a rav': 'a רב', 'blemished animal': 'בעל מום', 'Blemished animal': 'בעל מום', 'blemish': 'מום',
  'Blemish': 'מום', 'blemishes': 'מומים', 'Blemishes': 'מומים', 'blood': 'דם', 'Blood': 'דם', 'ramp': 'כֶּבֶשׁ',
  'Ramp': 'כֶּבֶשׁ', 'the fire': 'the אש', 'The fire': 'The אש', 'the whole fire': 'the whole אש', 'The whole fire': 'The whole אש', 'the big fire': 'the מערכה גדולה',
  'The big fire': 'The מערכה גדולה', 'the Mizbeach fire': 'the אש on the מזבח', 'The Mizbeach fire': 'The אש on the מזבח', 'arranges the fires': 'arranges the מערכות', 'Arranges the fires': 'Arranges the מערכות', 'limb': 'אבר',
  'Limb': 'אבר', 'limbs': 'אברים', 'Limbs': 'אברים', 'ash': 'דשן', 'Ash': 'דשן', 'coal': 'גחלת',
  'Coal': 'גחלת', 'coals': 'גחלים', 'Coals': 'גחלים', 'northeast corner': 'קרן צפונית מזרחית', 'Northeast corner': 'קרן צפונית מזרחית', 'southeast corner': 'קרן דרומית מזרחית',
  'Southeast corner': 'קרן דרומית מזרחית', 'southwest corner': 'קרן דרומית מערבית', 'Southwest corner': 'קרן דרומית מערבית', 'northwest corner': 'קרן צפונית מערבית', 'Northwest corner': 'קרן צפונית מערבית', 'four upper corners': 'four upper קרנות',
  'Four upper corners': 'Four upper קרנות', 'four corners of the golden Mizbeach': 'four קרנות of the מזבח הזהב', 'Four corners of the golden Mizbeach': 'Four קרנות of the מזבח הזהב', 'on the corners': 'on the קרנות', 'On the corners': 'On the קרנות', 'the two corners': 'the two קרנות',
  'The two corners': 'The two קרנות', 'hit the corner': 'hit the קרן', 'Hit the corner': 'Hit the קרן', 'touch it to the corner': 'touch it to the קרן', 'Touch it to the corner': 'Touch it to the קרן', 'the throw on the corner': 'the throw on the קרן',
  'The throw on the corner': 'The throw on the קרן', 'throw at a corner': 'throw at a קרן', 'Throw at a corner': 'Throw at a קרן', 'a horn one amah': 'a קרן one אמה', 'A horn one amah': 'A קרן one אמה', 'height of the horns': 'height of the קרנות',
  'Height of the horns': 'Height of the קרנות', 'counting the horns': 'counting the קרנות', 'Counting the horns': 'Counting the קרנות', 'for the horns': 'for the קרנות', 'For the horns': 'For the קרנות', 'golden Mizbeach': 'מזבח הזהב',
  'Golden Mizbeach': 'מזבח הזהב', 'outer Mizbeach': 'מזבח החיצון', 'Outer Mizbeach': 'מזבח החיצון', 'flour, oil and wine': 'סולת, שמן and יין', 'Flour, oil and wine': 'סולת, שמן and יין', 'wine, oil and flour': 'יין, שמן and סולת',
  'Wine, oil and flour': 'יין, שמן and סולת', 'wine and oil': 'יין and שמן', 'Wine and oil': 'יין and שמן', 'fine flour': 'סולת', 'Fine flour': 'סולת', 'the flour': 'the סולת',
  'The flour': 'The סולת', 'the wine': 'the יין', 'The wine': 'The יין', 'of wine': 'of יין', 'Of wine': 'Of יין', 'or wine': 'or יין',
  'Or wine': 'Or יין', 'the oil': 'the שמן', 'The oil': 'The שמן', 'pour oil': 'pour שמן', 'Pour oil': 'Pour שמן', 'put oil': 'put שמן',
  'Put oil': 'Put שמן', 'oil and levonah': 'שמן and לבונה', 'Oil and levonah': 'שמן and לבונה', 'mixed with oil': 'mixed with שמן', 'Mixed with oil': 'Mixed with שמן', 'menorah lamps': 'נרות of the מנורה',
  'Menorah lamps': 'נרות of the מנורה', 'lamps': 'נרות', 'Lamps': 'נרות', 'wipe the lamp': 'wipe the נר', 'Wipe the lamp': 'Wipe the נר', 'wick': 'פתילה',
  'Wick': 'פתילה', 'wicks': 'פתילות', 'Wicks': 'פתילות', 'pan': 'מחתה', 'Pan': 'מחתה', 'the spoon': 'the כף',
  'The spoon': 'The כף', 'a spoon': 'a כף', 'A spoon': 'A כף', 'dawn': 'עלות השחר', 'Dawn': 'עלות השחר', 'sunset': 'שקיעה',
  'Sunset': 'שקיעה', 'said until midnight': 'said until חצות', 'Said until midnight': 'Said until חצות', 'the wrong sin': 'the wrong עבירה', 'The wrong sin': 'The wrong עבירה', 'a sin': 'an עבירה',
  'A sin': 'An עבירה', 'complete sin': 'complete עבירה', 'Complete sin': 'Complete עבירה', 'other sin': 'other עבירה', 'Other sin': 'Other עבירה', 'an oath': 'a שבועה',
  'An oath': 'A שבועה', 'false oath': 'false שבועה', 'False oath': 'False שבועה', 'your oath': 'your שבועה', 'Your oath': 'Your שבועה', 'vow': 'נדר',
  'Vow': 'נדר', 'punishment': 'עונש', 'Punishment': 'עונש', 'a poor man': 'an עני', 'A poor man': 'An עני', 'the poor man': 'the עני',
  'The poor man': 'The עני', 'a fifth': 'a חֹמֶשׁ', 'A fifth': 'A חֹמֶשׁ', 'the fifth and': 'the חֹמֶשׁ and', 'The fifth and': 'The חֹמֶשׁ and', 'the fifth does': 'the חֹמֶשׁ does',
  'The fifth does': 'The חֹמֶשׁ does', 'the fifth did': 'the חֹמֶשׁ did', 'The fifth did': 'The חֹמֶשׁ did', 'pay the fifth': 'pay the חֹמֶשׁ', 'Pay the fifth': 'Pay the חֹמֶשׁ', 'added fifth': 'added חֹמֶשׁ',
  'Added fifth': 'Added חֹמֶשׁ', 'treasurer': 'גזבר', 'Treasurer': 'גזבר', 'seal': 'חותם', 'Seal': 'חותם', 'seals': 'חותמות',
  'Seals': 'חותמות', 'gedi seal': 'חותם of גדי', 'Gedi seal': 'חותם of גדי', 'the song': 'the שיר', 'The song': 'The שיר', "Levi'im's song": 'שיר of the לויים',
  'courtyard': 'חצר', 'Courtyard': 'חצר', 'courtyard of the Mishkan': 'חצר המשכן', 'Courtyard of the Mishkan': 'חצר המשכן', 'hangings': 'קלעים', 'Hangings': 'קלעים',
  'planks': 'קרשים', 'Planks': 'קרשים', 'sockets': 'אדנים', 'Sockets': 'אדנים', 'goat-hair curtains': 'יריעות עיזים', 'Goat-hair curtains': 'יריעות עיזים',
  'curtains of goat hair': 'יריעות עיזים', 'Curtains of goat hair': 'יריעות עיזים', 'woven curtains': 'woven יריעות', 'Woven curtains': 'Woven יריעות', 'curtains and skins': 'יריעות and skins', 'Curtains and skins': 'יריעות and skins',
  'gold clasps': 'קרסי זהב', 'Gold clasps': 'קרסי זהב', 'a middle bar': 'the בריח התיכון', 'A middle bar': 'The בריח התיכון', 'its poles': 'its בדים', 'Its poles': 'Its בדים',
  'the poles rest': 'the בדים rest', 'The poles rest': 'The בדים rest', 'copper net': 'מכבר הנחושת', 'Copper net': 'מכבר הנחושת', 'vessels': 'כלים', 'Vessels': 'כלים',
  'wood store': 'לשכת העצים', 'Wood store': 'לשכת העצים', 'witnesses': 'עדים', 'Witnesses': 'עדים', 'the warning': 'the התראה', 'The warning': 'The התראה',
  'witnesses and warning': 'עדים and התראה', 'Witnesses and warning': 'עדים and התראה', 'trumpets': 'חצוצרות', 'Trumpets': 'חצוצרות', 'table of the fats': 'שולחן הַחֲלָבִים', 'Table of the fats': 'שולחן הַחֲלָבִים',
  'a bird olah': 'an עולת העוף', 'A bird olah': 'An עולת העוף', 'a bird chatas': 'a חטאת העוף', 'A bird chatas': 'A חטאת העוף', 'the wine, oil and flour': 'the יין, שמן and סולת', 'Pour oil from the log': 'Pour שמן from the לוג',
  'log of oil': 'לוג שמן', 'wicks and oil': 'פתילות and שמן', 'Mizbeach of copper': 'מזבח הנחושת', 'the bowl': 'the מזרק', 'The bowl': 'The מזרק', 'a bowl, and': 'a מזרק, and',
  'fuller bowl': 'fuller מזרק', 'the Bayis': 'the בית', 'The Bayis': 'The בית', 'whole Bayis': 'whole בית', 'the Yam': 'the ים', 'The Yam': 'The ים',
  'Dvir': 'דביר', 'Yachin': 'יכין', 'Boaz': 'בועז', 'menoros': 'מנורות', 'pesukim': 'פסוקים', 'Chazal': 'חז״ל',
  'Radak': 'רד״ק', 'Malbim': 'מלבי״ם', 'Yerushalmi': 'ירושלמי', 'Targum Yonasan': 'תרגום יונתן', 'Melachim I': 'מלכים א', 'Melachim says': 'מלכים says',
  'Divrei Hayamim II': 'דברי הימים ב', 'Divrei Hayamim': 'דברי הימים', 'Shaar HaElyon': 'שער העליון', 'Shaar Shalleches': 'שער שלכת', 'Shaar Sur': 'שער סור', 'Shaar HaYesod': 'שער היסוד',
  'Shaar HeChadash': 'שער החדש', 'Chatzar HaKohanim': 'חצר הכהנים', 'Lishkas Gemaryahu': 'לשכת גמריהו', 'inner court': 'חצר הפנימית', 'lamps of the menoros': 'נרות of the מנורות', 'Both altars': 'Both מזבחות',
  'silver sockets': 'אדני כסף', 'bars of the planks': 'בריחים of the קרשים', 'The bars go': 'The בריחים go', 'an inner court': 'a חצר פנימית', 'Menorah': 'מנורה', 'Beis Hamoked': 'בית המוקד',
  'Beis Garmu': 'בית גרמו', 'Migdal Eder': 'מגדל עדר', 'Kislev': 'כסלו', 'Barkai': 'ברקאי', 'korban Pesach': 'קרבן פסח', 'avodah zarah': 'עבודה זרה',
  'western lamp': 'נר המערבי', 'ashes': 'דשן', 'the ashes are taken off': 'the דשן is taken off', 'the fires are arranged': 'the מערכות are arranged', 'Bein hashmashos': 'בין השמשות', 'Korban Pesach': 'קרבן פסח',
  'morning tamid': 'תמיד של שחר', 'afternoon tamid': 'תמיד של בין הערביים', 'limbs and fats': 'אברים and אימורים', 'sunrise': 'הנץ החמה', 'Sunrise': 'הנץ החמה', "ma'amad": 'מעמד',
  "Ma'amad": 'מעמד', 'maamad': 'מעמד', "anshei ma'amad": 'אנשי מעמד', "rosh hama'amad": 'ראש המעמד', 'magreifah': 'מגרפה', 'kinor': 'כינור',
  'kinoros': 'כינורות', 'nevalim': 'נבלים', 'cymbals': 'מצלתיים', 'cymbal': 'צלצל', 'tekiah': 'תקיעה', 'teruah': 'תרועה',
  'perek': 'פרק', 'neilah': 'נעילה', 'shacharis': 'שחרית', 'tefillos': 'תפילות', 'tefillah': 'תפילה', 'Mitznefes': 'מצנפת',
  'mitznefes': 'מצנפת', 'Michnasayim': 'מכנסיים', 'Kesones': 'כתונת', 'Avnet': 'אבנט', 'Tzitz': 'ציץ', 'tzitz': 'ציץ',
  'Me’il': 'מעיל', 'me’il': 'מעיל', "me'il": 'מעיל', 'Ephod': 'אפוד', 'ephod': 'אפוד', 'Kodesh LaHashem': 'קודש לה׳',
  'the Name on it': 'the שם on it', 'machavas': 'מחבת', 'issaron': 'עשרון', 'half-issaron': 'חצי עשרון', 'Half an issaron': 'חצי עשרון', 'half an issaron': 'חצי עשרון',
  'lugin': 'לוגין', 'revi’is': 'רביעית', 'tufinei': 'תופיני', 'half a kometz': 'חצי קומץ', 'Bereishis': 'בראשית', 'Ish Har Habayis': 'איש הר הבית',
  'moadim': 'מועדים', 'On erev Shabbos': 'בערב שבת', 'erev Shabbos': 'ערב שבת', 'navi': 'נביא', 'Raavad': 'ראב״ד', 'Tzofim': 'צופים',
  'Tzuras HaBayis': 'צורת הבית', 'Metzudas David': 'מצודת דוד', "korban oleh v'yored": 'קרבן עולה ויורד', "Korban oleh v'yored": 'קרבן עולה ויורד', 'rabbinic issur': 'איסור דרבנן', 'gatekeepers': 'שוערים',
  'gatekeeper': 'שוער', 'mourner': 'אבל', 'Baruch Hashem, the G-d of Yisrael': 'ברוך ה׳ אלקי ישראל', 'Hashem, the G-d of Yisrael': 'ה׳ אלקי ישראל', 'shalom alecha': 'שלום עליך', 'Hakol shalom': 'הכול שלום',
  'eight garments': 'שמונה בגדים', 'Shalom': 'שלום', 'a mourner': 'an אָבֵל', 'A mourner': 'An אבל', 'a rabbinic issur': 'an איסור דרבנן', 'Hashem, the G-d of Yisrael, has': 'ה׳ אלקי ישראל has',
  'half a kometz of levonah': 'חצי קומץ לבונה', 'zerikah': 'זריקה', 'chalah': 'חלה', 'Chalah': 'חלה', 'chalos': 'חלות', 'the shir': 'the שיר',
  'The shir': 'The שיר', 'the outer court': 'the חצר החיצונה', 'The outer court': 'The חצר החיצונה', 'an ulam': 'an אולם', 'the ulam': 'the אולם', 'Lishkos HaKodesh': 'לשכות הקודש',
  'Yechezkel': 'יחזקאל', 'the sefer': 'the ספר', 'the tumah': 'the טומאה', 'Tuvyah': 'טוביה', 'lobe of the liver': 'יותרת הכבד', 'The two kidneys': 'The שתי כליות',
  'the two kidneys': 'the שתי כליות', 'The tail': 'The אליה', 'the tail too': 'the אליה too', 'The fat': 'The חֵלֶב', 'neder': 'נדר', 'Pasul': 'פסול',
  'Kasher': 'כשר', 'bundles': 'כריכות', 'Kaleh Orev': 'כָּלֵה עוֹרֵב', 'the omer': 'the עומר', 'large maarachah': 'מערכה הגדולה', 'The ashes are off': 'The דשן is off',
  'av beis din': 'אב בית דין', 'the Nasi': 'the נשיא', 'The Nasi': 'The נשיא', 'chayav malkus': 'חייב מלקות', 'chayav misah bidei shamayim': 'חייב מיתה בידי שמיים', 'the house of Dovid': 'בית דוד',
  'esrog': 'אתרוג', 'esrogim': 'אתרוגים', 'lulavim': 'לולבים', 'pitom': 'פיטם', 'Baitusim': 'בייתוסים', 'Tzedokim': 'צדוקים',
  'Kutim': 'כותים', 'Mekudash': 'מקודש', 'Har Hamishchah': 'הר המשחה', 'Beis Yaazek': 'בית יעזק', 'Bavel': 'בבל', 'Hekdesh': 'הֶקְדֵּשׁ',
  'Erev Shabbos': 'ערב שבת', 'On Erev Shabbos': 'בערב שבת', 'on Erev Shabbos': 'בערב שבת', 'olei regel': 'עולי רגל', 'Lishkas Haparvah': 'לשכת בית הפרווה', 'Shiloach': 'שילוח',
  'the sons of Aharon': 'בני אהרן', 'Mizbeach Haketores': 'מזבח הקטורת', 'Maaleh Adumim': 'מעלה אדומים', 'zuz': 'זוז', 'leviim': 'לוויים', 'eilim': 'אילים',
  'Not into the bowl': 'Not into the ספל', 'lulav': 'לולב', 'aravos': 'ערבות', 'aravah': 'ערבה', 'hadasim': 'הדסים', 'tzaftzafah': 'צפצפה',
  'Simchas Beis Hashoevah': 'שמחת בית השואבה', 'Chol Hamoed': 'חול המועד', 'Chol Hamoed Sukkos': 'חול המועד סוכות', 'Hallel': 'הלל', 'Shir Hamaalos': 'שיר המעלות', 'Motza': 'מוצא',
  'bazichin': 'בזיכין', 'mishmar': 'משמר', 'Haazinu': 'האזינו', 'Lefanai tamid': 'לְפָנַי תמיד', 'lefanai tamid': 'לְפָנַי תמיד', 'matzah': 'מצה',
  'Nisan': 'ניסן', 'korban pesach': 'קרבן פסח', 'Ve’etzem lo sishberu vo': 'ועצם לא תשברו בו', 'lo sizbach al chametz': 'לא תזבח על חמץ', 'Hodu laHashem ki tov': 'הודו לה׳ כי טוב', 'Ana Hashem hoshia na': 'אנא ה׳ הושיעה נא',
  'Ana Hashem, hoshia na': 'אנא ה׳, הושיעה נא', 'Ana Hashem, hatzlicha na': 'אנא ה׳, הצליחה נא', 'Yofi lach, Mizbeach': 'יופי לך מזבח', 'kinnor': 'כינור', 'kinnoros': 'כינורות', 'chossid': 'חסיד',
  'Tekiah': 'תקיעה', 'Teruah': 'תרועה', 'simchah': 'שמחה', 'Dovid Hamelech': 'דוד המלך', 'anshei maaseh': 'אנשי מעשה', 'zekeinim': 'זקנים',
  'four minim': 'ארבעת המינים', 'tefach': 'טפח', 'kodashim': 'קודשים', 'Lulav': 'לולב', 'great chachamim': 'great חכמים', 'greatest chachamim': 'greatest חכמים',
  'Hand him the bowl': 'Hand him the bowl', 'great menorahs': 'great מנורות', 'golden menorahs': 'golden מנורות', 'beis midrash': 'בית מדרש', 'aveiros': 'עבירות', 'kasher': 'כשר',
  'mishmaros': 'משמרות', 'the first light of dawn': 'עלות השחר', 'muchni': 'מוכני', 'Ben Katin': 'בן קטין', 'The shechitah': 'The שחיטה', 'The tail end': 'The עוקץ',
  'the tail end': 'the עוקץ', 'is the bowl for the blood': 'is the bowl for the דם', 'bigdei kehunah': 'בגדי כהונה', 'the place of immersion': 'the בית הטבילה', 'hakol shalom': 'הכול שלום', 'Shalom, hakol shalom': 'שלום, הכול שלום',
  'king’s courtyard': 'king’s courtyard', 'inside with the fire': 'inside with the fire', 'get warm by the fire': 'get warm by the fire', 'wins the ashes': 'wins the תרומת הדשן', 'Lishkas HaTelaim': 'לשכת הטלאים', 'pishpesh': 'פשפש',
  'pispasin': 'פספסין', 'Middos 1:6 with Rambam’s commentary': 'מידות א, ו עם פירוש הרמב״ם', 'Tamid 3:3 lists': 'תמיד ג, ג lists', 'kelim': 'כלים', 'parshah': 'פרשה', 'sefer Torah': 'ספר תורה',
  'machlokes': 'מחלוקת', 'This mishnah': 'This משנה', 'this mishnah': 'this משנה', 'avisi, pashati, chatasi': 'עויתי, פשעתי, חטאתי', 'chatasi, avisi, pashati': 'חטאתי, עויתי, פשעתי', 'Baruch shem kevod malchuso le’olam va’ed': 'ברוך שם כבוד מלכותו לעולם ועד',
  'Ana Hashem': 'אנא ה׳', 'write and say “Hashem”': 'write and say “השם”', 'Kalpi': 'קלפי', 'two lots': 'two גורלות', 'the lots': 'the גורלות', 'The lots': 'The גורלות',
  'which lot': 'which גורל', 'Mishlei': 'משלי', 'shisin': 'שיתין', 'mishnayos': 'משניות', 'Mishnayos': 'משניות', 'meforshim': 'מפרשים',
  'Avtinas': 'אבטינס', 'Garmu': 'גרמו', 'wine is not put on': 'יין is not put on', 'Donated wine': 'Donated יין', 'donated wine': 'donated יין', 'if wine on': 'if יין on',
  'Ishi Kohen Gadol': 'אישי כהן גדול', 'Achas ve’achas': 'אחת ואחת', 'Achas u’shtayim': 'אחת ושתיים', 'Achas ve’shalosh': 'אחת ושלוש', 'Achas ve’arba': 'אחת וארבע', 'Achas ve’chamesh': 'אחת וחמש',
  'Achas ve’shesh': 'אחת ושש', 'Achas ve’sheva': 'אחת ושבע', 'Achas': 'אחת', 'LaHashem chatas': 'לה׳ חטאת', 'Acharei mos': 'אחרי מות', 'Ach be’asor': 'אך בעשור',
  'Uve’asor': 'ובעשור', 'uvnei Aharon am kedoshecha': 'ובני אהרן עַם קְדוֹשֶׁךָ', 'Me’al hamizbeach milifnei Hashem': 'מעל המזבח מלפני ה׳', 'Lifnei Hashem tit’haru': 'לפני ה׳ תטהרו', 'Tit’haru': 'תטהרו', 'Beyad ish iti': 'ביד איש עתי',
  'Vehinicham sham': 'והניחם שם', 'Kohanim Gedolim': 'כהנים גדולים', 'kehunah': 'כהונה', 'parnassah': 'פרנסה', 'Lishkas Palhedrin': 'לשכת פלהדרין', 'sifrei Torah': 'ספרי תורה',
  'brachos': 'ברכות', 'chazan': 'חזן', 'hazayos': 'הזאות', 'Iyov': 'איוב', 'Bamidbar': 'במדבר', 'techum': 'תחום',
  'amen': 'אמן', 'Amen': 'אמן', 'Moshe Rabbeinu': 'משה רבנו', 'moves the bowl': 'moves the bowl', 'The lot for Hashem': 'The גורל for ה׳', 'the lot for Hashem': 'the גורל for ה׳',
  'Each lot goes': 'Each גורל goes', 'Raise the lot': 'Raise the גורל', 'two golden lots': 'two golden גורלות', 'Two golden lots': 'Two golden גורלות', 'talmid chacham': 'תלמיד חכם', 'talmidei chachamim': 'תלמידי חכמים',
  'coals and ash on top': 'גחלים and ash on top', 'Yericho': 'ירחו', 'Lod': 'לוד', 'Yavneh': 'יבנה', 'Chevron': 'חברון', "Modi'in": 'מודיעין',
  'Modi’in': 'מודיעין', 'Beis Lechem': 'בית לחם', 'Beis Kerem': 'בית כרם', 'Ein Gedi': 'עין גדי', 'Sartava': 'סרטבא', 'Alexandria': 'אלכסנדריה',
  'Akko': 'עכו', 'Kidron': 'קדרון', 'Azazel': 'עזאזל', 'Ein Eitam': 'עין עיטם', 'Eitam': 'עיטם', 'Tzuk': 'צוק',
  'Melo chofnav': 'מלא חפניו', 'A kohen with a bowl': 'A כהן with a bowl', 'Put them in the bowl': 'Put them in the bowl', 'wait in the bowl': 'wait in the bowl', 'northeast corner of the Ezras Nashim': 'northeast corner of the עזרת נשים', 'chamber in the northeast corner': 'chamber in the northeast corner',
  'Lishkas Ha’etzim, in the northeast corner': 'לשכת העצים, in the northeast corner', 'Lishkas Ha’etzim': 'לשכת העצים', 'The big fire is for': 'The big fire is for', 'kohen by the fire': 'כהן by the fire', 'comes for the fire': 'comes for the fire', 'zecher tzaddik livrachah': 'זכר צדיק לברכה',
  'esronim': 'עשרונים', 'the Water Gate': 'שער המים', 'The kaf is a spoon for': 'The כף is a spoon for', 'Avodas Yom Hakippurim': 'עבודת יום הכיפורים', 'even hashesiyah': 'אבן השתייה', 'Vayikra': 'ויקרא',
  'chatu': 'חטאו', 'viduyim': 'וידויים', 'eimurim': 'אימורים', 'Eimurim': 'אימורים', 'The next mishnah': 'The next משנה', 'Me’ilah': 'מעילה',
  'me’ilah': 'מעילה', 'Nachal Kidron': 'נחל קדרון', 'Beis Chadudo': 'בית חדודו', 'Chumash Hapekudim': 'חומש הפקודים', 'put them in a bowl': 'put them in a bowl', 'Bavliyim': 'בבליים',
  'Hadek heitev, hadek heitev': 'הדק היטב, היטב הדק', 'chelbenah': 'חלבנה', 'A log of oil': 'A לוג of oil', 'isaron': 'עשרון', 'Isaron': 'עשרון', 'minchas chotei': 'מנחת חוטא',
  'Minchas chotei': 'מנחת חוטא', 'minchas kena’os': 'מנחת קנאות', 'minchas nedavah': 'מנחת נדבה', 'Minchas soles': 'מנחת סולת', 'Minchas machavas': 'מנחת מחבת', 'Minchas marcheshes': 'מנחת מרחשת',
  'marcheshes': 'מרחשת', "ma'afeh tanur": 'מאפה תנור', "Ma'afeh tanur": 'מאפה תנור', 'Ma’afeh tanur': 'מאפה תנור', 'ma’afeh tanur': 'מאפה תנור', 'One log for': 'One לוג for',
  'one log for': 'one לוג for', 'A log is': 'A לוג is', 'less than a log': 'less than a לוג', 'three log,': 'three לוג,', 'Three log of': 'Three לוג of', 'Four log of': 'Four לוג of',
  'Six log of': 'Six לוג of', 'a hin': 'a הין', 'an eifah': 'an איפה', 'Melikah': 'מליקה', 'neveilah': 'נבלה', 'siman is': 'סימן is',
  'simanim': 'סימנים', 'golah': 'גולה', 'mikveh': 'מקווה', 'mil': 'מיל', 'LeDavid Mizmor': 'לדוד מזמור', 'Yigdal': 'יגדל',
  'Ein Keilokeinu': 'אין כאלוקינו', 'Hodu': 'הודו', 'Hashem Malach': 'ה׳ מלך', 'Mizmor Shir': 'מזמור שיר', 'menorahs': 'מנורות', 'halacha': 'הלכה',
  'the mishnah': 'the משנה', 'regalim': 'רגלים', 'temidim': 'תמידין', 'musafim': 'מוספים', 'lugim': 'לוגים', 'lug': 'לוג',
  'erev Pesach': 'ערב פסח', 'Hoshana Rabbah': 'הושענא רבה', 'Shemini Atzeres': 'שמיני עצרת', 'minhag': 'מנהג', 'nevi’im': 'נביאים', 'tekios': 'תקיעות',
  'Tzeduki': 'צדוקי', 'Tzedukim': 'צדוקים', 'Beis Hashoevah': 'בית השואבה', 'Ani vaho': 'אני והו', 'ana Hashem': 'אנא ה׳', 'sukkah': 'סוכה',
  'Bilgah': 'בילגה', 'An inner court': 'A חצר פנימית', 'Batei Mikdash': 'בתי מקדש', 'Shechinah': 'שכינה', 'Urim VeTumim': 'אורים ותומים', 'urim vetumim': 'אורים ותומים',
  'ruach hakodesh': 'רוח הקודש', 'Shemen hamishchah': 'שמן המשחה', 'shemen hamishchah': 'שמן המשחה', 'Keruvim': 'כרובים', 'Ketores': 'קטורת', 'Korbanos': 'קרבנות',
  'Machlokes': 'מחלוקת', 'luchos': 'לוחות', 'Shiloh': 'שילה', 'Gilgal': 'גלגל', 'Nov and Givon': 'נוב and גבעון', 'Har HaMoriah': 'הר המוריה',
  'Mashiach': 'משיח', 'Tisha b’Av': 'תשעה באב', 'The nasi': 'The נשיא', 'nesi’im': 'נשיאים', 'mahn': 'מָן', 'bamah': 'במה',
  'shitim wood': 'עצי שיטים', 'Shitim wood': 'עצי שיטים', 'Targum': 'תרגום', 'Neviim': 'נביאים', 'Hakhel': 'הקהל', 'Bnei Kehas': 'בני קהת',
  'Bnei Tzadok': 'בני צדוק', 'shevatim': 'שבטים', 'Ruach hakodesh': 'רוח הקודש', 'maaser sheni': 'מעשר שני', 'Mikra': 'מקרא', 'Tzion': 'ציון',
  'The cheder': 'The חדר', 'the cheder': 'the חדר', 'a cheder': 'a חדר', 'a mitzvah': 'a מצווה', 'the brachah': 'the ברכה', 'Bigdei kehunah': 'בגדי כהונה',
  'The oil seller': 'The oil seller', 'keilim': 'כלים', 'Read Yoma, Sukkah and Tamid': 'Read יומא, סוכה and תמיד', 'Birkas Kohanim': 'ברכת כהנים', 'Lishkas Hagazis': 'לשכת הגזית', 'Beis Hanitzotz': 'בית הניצוץ',
  'Beis Hachalifos': 'בית החליפות', 'Yoma perek 2': 'יומא פרק ב', 'Middos 2:6': 'מידות ב, ו', 'pours it into the bowl': 'pours it into the ספל', 'into the other bowl': 'into the other ספל', 'The oil tree': 'The oil tree',
  'of oil trees': 'of oil trees', 'turn to ash': 'turn to ash', 'almost ash': 'almost ash', 'flour offering': 'מנחה', 'the flour and wine': 'the סולת and the יין', 'flour and chavitin': 'סולת and חביתין',
  'Chavitin': 'חביתין', 'bracha': 'ברכה', 'mizmor': 'מזמור', 'tapuach': 'תפוח', 'keri': 'קרי', 'tevilah': 'טבילה',
  'Birah': 'בירה', 'tarkav': 'תרקב', 'lesech': 'לתך', 'psachter': 'פסכתר', 'metuteles': 'מטוטלת', 'se’ah': 'סאה',
  'three hundred kor': 'three hundred כור', 'beitzim': 'ביצים', 'shofar': 'שופר', 'Vehayah im shamoa': 'והיה אם שמוע', 'Vayomer': 'ויאמר', 'Emes veyatziv': 'אמת ויציב',
  'Ahavah Rabbah': 'אהבה רבה', 'Ahavas Olam': 'אהבת עולם', 'our Elokim': 'אלקינו', 'Elokim': 'אלקים', 'Kel': 'קל', 'rosh hama’amad': 'ראש המעמד',
  'tanna': 'תנא', 'akeidah': 'עקידה', 'parsaos': 'פרסאות', 'nevuah': 'נבואה', 'rovim': 'רובים', 'gever': 'גבר',
  'holy garments': 'בגדי קודש', 'Ten Commandments': 'עשרת הדברות', 'erev Yom Tov': 'ערב יום טוב', 'Sinai': 'סיני', 'On one is written pants, on one tunic, on one hat, on one belt': 'On one is written מכנסיים, on one כתונת, on one מצנפת, on one אבנט', 'kohanim did (43b)': 'כהנים did (מג ע״ב)',
  'simchah (45a)': 'שמחה (מה ע״א)', 'lugin (52b)': 'לוגין (נב ע״ב)', 'magreifah of 5:6': 'מגרפה of ה, ו', 'the flour offering': 'the מנחה', 'Two bowls of silver': 'Two ספלים of silver', 'poured into each bowl': 'poured into each ספל',
  'Read Yoma, Sukkah, Tamid and Middos': 'Read יומא, סוכה, תמיד and מידות', 'Mishneh Torah': 'משנה תורה', 'Retzeh': 'רצה', 'Sim Shalom': 'שים שלום', 'nisuch': 'ניסוך', 'bird chataos': 'bird חטאות',
  'The mishnah': 'The משנה', 'the parah': 'the פרה', 'the bechoros': 'the בכורות', 'keturos': 'קטורות', 'Yavan': 'יון', 'the shis': 'the שית',
  'traksin': 'טרקסין', 'milas': 'מילת', 'Beis Hamitbachayim': 'בית המטבחיים', 'the gate Nitzotz': 'שער הניצוץ', 'the parah adumah': 'the פרה אדומה', 'Read Yoma, Sukkah, Tamid, Middos and parts of Yechezkel': 'Read יומא, סוכה, תמיד, מידות and parts of יחזקאל',
  'kalah orev': 'כָּלֵה עוֹרֵב', 'one amah for the kiyur': 'one אמה for the כיור', 'roshei pispasin': 'ראשי פספסין', 'Tanach': 'תנ״ך', 'kitor': 'קיטור', 'Peirush': 'פירוש',
  'ariel': 'אריאל', 'chalafim': 'חלפים', 'every mishnah': 'every משנה', 'Har Hazeisim': 'הר הזיתים', 'Tiferes Yisrael': 'תפארת ישראל', 'inner chataos': 'inner חטאות',
  'The shis': 'The שית', 'Milas': 'מילת', 'for the kiyur': 'for the כיור', 'the name of the bowl': 'the name of the bowl', 'tevilos': 'טבילות', 'Lishkas Parhedrin': 'לשכת פרהדרין',
  'Parhedrin': 'פרהדרין', 'our nun': 'our נו״ן', 'or Midrash': 'or מדרש', 'in Tamid perek 1': 'in תמיד פרק א', 'The ulam': 'The אולם', 'The malach': 'The מלאך',
  'the malach': 'the מלאך', 'A malach': 'A מלאך', 'inner Bayis': 'inner בית', 'this Bayis': 'this בית', 'Tzuras Habayis': 'צורת הבית', 'the nasi': 'the נשיא',
  'say nasi': 'say נשיא', 'kodesh kodashim': 'קודש קודשים', 'a yovel': 'a יובל', 'a zeres': 'a זרת', 'A zeres': 'A זרת', 'one zeres': 'one זרת',
  'the melech hamashiach': 'the מלך המשיח', 'techias hameisim': 'תחיית המתים', 'means ratzon': 'means רצון', 'a neis': 'a נס', 'The chazeh': 'The חזה', 'the chazeh': 'the חזה',
  'the shok': 'the שוק', 'the keruv': 'the כרוב', 'one keruv': 'one כרוב', 'the Ohel': 'the אוהל', 'The Ohel': 'The אוהל', 'the Harel': 'the הראל',
  'the Ariel': 'the אריאל', 'the atikim': 'the אתיקים', 'the Aravah': 'the ערבה', 'The Aravah': 'The ערבה', 'the zevach': 'the זבח', 'the Ohel Moed': 'the אוהל מועד',
  'The Ohel Moed': 'The אוהל מועד', 'Bikkurim': 'ביכורים', 'bikkurim': 'ביכורים', 'demai': 'דמאי', 'Demai': 'דמאי', 'the pesach': 'the פסח',
  'The pesach': 'The פסח', 'a pesach': 'a פסח', 'A pesach': 'A פסח', 'his pesach': 'his פסח', 'their pesach': 'their פסח', 'their pesachim': 'their פסחים',
  'the chachamim': 'the חכמים', 'The chachamim': 'The חכמים', 'a ma’amad': 'a מעמד', 'the ma’amad': 'the מעמד', 'their ma’amad': 'their מעמד', 'twenty-four ma’amados': 'twenty-four מעמדות',
  'kesubah': 'כתובה', 'in taharah': 'in טהרה', 'a chaver': 'a חבר', 'whole kahal': 'whole קהל', 'a kahal': 'a קהל', 'the eidah': 'the עדה',
  'an eidah': 'an עדה', 'no milah': 'no מילה', 'a milah': 'a מילה', 'the Sifrei': 'the ספרי', 'Read Yoma, Tamid': 'Read יומא, תמיד', 'parts of Pesachim, Sukkah': 'parts of פסחים, סוכה',
  'temurah': 'תמורה', 'the mumim': 'the מומים', 'no mumim': 'no מומים', 'the mum': 'the מום', 'karshinah': 'כרשינה', 'tevallul': 'תבלול',
  'dak': 'דק', 'an aveirah': 'an עבירה', 'the Chachamim': 'the חכמים', 'The Chachamim': 'The חכמים', 'of an eifah': 'of an איפה', 'parts of Pesachim, Shekalim, Sukkah': 'parts of פסחים, שקלים, סוכה',
  'Zevachim and Yechezkel': 'זבחים and יחזקאל', 'half shekel': 'חצי שקל', 'shekel': 'שקל', 'shekalim': 'שקלים', 'medinah': 'מדינה', 'amarkalin': 'אמרכלים',
  'Tosefta': 'תוספתא', 'the Tosefta': 'the תוספתא', 'taharah': 'טהרה', 'karkov': 'כרכוב', 'chacham': 'חכם', 'a zavah': 'a זבה',
  'tumah': 'טומאה', 'our mishnah': 'our משנה', 'yamim tovim': 'ימים טובים', 'kilayim': 'כלאיים', 'the Megilah': 'the מגילה', 'mikvaos': 'מקוואות',
  'shofaros': 'שופרות', 'Tishrei': 'תשרי', 'Sivan': 'סיוון', 'Elul': 'אלול', 'twenty-ninth of Av': 'twenty-ninth of אב', 'Yisraelim': 'ישראלים',
  'geirim': 'גרים', 'chataos': 'חטאות', 'parochos': 'פרוכות', 'halachos': 'הלכות', 'Bechoros': 'בכורות', 'tefillin': 'תפילין',
  'Levonah': 'לבונה', 'the pakia': 'the פקיע', 'mekudash': 'מקודש', 'shtei halechem': 'שתי הלחם', '“Higadeti hayom…”': '״הגדתי היום…״', '“Higadeti hayom”': '״הגדתי היום״',
  '“Harninu leilokim uzeinu”': '״הרנינו לאלקים עוזנו״', '“Kol Hashem yachil midbar”': '״קול ה׳ יחיל מדבר״', '“chametz te’afenah”': '״חמץ תאפינה״', 'Matzah': 'מצה', 'Chametz': 'חמץ', 'Devarim': 'דברים',
  'the right shir': 'the right שיר', 'weekday shir': 'weekday שיר', 'special shir': 'special שיר', 'only until Minchah': 'only until מנחה', 'is Minchah now': 'is מנחה now', 'the nes': 'the נס',
  'Beis Shammai': 'בית שמאי', 'Beis Hillel': 'בית הלל', 'mezuzah': 'מזוזה', 'par he’elem davar': 'פר העלם דבר', 'par hodaah': 'פר הודאה', 'minchas soles': 'מנחת סולת',
  'treifah': 'טרפה', 'beis hakosos': 'בית הכוסות', 'talmid': 'תלמיד', 'nasi': 'נשיא', 'nefesh': 'נפש', 'Churban': 'חורבן',
  'asher': 'אשר', 'ashrei': 'אשרי', 'Three isaron': 'Three עשרונים', 'vow nezirus': 'vow נזירות', 'into coal': 'into גחלים', 'once it is ash': 'once it is אפר',
  'shifchah charufah': 'שפחה חרופה', 'milah': 'מילה', 'mikvah': 'מקווה', 'Kapores': 'כפורת', 'Shilo': 'שילה', 'Nov': 'נוב',
  'Givon': 'גבעון', 'bamos': 'במות', 'Bamos': 'במות', 'mizbeach': 'מזבח', 'gemara': 'גמרא', 'temidin': 'תמידים',
  'Kodashim': 'קודשים', 'birah': 'בירה', 'Har Sinai': 'הר סיני', 'Pesukei Dezimrah': 'פסוקי דזמרה', 'asham of doubt': 'אשם תלוי', 'Kodashim kalim': 'קודשים קלים',
  'onen': 'אונן', 'Baisusim': 'ביתוסים', 'Bavliim': 'בבליים', 'Ein Socher': 'עין סוכר', 'Gagos Tzrifin': 'גגות צריפין', 'Tenufah': 'תנופה',
  'Hagashah': 'הגשה', 'ephah': 'איפה', 'Teves': 'טבת', 'lechem panim': 'לחם פנים', 'Temurah': 'תמורה', 'Challah': 'חלה',
  'the flat pan': 'the מחבת', 'the deep pan': 'the מרחשת', 'the parts for the fire': 'the אימורים', 'anointed kohen': 'כהן משיח', 'two isaron': 'two עשרונים', 'three isaron': 'three עשרונים',
  'twenty-four isaron': 'twenty-four עשרונים', 'sixty isaron': 'sixty עשרונים', 'Sixty isaron': 'Sixty עשרונים', 'Zevachim, Menachos and Yechezkel': 'זבחים, מנחות and יחזקאל', 'vidui': 'וידוי', 'any of the mitzvos': 'any of the מצוות',
  'half a log': 'half a לוג', 'quarter of a log': 'quarter of a לוג', 'a log and a half': 'a לוג and a half', 'With the log he': 'With the לוג he', 'quarter log': 'quarter לוג', 'half log': 'half לוג',
  'one log on': 'one לוג on', 'only its one log': 'only its one לוג', 'a hin, a log,': 'a הין, a לוג,', 'a quarter of a hin, a log': 'a quarter of a הין, a לוג', 'A log for every': 'A לוג for every', 'Half a log of water': 'Half a לוג of water',
  'poured one log': 'poured one לוג', 'Every isaron needs a whole log': 'Every עשרון needs a whole לוג', 'crop with its feathers': 'מוראה with its feathers', 'chatas of the kahal': 'חטאת of the קהל', 'of the regel': 'of the רגל', 'Lishkas HaNezirim': 'לשכת הנזירים',
  'Lishkas Beis Shmanya': 'לשכת בית שמניא', 'Sedom': 'סדום', 'istrokanis': 'איסתרוקנית', 'four log”': 'four לוג”', 'Three log would': 'Three לוג would', 'Six log are': 'Six לוג are',
  'on a limb': 'on an אבר', 'three log of water': 'three לוג of water', 'the southwestern corner': 'the קרן דרומית מערבית', 'The southwestern corner': 'The קרן דרומית מערבית', 'In the Lishkas HaNezirim': 'In לשכת הנזירים', 'Megillah': 'מגילה',
  'Purim': 'פורים', 'tzaddik': 'צדיק', 'chachamim': 'חכמים', 'a nes': 'a נס', 'Vayehi bimei Achashverosh': 'ויהי בימי אחשורוש', 'bnei gonvei eli': 'בני גונבי עלי',
  'western bowl': 'western ספל', 'eastern bowl': 'eastern ספל', 'Two silver bowls': 'Two silver ספלים', 'the wine bowl': 'the ספל of the יין', 'less than three log': 'less than three לוג', 'zachar': 'זכר',
  'breast and the right thigh': 'חזה and the שוק הימין', 'the lobe of the liver and the tail': 'the יותרת הכבד and the אליה', 'the chest and the right thigh': 'the חזה and the שוק הימין', 'The chest and the right thigh': 'The חזה and the שוק הימין', 'the chest, the right thigh': 'the חזה, the שוק הימין', 'The chest, the right thigh': 'The חזה, the שוק הימין',
  'the chest and the thigh': 'the חזה and the שוק', 'the camp of Yisrael': 'מחנה ישראל',
};
// The names in citations.
export const BOOKS = {
  'Rambam': 'רמב״ם', 'Rashi': 'רש״י', 'Bartenura': 'ר״ע מברטנורא', 'Kesef Mishneh': 'כסף משנה', 'Tosafos Yom Tov': 'תוספות יום טוב', 'Beis Habechirah': 'בית הבחירה',
  'Klei Hamikdash': 'כלי המקדש', 'Bias Hamikdash': 'ביאת המקדש', 'Issurei Mizbeach': 'איסורי מזבח', "Ma'aseh Hakorbanos": 'מעשה הקרבנות', 'Maaseh Hakorbanos': 'מעשה הקרבנות', 'Temidin Umusafin': 'תמידין ומוספין',
  'Pesulei Hamukdashin': 'פסולי המוקדשין', 'Avodas Yom Hakippurim': 'עבודת יום הכיפורים', "Me'ilah": 'מעילה', 'Shegagos': 'שגגות', 'Mechusrei Kapparah': 'מחוסרי כפרה', 'Nezirus': 'נזירות',
  'Temurah': 'תמורה', 'Bechoros': 'בכורות', 'Parah Adumah': 'פרה אדומה', "Tumas Tzara'as": 'טומאת צרעת', "De'os": 'דעות', 'Avel': 'אבל',
  'Sanhedrin': 'סנהדרין', 'Shekalim': 'שקלים', 'Chovel Umazik': 'חובל ומזיק', 'Rotzeach': 'רוצח', 'Teshuvah': 'תשובה', 'Korban Pesach': 'קרבן פסח',
  'Chagigah': 'חגיגה', 'Tefillah': 'תפילה', 'Mamrim': 'ממרים', 'Melachim': 'מלכים', 'Geneivah': 'גניבה', 'Kelim': 'כלים',
  'Yesodei Hatorah': 'יסודי התורה', 'Avodah Zarah': 'עבודה זרה', 'Mishnah Sanhedrin': 'משנה סנהדרין', 'Mishnah Kelim': 'משנה כלים', 'Avos': 'אבות', 'Middos': 'מידות',
  'Tamid': 'תמיד', 'Yoma': 'יומא', 'Sukkah': 'סוכה', 'Zevachim': 'זבחים', 'Menachos': 'מנחות', 'Makkos': 'מכות',
  'Keilim': 'כלים', 'Berachos': 'ברכות', 'Taanis': 'תענית', "Ta'anis": 'תענית', 'Bava Basra': 'בבא בתרא', 'Bava Kamma': 'בבא קמא',
  'Gittin': 'גיטין', 'Nedarim': 'נדרים', 'Kiddushin': 'קידושין', 'Kerisos': 'כריתות', 'Horayos': 'הוריות', 'Nazir': 'נזיר',
  'Negaim': 'נגעים', 'Parah': 'פרה', 'Pesachim': 'פסחים', 'Arachin': 'ערכין', 'Bikkurim': 'ביכורים', 'Shabbos': 'שבת',
  'Sotah': 'סוטה', 'Megillah': 'מגילה', 'Bereishis': 'בראשית', 'Shemos': 'שמות', 'Mechilta': 'מכילתא', 'Gezeilah': 'גזילה',
  'Mishnah Avos': 'משנה אבות', 'Mishnah Bava Kamma': 'משנה בבא קמא', 'Meilah': 'מעילה', "Ma'achalos Asuros": 'מאכלות אסורות', 'Mechirah': 'מכירה', 'Shevuos': 'שבועות',
  'Bachodesh': 'בחודש', 'Vayikra': 'ויקרא', 'Bamidbar': 'במדבר', 'Devarim': 'דברים', 'Yechezkel': 'יחזקאל', 'Tehillim': 'תהילים',
  'Melachim I': 'מלכים א', 'Melachim II': 'מלכים ב', 'Divrei Hayamim I': 'דברי הימים א', 'Vayikra Rabbah': 'ויקרא רבה', 'Mishnah Middos': 'משנה מידות', 'Mishnah Tamid': 'משנה תמיד',
  'Mishnah Yoma': 'משנה יומא', 'Mishnah Sukkah': 'משנה סוכה', 'Mishnah Zevachim': 'משנה זבחים', 'Mishnah Menachos': 'משנה מנחות', 'Mishnah Makkos': 'משנה מכות', 'Mishnah Keilim': 'משנה כלים',
  'Mishnah Berachos': 'משנה ברכות', 'Mishnah Taanis': 'משנה תענית', "Mishnah Ta'anis": 'משנה תענית', 'Mishnah Shekalim': 'משנה שקלים', 'Mishnah Gittin': 'משנה גיטין', 'Mishnah Kerisos': 'משנה כריתות',
  'Mishnah Horayos': 'משנה הוריות', 'Mishnah Nazir': 'משנה נזיר', 'Mishnah Negaim': 'משנה נגעים', 'Mishnah Parah': 'משנה פרה', 'Mishnah Pesachim': 'משנה פסחים', 'Mishnah Bikkurim': 'משנה ביכורים',
  'Mishnah Chagigah': 'משנה חגיגה', 'Mishnah Sotah': 'משנה סוטה', 'Rabbi Yehuda': 'רבי יהודה', 'Rabbi Eliezer ben Yaakov': 'רבי אליעזר בן יעקב', 'Rabbi Yosei HaGelili': 'רבי יוסי הגלילי', 'Abba Yosi ben Chanan': 'אבא יוסי בן חנן',
  'The Chachamim': 'חכמים', 'Rashi on Yechezkel': 'רש״י ליחזקאל', 'Tosafos Yom Tov on Middos': 'תוספות יום טוב למידות', 'Rav Chaim Naeh': 'הרב חיים נאה', 'Rav Moshe Feinstein': 'הרב משה פיינשטיין', 'Chazon Ish': 'חזון איש',
  'Divrei Hayamim II': 'דברי הימים ב', 'Yirmiyahu': 'ירמיהו', 'Eichah': 'איכה', 'Eruvin': 'עירובין', 'Yerushalmi Eruvin': 'ירושלמי עירובין', 'Radak': 'רד״ק',
  'Malbim': 'מלבי״ם', 'Rashi and Radak': 'רש״י ורד״ק', 'Radak and Malbim': 'רד״ק ומלבי״ם', 'with Rashi': 'עם רש״י', 'with Radak': 'עם רד״ק', 'with Rashi and Radak': 'עם רש״י ורד״ק',
  'Rashi and Radak on': 'רש״י ורד״ק על', 'Radak on': 'רד״ק על', 'Malbim on': 'מלבי״ם על', 'Chazal': 'חז״ל', 'as Rashi brings': 'כפי שמביא רש״י', 'as Radak brings': 'כפי שמביא רד״ק',
  'Targum Yonasan': 'תרגום יונתן', 'The first opinion': 'תנא קמא', 'Rabbi Elazar ben Shamua': 'רבי אלעזר בן שמוע', 'The commentary printed as Rashi': 'הפירוש המיוחס לרש״י', 'with the commentary printed as Rashi': 'עם הפירוש המיוחס לרש״י', 'The commentary printed as Rashi on Divrei Hayamim II': 'הפירוש המיוחס לרש״י לדברי הימים ב',
  'and the Malbim': 'ומלבי״ם', 'on Divrei Hayamim II': 'לדברי הימים ב', 'commentary on Mishnah Berachos': 'פירוש המשנה, ברכות', 'Tzuras HaBayis (by the author of Tosafos Yom Tov)': 'צורת הבית (לבעל תוספות יום טוב)', 'Rashi there': 'רש״י שם', 'Malbim there': 'מלבי״ם שם',
  'Radak and Malbim there': 'רד״ק ומלבי״ם שם', 'Metzudas David and Malbim there': 'מצודת דוד ומלבי״ם שם', 'Radak and Metzudas David': 'רד״ק ומצודת דוד', 'Rashi and Malbim': 'רש״י ומלבי״ם', 'Radak and Malbim on Yechezkel': 'רד״ק ומלבי״ם ליחזקאל', 'Rashi on Vayikra': 'רש״י לויקרא',
  'Rambam, Teshuvah': 'רמב״ם, תשובה', "Rambam, De'os": 'רמב״ם, דעות', 'Rambam, Chovel Umazik': 'רמב״ם, חובל ומזיק', 'Rashi, Gittin': 'רש״י, גיטין', 'Rashi, Bava Kamma': 'רש״י, בבא קמא', 'Rambam, Issurei Mizbeach': 'רמב״ם, איסורי מזבח',
  'Rambam, Sanhedrin': 'רמב״ם, סנהדרין', 'Rambam, Mamrim': 'רמב״ם, ממרים', 'Mishnah Rosh Hashanah': 'משנה ראש השנה', 'Rosh Hashanah': 'ראש השנה', 'Kiddush Hachodesh': 'קידוש החודש', 'Tosefta Pesachim': 'תוספתא פסחים',
  'Tosefta Sanhedrin': 'תוספתא סנהדרין', 'Shofar Sukkah Velulav': 'שופר וסוכה ולולב', 'Bartenura on Mishnah Tamid': 'ר״ע מברטנורא למשנה תמיד', 'Tosafos': 'תוספות', 'Yerushalmi': 'ירושלמי', 'Mishnah Arachin': 'משנה ערכין',
  'Yerushalmi Yoma': 'ירושלמי יומא', 'Shevisas Asor': 'שביתת עשור', 'Temidin': 'תמידין', 'Orach Chaim': 'אורח חיים', 'Yirmeyah': 'ירמיה', 'and so the Rambam': 'וכן ברמב״ם',
  'Lulav': 'לולב', 'Yeshayah': 'ישעיה', 'Klei HaMikdash': 'כלי המקדש', 'Ezra': 'עזרא', 'Chaggai': 'חגי', 'Tzuras HaBayis': 'צורת הבית',
  'Shmuel I': 'שמואל א', 'Brachos': 'ברכות', 'Ramban': 'רמב״ן', 'Koheles Rabbah': 'קהלת רבה', 'Mishlei': 'משלי', 'Chanukah': 'חנוכה',
  'Rashi, Shmuel I': 'רש״י, שמואל א', 'Rashi, Shabbos': 'רש״י, שבת', 'Rambam, Chanukah': 'רמב״ם, חנוכה', 'Bava Metzia': 'בבא מציעא', 'Mishnah Bava Metzia': 'משנה בבא מציעא', 'Mishnah Maaser Sheni': 'משנה מעשר שני',
  'Gezelah vaAveidah': 'גזילה ואבידה', 'Rambam, Gezelah vaAveidah': 'רמב״ם, גזילה ואבידה', 'Talmud Torah': 'תלמוד תורה', 'Rambam, Talmud Torah': 'רמב״ם, תלמוד תורה', 'Rambam, Avel': 'רמב״ם, אבל', 'Yerushalmi Megillah': 'ירושלמי מגילה',
  'Avos deRabbi Nosson': 'אבות דרבי נתן', 'Bemidbar': 'במדבר', 'Tiferes Yisrael': 'תפארת ישראל', 'Bava Kama': 'בבא קמא', 'Matnos Aniyim': 'מתנות עניים', 'Chullin': 'חולין',
  'Megillah Vachanukah': 'מגילה וחנוכה', 'Metzudas David': 'מצודת דוד', 'Metzudas David, Yechezkel': 'מצודת דוד, יחזקאל', 'Beitzah': 'ביצה', 'Mishnah Beitzah': 'משנה ביצה', 'Rashi, Beitzah': 'רש״י, ביצה',
  'Rambam, Shechitah': 'רמב״ם, שחיטה', 'Shechitah': 'שחיטה', 'Edus': 'עדות', 'Rambam, Edus': 'רמב״ם, עדות', 'To’en Venit’an': 'טוען ונטען', 'Rambam, To’en Venit’an': 'רמב״ם, טוען ונטען',
  'Rambam, Matnos Aniyim': 'רמב״ם, מתנות עניים', 'Peah': 'פאה', 'Rambam, Mikvaos': 'רמב״ם, מקוואות', 'Mishnah Eruvin': 'משנה עירובין', 'Mikvaos': 'מקוואות', 'Megillas Taanis': 'מגילת תענית',
  'Kislev': 'כסלו', 'Rambam, Issurei Biah': 'רמב״ם, איסורי ביאה', 'Issurei Biah': 'איסורי ביאה', 'Mishnah Kiddushin': 'משנה קידושין', 'Rambam, Me’ilah': 'רמב״ם, מעילה', 'Me’ilah': 'מעילה',
  'Mishnah Megillah': 'משנה מגילה', 'Rambam, Taaniyos': 'רמב״ם, תעניות', 'Taaniyos': 'תעניות',
};

// ---- how a line is looked up
const LATIN = /[A-Za-z]/, NUMERALS = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
export function numeral(n) { let s = ''; for (const [v, c] of NUMERALS) while (n >= v) { if (n === 15 || n === 16) return s + (n === 15 ? 'טו' : 'טז'); s += c; n -= v; } return s; }
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), longest = o => Object.keys(o).sort((a, b) => b.length - a.length).map(esc).join('|');
// A citation: "Middos 2:3, 2:6; Yoma 16a-b" becomes "מידות ב, ג; ב, ו; יומא טז ע״א-ע״ב".
const BOOK = new RegExp(`^(?:${longest(BOOKS)})$`, 'i'), book = new Map(Object.entries(BOOKS).map(([k, v]) => [k.toLowerCase(), v]));
const PLACE = /^(\d+)(?::(\d+)(?:-(\d+)(?::(\d+))?)?|([ab])(?:-(\d+)?([ab]))?)?$/;
const place = t => { const m = PLACE.exec(t); if (/^\d+-\d+$/.test(t)) return t.split('-').map(x => numeral(+x)).join('-'); if (!m) return null; const [, c, h, h2, h3, side, daf, side2] = m, n = x => numeral(+x), s = x => x === 'a' ? 'ע״א' : 'ע״ב'; return side ? `${n(c)} ${s(side)}${side2 ? `-${daf ? `${n(daf)} ` : ''}${s(side2)}` : ''}` : h ? `${n(c)}, ${n(h)}${h3 ? `-${n(h2)}, ${n(h3)}` : h2 ? `-${n(h2)}` : ''}` : n(c); };
function cite(text) {
  const out = []; let some = false;
  for (const part of text.replace(/–/g, '-').split('; ')) {
    const bits = []; for (const bit of part.split(', ')) { const m = /^(.*?)\s*([\d][\d:ab-]*)?$/.exec(bit), name = m?.[1], at = m?.[2] && place(m[2]); if (!m) return null; if (m[2] && !at) return null; if (name) { if (!BOOK.test(name)) return null; some = true; } bits.push([name && book.get(name.toLowerCase()), at]); }
    out.push(bits.map(([n, at], i) => (i ? (n ? ', ' : '; ') : '') + [n, at].filter(Boolean).join(' ')).join(''));
  }
  return some ? out.join('; ') : null;
}
// A line with blanks is cut at them. A blank such as {_name} takes any text as it is. Every way of filling them is tried, and each part has to have Hebrew of its own.
const blanks = () => Object.keys(HE).filter(k => /\{\w+\}/.test(k)).map(k => { const q = k.split(/\{(\w+)\}/); return { fixed: q.filter((_, i) => !(i % 2)), names: q.filter((_, i) => i % 2), out: HE[k], weight: k.replace(/\{\w+\}/g, '').length }; }).sort((a, b) => b.weight - a.weight);
function fill(t, text) {
  if (!text.startsWith(t.fixed[0]) || !text.endsWith(t.fixed.at(-1)) || text.length <= t.fixed.join('').length) return null;
  const got = {}, step = (i, at) => { const next = t.fixed[i + 1], last = i === t.names.length - 1; let end = last ? text.length - next.length : text.indexOf(next, at + 1); while (end > at) { const piece = text.slice(at, end), v = t.names[i][0] === '_' ? piece : find(piece); if (v != null) { got[t.names[i]] = v; if (last || step(i + 1, end + next.length)) return true; } if (last) return false; end = text.indexOf(next, end + 1); } return false; };
  return step(0, t.fixed[0].length) ? t.out.replace(/\{(\w+)\}/g, (_, n) => got[n]) : null;
}
const memo = new Map(), low = s => s[0].toLowerCase() + s.slice(1), high = s => s[0].toUpperCase() + s.slice(1), own = k => Object.hasOwn(HE, k) ? HE[k] : null;
// The Hebrew of a line or of a part of one, or null.
function find(text) {
  if (memo.has(text)) return memo.get(text); memo.set(text, null); let r = look(text); memo.set(text, r); return r;
}
function look(text) {
  if (/[^.]\.\.$/.test(text)) return find(text.slice(0, -1));
  if (!LATIN.test(text)) return text; const bare = text.trim(); if (bare !== text) { const r = find(bare); return r == null ? null : text.replace(bare, () => r); }
  let r = own(text) ?? own(high(text)) ?? own(low(text)); if (r != null) return r;
  if (/[^.]\.$/.test(text) && (r = own(text.slice(0, -1)) ?? own(low(text.slice(0, -1))) ?? own(high(text.slice(0, -1)))) != null) return `${r}.`;
  if ((r = own(`${text}.`)) != null) return r.replace(/\.$/, ''); if ((r = own(`“${text}”`) ?? own(`“${text}.”`)) != null) return r.replace(/^"|"$/g, '');
  if ((r = /^“([^“”]+)”$/.exec(text)) && (r = find(r[1])) != null) return `"${r}"`;
  if ((r = cite(text)) != null) return r;
  for (const t of FILLED) if ((r = fill(t, text)) != null) return r;
  const parts = text.match(/.+?(?:[.?!…]+[”"’)]*(?=\s)|$)\s*/gs); if (parts?.length > 1) { if ((r = join(parts, '')) != null) return r; } // several lines one after the other
  if (text.includes(', ')) { const l = text.split(/(?<=, )/); if ((r = join(l, ', ')) != null) return r; } // a list
  if (/[^.]\.$/.test(text) && (r = find(text.slice(0, -1))) != null) return `${r}.`;
  return null;
}
function join(parts, sep) { const n = parts.length, best = Array(n + 1).fill(null); best[n] = ''; for (let i = n - 1; i >= 0; i--) for (let j = n; j > i; j--) { if (best[j] == null || (i === 0 && j === n)) continue; const piece = parts.slice(i, j).join(''), core = (sep && piece.endsWith(sep) ? piece.slice(0, -sep.length) : piece).trimEnd(), r = find(core); if (r != null) { best[i] = r + piece.slice(core.length) + best[j]; break; } } return best[0]; }
const lost = new Set();
export function hebrew(text) { if (!text || !LATIN.test(text)) return text; const r = find(text); if (r == null) lost.add(text); return r ?? text; }
export const missing = () => [...lost];
// The left-to-right mark after each Hebrew word keeps a list such as "עולה, חטאת" in the order of the English.
const word = new Map(Object.entries(WORDS).map(([k, v]) => [k, v.replace(/(?<=[\u0590-\u05ff])(?= [a-z]|,|$)/g, '\u200e')])), any = new RegExp(`(?<![A-Za-z{’'-]|\\bben )(?:${longest(WORDS)})(?![A-Za-z])(?!['’](?!s\\b)[a-z])`, 'g');
// A citation in the middle of a sentence, "Middos 4:2 says", and one of numbers only, "(3:5)".
const INLINE = new RegExp(`(?<![A-Za-z’'-])(?:(${longest(BOOKS)}|mishnah) |(?<=\\(|\\b(?:and|on|in|to|of|with) ))(\\d+:\\d+(?:[-–]\\d+)?|\\d+[ab](?:[-–](?:\\d+)?[ab])?)(?!\\d|:\\d)`, 'gi');
// A citation is all Hebrew, numbers too, so that it reads from right to left as one piece. So is one in brackets inside a line.
export const mixed = text => !text ? text : cite(text) ?? text.replace(/\(([^()]+)\)/g, (all, c) => { const r = cite(c); return r == null ? all : `(${r})`; }).replace(INLINE, (all, n, at) => { const p = place(at.replace('–', '-')); return p == null ? all : n ? `${/^mishnah$/i.test(n) ? 'משנה' : book.get(n.toLowerCase())} ${p}\u200e` : p; }).replace(/\b(perek|mishnah) (\d+)(?![\d:])/gi, (_, w, n) => `${/^p/i.test(w) ? 'פרק' : 'משנה'} ${numeral(+n)}\u200e`).replace(any, w => word.get(w));
export const translate = (text, mode) => mode === 'he' ? hebrew(text) : mode === 'mixed' ? mixed(text) : text;
