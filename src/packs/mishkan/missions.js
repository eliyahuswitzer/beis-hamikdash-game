// A Yisrael brings a lamb as an olas nedavah in the Mishkan, on an ordinary day in the midbar.
// The steps are the ones that a Yisrael does himself. Each has its source. What is a guess is listed in NOTES.md.
const S = 'https://www.sefaria.org/', MK = n => ['Rambam, Maaseh HaKorbanos 3:' + n, S + 'Mishneh_Torah%2C_Sacrificial_Procedure.3.' + n];
export const olah = {
  id: 'mishkan-yisrael-olah', title: 'Bring your olah to the Mishkan',
  intro: 'You promised a lamb as an olah. The Mishkan stands in the middle of the camp. Follow the arrows and do each thing you are told.',
  introSrc: [['Vayikra 1:2-3', S + 'Leviticus.1.2-3']],
  steps: [
    { id: 'mishkan-gate', type: 'reach', points: 10, title: 'Bring your lamb to the entrance of the courtyard, in the east', at: 'mishkan-gate', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'The entrance is 20 amos wide, and its screen is woven of techeiles, argaman, tolaas shani and linen.' },
    { id: 'mishkan-court', type: 'reach', points: 10, title: 'Go in to the courtyard', at: 'mishkan-court', src: [['Rambam, Beis HaBechirah 7:11', S + 'Mishneh_Torah%2C_The_Chosen_Temple.7.11']], done: 'From the entrance of the courtyard inward is Machaneh Shechinah.' },
    { id: 'mishkan-semichah', type: 'do', points: 20, title: 'Stand behind your lamb on the north of the Mizbeach, and lean on its head with all your strength', at: 'lambSide', effect0: 'lambNorth', verb: 'Lean with both hands', hold: 3, anim: 'lean', show: 'lean', face: 'west', src: [['Vayikra 1:4, 1:11', S + 'Leviticus.1.4-11'], MK(13), MK(14)], done: 'The lamb stands in the north and faces west. You stand to its east and face west, with both hands between its horns.' },
    { id: 'mishkan-viduy', type: 'do', points: 10, title: 'Say viduy over your olah', at: 'lambSide', verb: 'Say viduy', hold: 2.5, anim: 'lean', show: 'viduy', face: 'west', src: [MK(14), MK(15)], done: 'Over an olah you say viduy for an asei you missed, or for a lav that is repaired by an asei.' },
    { id: 'mishkan-shechitah', type: 'do', points: 10, title: 'Call the kohen for the shechitah, right here and right away', at: 'lambSide', verb: 'Call the kohen', hold: .8, show: 'wave', face: 'west', effect: 'offered', src: [MK(12), ['Vayikra 1:5', S + 'Leviticus.1.5']], done: 'The shechitah is done at once, in the place of the semichah. From receiving the blood onward, the kohanim do everything.' },
    { id: 'mishkan-stand', type: 'watch', points: 10, seconds: 8, title: 'Step back and stand by your korban', at: 'mishkan-stand', src: [['Taanis 4:2', S + 'Mishnah_Taanit.4.2']], done: 'Your olah has gone up on the Mizbeach.', during: 'Stand here while your korban is offered.' },
    { id: 'mishkan-leave', type: 'reach', points: 10, title: 'Go out by the entrance in the east', at: 'mishkan-leave', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'You are back in the camp.' },
  ],
};
