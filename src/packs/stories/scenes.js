// What the stories add to the scenes, the shows and the things.
import { seeing } from './view.js';
import * as oil from './oil.js';
import * as doves from './doves.js';
import * as stone from './stone.js';
import { props as sanhedrin } from '../sanhedrin/index.js';
export const props = { ...oil.props, ...doves.props, ...stone.props, ...sanhedrin }, shows = { ...oil.shows, ...stone.shows }, scenes = { 'story-see': seeing, ...oil.scenes, ...stone.scenes };
