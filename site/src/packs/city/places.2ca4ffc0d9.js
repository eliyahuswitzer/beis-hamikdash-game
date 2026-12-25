// What one can do and hear at each place. Each choice has a text, an answer, points and a source. The jokes are about people and about shopping.
import * as r from './refs.js';
const A = (id, text, reply, points, src, o) => ({ id, text, reply, points, src, ...o });
export const ORDER = ['wall', 'market', 'host', 'cheder', 'rose', 'mikveh', 'pool', 'gate', 'stone'];
export const NAME = { wall: 'The street under the walls', market: 'The market', host: 'The courtyard with the cloth', cheder: 'The cheder', rose: 'The rose garden', mikveh: 'The mikveh with two ways', pool: 'The Shiloach', gate: 'The gate of the city', stone: 'The high stone' };
export const WORD = { host: 'Go in as a guest', cheder: 'Listen to the children', rose: 'Look at the roses', mikveh: 'Look at the two ways', pool: 'Go to the water', gate: 'Look at the gateway', stone: 'Listen at the high stone' };
export const PLACE = {
  host: { title: 'The man of the house', text: '“Come in, come in! The cloth is hanging, so you are invited. If it isn’t hanging, you are also invited, but then you have to knock.”', src: [r.basra('93b')], list: [
    A('sit', 'Sit down and eat something', '“Eat! My wife says that you look thin. She says that to everybody. She once said it to an ox.”', 5, [r.basra('93b')]),
    A('pay', 'Ask what a bed for the night costs', '“Costs? In Yerushalayim? Nobody takes rent for a bed here. The city belongs to all the shevatim.” The hides of the korbanos of the guests, he does get. He has a lot of hides.', 5, [r.yoma('12a'), r.natan]),
    A('room', 'Say that it looks a little full', '“Full? We are eleven in this room, and nobody ever said that there is no place for him to sleep in Yerushalayim. My brother-in-law came close. We gave him the good corner.”', 3, [r.avos(5, 5), r.natan]) ] },
  cheder: { title: 'The cheder', text: 'The rebbi points, and the children call out the pasuk together. One of them is half a word ahead of everybody, and proud of it.', src: [r.basra('21a'), r.torah(2, 2)], list: [
    A('quiet', 'Stand on the side and listen', 'You know this pasuk. You move your lips with them. The boy in the last row nods to you, as one scholar to another.', 5, [r.yeru]),
    A('ask', 'Ask the rebbi for the way to the market', 'Sixteen children turn around to look at you. The rebbi doesn’t. Children are not stopped from learning, not even to build the Beis Hamikdash, and you only want olives.', -5, [r.shabbos('119b'), r.torah(2, 2)], { mark: ['Ask the rebbi'] }),
    A('first', 'Ask the old man at the door how long there has been a cheder here', '“The first teachers for children sat in Yerushalayim. Then they set them up in every district, and in the end Yehoshua ben Gamla sat teachers in every city, for children of six and seven. I was seven. I sat in the back.”', 5, [r.basra('21a')]) ] },
  rose: { title: 'The rose garden', text: 'It smells better here than in any other street in the city. A gardener is explaining to a rose what he expects from it.', src: [r.bayis(7, 14)], list: [
    A('smell', 'Say the brachah, and smell the roses', '“From the days of the first nevi’im,” says the gardener. “My grandfather watered it, and his grandfather. The bush in the corner is new. It is two hundred years old.”', 5, [r.bayis(7, 14)]),
    A('tree', 'Offer to plant a fig tree here, for the shade', '“A tree? In Yerushalayim nobody plants, no gardens and no orchards. Only these roses, because they were here before the rest of us.” He looks at your shovel until you put it away.', 0, [r.bayis(7, 14), r.natan]) ] },
  mikveh: { title: 'The mikveh', text: 'A low wall runs down the middle of the steps. On one side people go down, and on the other side they come up. “Which way?” asks a man with a towel.', src: [r.shek(8, 2)], list: [
    A('down', 'Show him: down on one side, and up on the other', '“So that whoever is clean already doesn’t rub against whoever isn’t yet. Smart.” He folds his towel over his arm like a guest at a wedding.', 5, [r.shek(8, 2)]),
    A('any', 'Tell him that it doesn’t matter', '“It does,” says a wet man on the other side of the little wall. “I just came up. Stay over there, please. Shalom. Also from over there.”', -3, [r.shek(8, 2)], { mark: ['doesn’t matter'] }) ] },
  pool: { title: 'The Shiloach', text: 'The water is cold and very clear. Somebody has filled four jars, and is working out how a person carries four jars.', src: [r.suk(4, 9)], list: [
    A('drink', 'Drink from your hands', 'It is cold enough to make your teeth remember it until evening.', 2, [r.suk(4, 9)]),
    A('carry', 'Take two of his jars up the first steps', '“May you have many sons, and may they all carry jars.” You put them down at the top. He looks at the steps that are left, and then at you.', 5, [['Rambam, Avel 14:1', 'https://www.sefaria.org/Mishneh_Torah%2C_Mourning.14.1']]),
    A('sukkos', 'Ask what is done here on Sukkos', '“A kohen comes down with a golden flask, three lug, and the whole city walks up with him to Shaar HaMayim. I hold the children back from the edge. Also some of the fathers.”', 3, [r.suk(4, 9)]) ] },
  gate: { title: 'The gateway', text: 'It is cool in here. A man is sitting against the wall with two sacks, and has a good view of everybody who forgot something.', src: [r.pesachim('85b')], list: [
    A('why', 'Ask whether the gateway counts as the city', '“The wall, yes. Here where the doors turn, no. They left the gateways out, so that metzoraim can sit under them in the summer from the sun and in the winter from the rain. Somebody thought of them.”', 5, [r.pesachim('85b')]),
    A('eat', 'Ask whether you may eat your maaser sheni here', '“Two steps back, inside the wall. There you can eat it, and there you can also share it.”', 3, [r.pesachim('85b'), r.bayis(7, 14)]) ] },
  stone: { title: 'At the high stone', text: '“Who lost a donkey?” calls the man on the stone. Three people put up their hands. “What are its signs?” Two hands go down. “It is stubborn,” says the third man. “They all are,” says the man on the stone.', src: [r.lost(13, 1), r.metzia('28b')], list: [
    A('how', 'Ask how it works', '“Found something? Stand up here and say what kind of thing it is. Lost something? Listen, and then tell its signs. Without signs you get nothing, only sympathy.”', 5, [r.metzia('28b'), r.lost(13, 2)]),
    A('mine', 'Say that the donkey is yours', '“Its signs?” You say that it has four legs. There is a silence. Even the donkey looks disappointed.', -5, [r.bm(2, 7), r.lost(13, 3)], { mark: ['is yours'] }) ] },
  wall: { title: 'Under the wall', text: '', src: [], list: [] },
};
// ---- the market. `shop` says what lies there
export const SHOP = {
  bread: ['The baker', '“Fresh from this morning! That one also. That one is from yesterday, and it costs the same, because it has experience.”', 'Buy a loaf', 'It is still warm. By the next corner there is half a loaf.'],
  fruit: ['The fruit seller', '“Figs, pomegranates, all from outside the city, because inside nobody has a tree. Smell this one. No, first pay, then smell.”', 'Buy figs', 'He gives you six, and one more for the way. Then he asks which way, and gives you another.'],
  olives: ['The olive seller', '“Green, black, and the ones in between, for people who can’t decide. My wife buys the ones in between.”', 'Buy olives', 'He wraps them up twice. They will still get out. Olives always do.'],
  spice: ['The spice seller', '“This is cumin, this is cinnamon, and this fell off the shelf, and nobody knows. It is our best seller.”', 'Buy a little of each', 'You sneeze, and buy more than you wanted. He says that everybody does.'],
  cloth: ['The cloth merchant', '“This blue goes with everything. So does the red. The green goes with my cousin, please take it.”', 'Buy a scarf', 'He measures, cuts, and measures again. “In this order?” you ask. “It is only a scarf,” he says.'],
  wool: ['The wool seller', '“Feel it! The sheep was very calm. You can feel that it was calm.”', 'Buy wool', 'It really does feel calm.'],
  jars: ['The potter', '“They are made outside the city. In here there are no kilns, because of the smoke. This one leaks a little. I sell it for flowers.”', 'Buy a jar', 'You carry it the way one carries a sleeping child, and with the same face.'],
  oil: ['The oil seller', '“From Tekoa! The best oil there is. If you put bread in it, you will write home about the bread.”', 'Buy a jug of oil', 'He pours slowly, and both of you hold your breath until the last drop.'],
  coins: ['The money changer', '“Copper to silver, silver to copper. You brought maaser sheni money up to Yerushalayim? Then you want small coins, to buy food and drink with it here.”', 'Change your sela into small coins', 'He counts them, you count them, and then both of you count them together, like friends.'],
  sandals: ['The sandal maker', '“Three hundred steps down to the Shiloach, my friend, and three hundred up. I live from those steps.”', 'Buy sandals', 'They squeak. “That stops,” he says. “After the Shiloach.”'],
  baskets: ['The basket seller', '“For bikkurim, for bread, for a baby. Tell me what goes in, and I’ll tell you that you need a bigger one.”', 'Buy a basket', 'It is a very good basket. Now you need something to put in it, and that was his plan.'],
};
export const TEASE = A('tease', 'Ask for the price, only to annoy him', 'He takes everything off the shelf, unfolds it, names a good price, and then he sees your face. Asking for the price with no wish to buy is hurting somebody with words. He puts it all back, one thing after the other.', -5, [r.bm(4, 10)], { mark: ['only to annoy him'] });
export const HOLIDAY = 'The shutters are closed. Today nobody buys and nobody sells.';
// ---- said by people in the street, when the player greets them
export const LINES = [
  'Shalom! You are not from here. People from here don’t look up.', 'All the streets go down to the Shiloach. All of them also go up again. That part, nobody tells you.', 'I came for one day. My host won’t let me go, and it is already Tuesday.', 'You want the market? Follow the smell of bread. You want my house? Follow the smell of my brother’s cooking, and then turn around.',
  'In this city I lost a sandal, a hat and an argument. The sandal I found at the high stone.', 'We are nine people, and we sleep in one room. Nobody says that it is crowded. We say that it is warm.', 'My neighbor has a rooster outside the city. He walks half a mil every morning so that it can wake him up.', 'Up there you can see the smoke of the Mizbeach from every roof. My son does his learning on the roof. He says that is why.',
].map((text, i) => ({ id: `city-${i + 1}`, at: ['city'], text }));
