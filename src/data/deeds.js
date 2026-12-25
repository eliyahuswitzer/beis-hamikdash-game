// Things the player may choose to do anywhere, allowed or not. What each one leads to comes from ISSURIM in rules.js, by `rule`.
// `at` lists zone ids ('mizbeach' means standing on top of it). `if` names a condition that main.js answers.
// `after: 'newlamb'` means the korban is lost and the player starts out again with another animal.
const AZARAH = ['yisrael', 'kohanim', 'south', 'between'], OUTER = ['har', 'cheil', 'nashim'];
// The two at the end belong to the talk with a person, in engine/people.js.
export const DEEDS = [
  { rule: 'yisrael-02', verb: 'Spit on the ground', at: ['har'], anim: 'stoop' },
  { rule: 'yisrael-05', verb: 'Clown around, facing Shaar Nikanor', at: OUTER },
  { rule: 'yisrael-06', verb: 'Sit down here', at: AZARAH, anim: 'stoop' },
  { rule: 'yisrael-32', verb: 'Break a stone off the floor', at: AZARAH, anim: 'stoop' },
  { rule: 'yisrael-36', verb: 'Plant a tree', at: AZARAH, anim: 'stoop' },
  { rule: 'yisrael-39', verb: 'Take money of hekdesh from the table', at: ['nashim'], if: 'seals', anim: 'lean' },
  { rule: 'yisrael-40', verb: 'Use hekdesh for yourself', at: ['nashim'], if: 'seals', anim: 'lean' },
  { rule: 'yisrael-41', verb: "Tear a Kohen's garment", at: AZARAH, if: 'kohen', anim: 'lean' },
  { rule: 'yisrael-42', verb: 'Slaughter your korban right here', at: OUTER, if: 'lamb', after: 'newlamb', hidden: true },
  { rule: 'yisrael-46', verb: 'Make a blemish in your korban', at: [...OUTER, 'kohanim'], if: 'lamb', after: 'newlamb', anim: 'lean' },
  { rule: 'yisrael-47', verb: 'Shear your korban for its wool', at: [...OUTER, 'kohanim'], if: 'lamb', anim: 'lean' },
  { rule: 'yisrael-24', role: 'yisrael', verb: 'Throw the blood on the Mizbeach yourself', at: ['kohanim', 'south'], if: 'offered', anim: 'lean' },
  { rule: 'yisrael-48', verb: 'Eat some of the olah', at: AZARAH, if: 'offered' },
  { rule: 'yisrael-25', role: 'yisrael', verb: 'Burn limbs on the fire yourself', at: ['mizbeach'], anim: 'lean' },
  { rule: 'yisrael-34', verb: 'Put out a coal of the fire', at: ['mizbeach'], anim: 'stoop' },
  { rule: 'kohen-19', role: 'kohen', verb: "Sing the Levi'im's song yourself", at: ['yisrael', 'kohanim'] },
  { rule: 'yisrael-59', verb: 'Raise your hand to hit someone', at: [] },
  { rule: 'yisrael-60', verb: 'Hit someone', at: [], hidden: true },
];
// Walking into a place that is closed to this role. `from` is the zone being entered.
export const CROSSINGS = {
  yisrael: { kohanim: 'yisrael-20', south: 'yisrael-20', between: 'yisrael-21', ulam: 'yisrael-21', heichal: 'yisrael-22', traksin: 'yisrael-22', kodesh: 'yisrael-23', 'mishkan-kodesh': 'yisrael-23' },
  kohen: { heichal: 'kohen-10', traksin: 'kohen-10', kodesh: 'kohen-11', 'mishkan-kodesh': 'kohen-11' },
  gadol: { heichal: 'kohen-10', traksin: 'kohen-10', kodesh: 'kohen-11', 'mishkan-kodesh': 'kohen-11' },
};
export const HANDS_FULL = 'yisrael-01'; // going up with a staff, shoes, money or dusty feet
