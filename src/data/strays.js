// Written by tools/import_thoughts.py from the project's thoughts data. Change it there, not here.
export const STRAY = {
  arrive: ["These sandals were a terrible idea for three days of walking.", "I tied this knot in the morning. Who was I trying to impress?", "I will never remember which bench I left my staff at.", "My feet have seen most of Eretz Yisrael today."],
  walk: ["Fifteen steps. I counted sixteen. I will not mention it to anyone.", "My cousin said, \"You can't miss me.\" I have missed him twice.", "I practised walking calmly at home. The goats were not impressed.", "Everyone here seems to know where he is going. I will look like that too."],
  wash: ["Cold! Very cold! Nobody saw my face.", "I am awake now. I was not awake before.", "My brother says he never shivers. I have watched him shiver."],
  meet: ["He told me his name. He told me his name one moment ago.", "He looks like someone from Lod. I always say Lod. I have never been right.", "Smile. Not that much."],
  check: ["My eyes are not what they were. Let me look again, slowly.", "My teacher used to say, \"Look twice.\" He said it twice."],
  carry: ["Left foot, right foot. I have been doing this for years.", "I should have stretched this morning.", "Do not trip. Why did I think of tripping?"],
  lamb: ["It listened to me for three days. My children should hear about this.", "We are both tired of the road."],
  shop: ["I had exact change. I know I had exact change.", "He counts coins faster than I can say my name."],
  stand: ["My knees did not enjoy the trip as much as I did.", "I will remember this day. I should also remember where my family is standing."],
  drift: ["Did I shut the door at home?", "What was that sound behind me?", "My nose itches."],
};
// Which of them can come at which step of which mission. An action that is not here gets none.
export const WHERE = {
  "kohen-korban": {"kiyor": "wash", "meet": "meet", "check": "check", "mizrak": "carry", "emurim": "carry", "jug": "carry", "shechitah": "drift", "kabbalah": "drift", "holachah": "drift", "zerikah": "drift", "zerikah2": "drift", "shirayim": "carry"},
  "yisrael-olah": {"staff": "arrive", "shoes": "arrive", "money": "arrive", "feet": "arrive", "gate": "walk", "court": "walk", "out": "walk", "lamb": "lamb", "seal": "shop", "nesachim": "shop", "stand": "stand", "leave": "walk"},
  "shechitah": {"shechitah": "drift", "drink": "carry", "gate": "carry"},
  "dam": {"catch": "drift", "ne": "drift", "sw": "carry", "rest": "carry"},
  "deshen": {"pan": "carry", "scoop": "carry", "pile": "carry", "wood": "carry", "logs": "carry"},
  "head": {"all": "carry"},
  "arms": {"all": "carry"},
  "tail": {"all": "carry"},
  "chest": {"all": "carry"},
  "sides": {"all": "carry"},
  "innards": {"all": "carry"},
  "toFire": {"all": "carry"},
  "any": {"kiyor": "wash"},
};
export const REPLIES = ["Save that thought. It will matter soon, but not here.", "A fine thought, in the wrong place. Nothing happens.", "You are ahead of yourself. Finish this first."];
