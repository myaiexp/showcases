// One short original text per shape, with its title, caption and the two inks it runs between
import type { ShapeName } from './shapes.ts';

export type Piece = { text: string; title: string; caption: string; inks: [[number, number, number], [number, number, number]] };

export const PIECES: Record<ShapeName, Piece> = {
  heart: {
    title: 'The Heart',
    caption: 'a letter, set in the shape it is about',
    inks: [[132, 24, 44], [196, 84, 52]],
    text: 'Dear you, I have started this letter eleven times and every draft came out too careful, so here is the plain one. You make the ordinary hours kinder. The kettle, the stairs, the long grey bus home: all of it is lit now, because I know you are at the end of it. I think of your laugh before I think of my own name. If love is a place, then I live in the small room where you hum while you cook. Stay a while. Stay the whole winter, and the one after, and let me keep writing you letters. Yours, always, and a little bit more.',
  },
  teardrop: {
    title: 'The Raindrop',
    caption: 'weather, falling toward its own point',
    inks: [[28, 70, 106], [64, 146, 156]],
    text: 'It began as a rumour on the roofs: one tap, then a few, then the whole street keeping time. Rain does not hurry. It comes down the long way, through chimney smoke and old gutters, gathering the grey and the green, until the gardens drink and every window wears a slow bead. Listen. That is the sky letting go of what it carried all summer. Somewhere a kettle starts. Someone opens a door, laughs, and does not mind the wet.',
  },
  bottle: {
    title: 'The Bottle',
    caption: 'a message, corked and cast off',
    inks: [[24, 88, 72], [118, 142, 58]],
    text: 'To whoever finds this: I am writing from the last rock before open water, by the good light of evening. We lost the mast in March and the radio in April, but not our manners. The tide is going out, so I will send this after it. If it reaches you, light a lamp in your window for us, and tell the shore we are sailing home, slowly, by the stars we know.',
  },
  crescent: {
    title: 'The Crescent',
    caption: 'night, poured into a thin moon',
    inks: [[38, 36, 94], [128, 82, 150]],
    text: 'The moon is a thin blade tonight, slicing the dark into quiet. Cats cross the roofs. A lamp goes out across the river, and the whole town breathes in and holds it. Somewhere a train carries the last of the day away. Sleep, says the night, there is nothing here that cannot wait for the light.',
  },
  keyhole: {
    title: 'The Keyhole',
    caption: 'a secret, told through a small door',
    inks: [[58, 38, 26], [158, 98, 44]],
    text: 'Everyone in the house knew about the door at the end of the hall, and nobody ever mentioned it. It was painted the colour of the wall and had no handle, only a small dark keyhole at the height of a child\u2019s eye. I knelt there one rainy afternoon and looked through. There was a room, and in the room a window, and in the window the garden as it was before any of us were born. I have never told anyone. I am telling you.',
  },
  wave: {
    title: 'The Wave',
    caption: 'the sea, keeping time',
    inks: [[14, 74, 92], [48, 150, 168]],
    text: 'The sea keeps no calendar. It rises, leans on the shore, and goes back for more, patient as a clock with no hands. Gulls argue above it, boats nod to it, and children bring it small offerings of shells and shouting. It has carried salt and spices, letters and lost shoes, and it gives all of it back eventually, a little smoother than it was. Stand there long enough and your own thoughts begin to keep its time: in, and out, and in again.',
  },
};
