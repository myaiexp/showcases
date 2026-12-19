// Four original passages, each about type, reading, wind or water
export interface Passage {
  title: string;
  text: string;
}

export const PASSAGES: Passage[] = [
  {
    title: 'Type',
    text: 'Every word on this page is a small animal. It knows where it belongs, and it hurries there, overshoots a little, and settles. Pull the edge of the column and watch the sentence breathe in and out. Nothing is rewritten. The lines are simply asked a different question, and the words answer with their whole bodies.',
  },
  {
    title: 'Reading',
    text: 'Reading is mostly forgetting the letters. The eye lands, skips, lands again, and the mind assembles meaning from fragments, like a mason who never looks at single bricks. A good line of type is one that lets you forget it was ever set, so that the afternoon, the chair and the page become one quiet room.',
  },
  {
    title: 'Wind',
    text: 'The wind comes across the field in long sentences. First the tall grass bows, then the barley, then the fence line hums its single note. By the time it reaches the house it has lost its grammar and become a rumour, a hand drawn lightly down every window, asking whether anyone is still awake.',
  },
  {
    title: 'Water',
    text: 'Water takes the shape of whatever will have it. A stream pours itself into the bend, finds the low place, fills it, and moves on without complaint. Set a line of words in its path and they will do the same, spilling toward the margin, pooling in the gaps, and running smooth again.',
  },
];
