// The file both peers start from, and what each of them does to it
export const START = `def total(prices):
    return sum(prices)


print(total([3, 4, 5]))
`;

/** A select is [startLine, startColumn, endLine, endColumn]; type inserts at the caret. */
export interface Step {
  select?: [number, number, number, number];
  type?: string;
  pause?: number;
}

export const scripts: Record<'Ada' | 'Lin', Step[]> = {
  // Ada writes a second function on the empty lines
  Ada: [
    { select: [4, 1, 4, 1], pause: 600 },
    { type: 'def average(prices):\n    return total(prices) / len(prices)\n', pause: 900 },
  ],
  // Lin renames the parameter and changes the printed call
  Lin: [
    { select: [1, 11, 1, 17], pause: 1200 },
    { type: 'items', pause: 500 },
    { select: [2, 16, 2, 22], pause: 700 },
    { type: 'items', pause: 1400 },
  ],
};
