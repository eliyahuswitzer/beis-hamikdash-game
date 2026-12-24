// The hours of the day, by the Rambam. 0 is sunrise, 6 midday, 12 sunset, 18 midnight. An hour is a twelfth of the day, or of the night.
// `about` marks an hour that is not in a source, only what it comes before or after. See NOTES.md.
const S = 'https://www.sefaria.org/', R = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, `${S}${book}.${c}.${h}`];
const tem = R('Temidin Umusafin', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings'), kor = R("Ma'aseh Hakorbanos", 'Mishneh_Torah%2C_Sacrificial_Procedure'), psul = R('Pesulei Hamukdashin', 'Mishneh_Torah%2C_Sacrifices_Rendered_Unfit'), pes = R('Korban Pesach', 'Mishneh_Torah%2C_Paschal_Offering'), shab = R('Shabbos', 'Mishneh_Torah%2C_Sabbath');
export const HOURS_SRC = [['Rambam, commentary on Mishnah Berachos 1:2', `${S}Rambam_on_Mishnah_Berakhot.1.2.1`]];
export const DAWN = -1.2, NIGHT = 12.6, MORNING = 1.5; // MORNING: when the first korban of a day begins in the game

// The afternoon tamid is an hour earlier on Erev Pesach. In the game's list of days, 'pesach' is Erev Pesach and not the Yom Tov.
export const tamid = day => day === 'pesach' ? 7.5 : 8.5;
// What happens in a day, in order. `say` is told when the moment comes while the player walks around.
export const events = day => [
  { at: DAWN, name: 'Dawn', what: 'The day of the avodah begins', src: [tem(2, 11)] },
  { at: -.6, about: true, name: 'The morning tamid', what: 'Its shechitah is before sunrise, once the whole east is lit', src: [tem(1, 2)] },
  { at: 0, name: 'Sunrise', what: 'The first hour of the day begins', src: HOURS_SRC, say: 'The sun is up.' },
  ...(day === 'chol' ? [{ at: 1, about: true, name: "Everyone's korbanos", what: 'They come after the morning tamid', src: [tem(1, 3)] }] : []),
  { at: 6, name: 'Midday', what: 'Half of the day has passed', src: [pes(1, 4)], say: 'It is midday.' },
  { at: tamid(day), name: 'The afternoon tamid', what: day === 'pesach' ? 'An hour earlier than usual, because of the Korban Pesach' : 'After its shechitah, no other korban is slaughtered today', src: [day === 'pesach' ? tem(1, 5) : tem(1, 3)], say: 'This is the time of the shechitah of the afternoon tamid.' },
  { at: 12, name: 'Sunset', what: 'The last moment to put blood on the Mizbeach', src: [kor(4, 1)], say: 'The sun has set.' },
  { at: NIGHT, about: true, name: 'Night', what: 'Three stars are out', src: [shab(5, 4)], say: 'Three stars are out. It is night.' },
  { at: 18, name: 'Midnight', what: 'The Chachamim said to burn the limbs and fats by now. By the Torah there is time until dawn', src: [kor(4, 2)], say: 'It is midnight.' },
];

// The korbanos that individuals bring, by the id of the mission's data, and which steps have a last moment.
export const PRIVATE = ['kohen-korban', 'yisrael-olah', 'mishkan-yisrael-olah'];
const before = 'shechitah', blood = 'blood';
const STEPS = { shechitah: before, 'mishkan-shechitah': before, kabbalah: blood, holachah: blood, zerikah: blood, zerikah2: blood };
export const LIMITS = {
  shechitah: { at: tamid, warn: 'One hour is left until the afternoon tamid. The shechitah has to come before it.', hold: 'The afternoon tamid is about to begin. The day waits here until your shechitah is done.', left: 'Until the shechitah', short: 'Shechitah',
    late: { title: 'It is too late for this korban today', points: -10, lines: ['The afternoon tamid has been slaughtered. After it no other korban is slaughtered, except the Korban Pesach.', 'Nothing happened to the animal. It can be brought tomorrow, after the morning tamid.'], src: [tem(1, 3)] } },
  blood: { at: () => 12, warn: 'One hour is left until sunset. The blood has to be on the Mizbeach before that.', hold: 'The sun is about to set. The day waits here until the blood is on the Mizbeach.', left: 'Until the blood has to be on the Mizbeach', short: 'Blood',
    late: { title: 'The sun has set, and the korban is pasul', points: -50, lines: ['The blood has to be put on the Mizbeach on the day of the shechitah, before sunset.', 'Doing it now would not help. The korban is not accepted.'], src: [kor(4, 1), psul(1, 37)] } },
};
export const limitOf = (def, step) => step.limit || (PRIVATE.includes(def.id) ? STEPS[step.id] : null); // a pack can write limit: 'shechitah' or 'blood' on a step of its own

// When each avodah of the morning begins. Only the order is sourced: Temidin Umusafin 6:1-5. `ash` is the ash of the golden Mizbeach, taken during the shechitah, before the blood (6:2).
export const STARTS = { deshen: -1.2, shechitah: -.85, ash: -.7, dam: -.55, menorah: -.45, ketores: 0, up: .3, soles: .45, chavitin: .5, wine: .6 }, LIMB = -.35;
export const EARLY = { points: 5, text: 'Slaughtered the tamid before sunrise', src: [tem(1, 2)] };

// How long an hour takes, in seconds, and how fast the player lets it go.
export const HOUR = 90, SPEEDS = [[0, 'Stopped'], [.5, 'Slow'], [1, 'Normal'], [3, 'Fast'], [10, 'Very fast']];
// How far the sun stands north of the equator, in degrees. An ordinary day is taken as one near Pesach or Sukkos.
export const SEASON = { shavuos: 21, chanukah: -23, rosh: 2, yk: -2, sukkos: -6, pesach: 6 };
