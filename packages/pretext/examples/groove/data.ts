// Two sides of three original poems, each a list of verse lines
export type Poem = { id: string; title: string; lines: string[] };
export type Side = { name: 'A' | 'B'; tracks: Poem[] };

export const SIDES: Side[] = [
  {
    name: 'A',
    tracks: [
      {
        id: 'A1',
        title: 'Night Frequency',
        lines: [
          'Past midnight the dial warms',
          "and a stranger's voice comes in",
          'from three hundred miles of wire.',
          'He reads the weather for the sea.',
          'He reads the names of ships.',
          'Between the songs, a little hiss,',
          'the sound of nobody asleep.',
          'I turn it low. I leave it on.',
          'Someone is keeping watch for us.',
        ],
      },
      {
        id: 'A2',
        title: 'Low Water',
        lines: [
          'The river drew back in August',
          'and showed us what it kept:',
          'a bicycle, a bedframe, bottles',
          'green as old glass, a shoe.',
          'Children walked out on the mud',
          'as if the town had been a dream',
          'and this was the floor beneath.',
          'By October it was back,',
          'brown and wide and sure of itself,',
          'saying nothing about the shoe.',
        ],
      },
      {
        id: 'A3',
        title: 'Last Tram',
        lines: [
          'The last tram lights its windows',
          'and carries its small weather home:',
          'a nurse asleep against the glass,',
          'two boys with one pair of earphones,',
          'a man who counts the bridges,',
          'a woman holding a violin',
          'as if it were a sleeping child.',
          'At every stop the doors sigh open',
          'to the cold, and shut again.',
          'The city leans into its lamps.',
        ],
      },
    ],
  },
  {
    name: 'B',
    tracks: [
      {
        id: 'B1',
        title: 'Rooftop Hour',
        lines: [
          'Up here the city is a circuit',
          'and every window is a switch.',
          'Antennas lean like tired grass.',
          'Pigeons hold their town meeting.',
          'Somewhere a kettle starts to sing,',
          'somewhere a shutter comes down,',
          'and the whole grid breathes at once,',
          'in, and out, and in again,',
          'until the sky goes the colour',
          'of a coin held up to a lamp.',
        ],
      },
      {
        id: 'B2',
        title: 'Static Garden',
        lines: [
          'Between two stations, listen:',
          "that grey rain is the sky's own voice,",
          'left over from the first morning,',
          'still falling on the empty field.',
          'We plant our small songs in it.',
          'Some are lost, and some take root,',
          'and in the spring a waltz comes up',
          'through the noise like a green stem,',
          'bowing, shy, and full of light.',
        ],
      },
      {
        id: 'B3',
        title: 'Delta',
        lines: [
          'At the end the river forgets its name',
          'and spreads its fingers on the flats.',
          'Reeds. Herons. A slow brown light.',
          'Every channel finds the sea',
          'by a different road, in its own time.',
          'I have been a long way down',
          'from the high cold place where I began.',
          'Take what I carried. Keep the silt.',
          'It was always meant for you.',
        ],
      },
    ],
  },
];

/** A poem as one running text: verse lines joined by slashes. */
export const poemText = (p: Poem): string => p.lines.join(' / ');
