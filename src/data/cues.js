// The sound of each scene: [when in the scene from 0 to 1, effect]. Water and the voices are played where they happen.
export const CUES = {
  staff: [[.6, 'staff']], shoes: [[.35, 'cloth'], [.8, 'setdown']], pouch: [[.75, 'coins']], seal: [[.55, 'tap']], handover: [[.6, 'cloth']], fill: [[.2, 'drops'], [.55, 'drops']], throwBlood: [[.55, 'splash']], dab: [[.5, 'drops']], yesod: [[.27, 'pour']], wine: [[.28, 'pour']],
  tenufah: [[.1, 'swish'], [.4, 'swish'], [.7, 'swish']], toFire: [[.78, 'swish'], [.88, 'flare'], [.93, 'sizzle']], logs: [[.2, 'logs'], [.88, 'logs'], [.92, 'flare']], flour: [[.15, 'flour'], [.9, 'sizzle']], breads: [[.78, 'swish'], [.9, 'flare']], scoop: [[.2, 'scoop'], [.6, 'scoop']], pileCoals: [[.45, 'scoop']], ash: [[.15, 'scrape'], [.55, 'scrape']],
  lamps: [[.12, 'flare'], [.5, 'flare'], [.85, 'flare']], ketores: [[.3, 'rustle'], [.6, 'sizzle']], setDown: [[.55, 'setdown']], drink: [[.3, 'drops'], [.55, 'drops']], bow: [[.2, 'cloth'], [.75, 'cloth']], take: [[.4, 'setdown']], door: [[.25, 'gate']], doorshut: [[.4, 'thud']], wave: [[.3, 'cloth']],
  water: [[.55, 'drops'], [.75, 'drops']], shalom: [[.25, 'cloth']], comfort: [[.2, 'cloth']], gossip: [[.55, 'gasp']], shame: [[.45, 'gasp']],
};
// What is heard all around in each place.
export const AIR = { out: { crowd: .5, birds: .5, wind: .3 }, har: { crowd: .55, birds: .4, wind: .2 }, cheil: { crowd: .4, birds: .3, wind: .2 }, nashim: { crowd: .45, birds: .3 }, yisrael: { crowd: .15, fire: .25, birds: .15 }, kohanim: { fire: .55, birds: .1 }, south: { fire: .55, birds: .1 }, between: { fire: .3 }, ulam: { fire: .08 }, heichal: {}, gazis: { crowd: .2 } };
