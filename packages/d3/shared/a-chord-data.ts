// A made-up commute matrix between six districts, shared by the chord examples
/** Rows are where trips start, columns where they end (thousands of trips a day). */
export const districts = ['Harbor', 'Old Town', 'Campus', 'Market', 'Airport', 'Hills'] as const;

export const flows: number[][] = [
  [0, 14, 6, 22, 3, 5],
  [18, 0, 12, 20, 2, 9],
  [4, 15, 0, 7, 1, 11],
  [26, 17, 6, 0, 9, 4],
  [5, 3, 1, 12, 0, 2],
  [3, 8, 14, 5, 1, 0],
];

/** Symmetric version (average of both directions), for the undirected chord layout. */
export const sym: number[][] = flows.map((row, i) => row.map((v, j) => Math.round((v + flows[j]![i]!) / 2)));

export const palette = ['#4c9be8', '#e9c46a', '#4cc9a0', '#e76f51', '#b48ead', '#f4a261'];
