// Cities (lon, lat) and map colours shared by the d3-geo examples
export const cities = {
  'San Francisco': [-122.42, 37.77],
  'New York': [-74.0, 40.71],
  'Mexico City': [-99.13, 19.43],
  'São Paulo': [-46.63, -23.55],
  London: [-0.13, 51.51],
  Lagos: [3.38, 6.52],
  Cairo: [31.24, 30.04],
  Nairobi: [36.82, -1.29],
  Moscow: [37.62, 55.76],
  Mumbai: [72.88, 19.08],
  Beijing: [116.4, 39.9],
  Tokyo: [139.69, 35.69],
  Sydney: [151.21, -33.87],
  Auckland: [174.76, -36.85],
  Reykjavik: [-21.94, 64.15],
} as const satisfies Record<string, [number, number]>;

export type CityName = keyof typeof cities;
export const cityList = (Object.entries(cities) as [CityName, [number, number]][]).map(([name, p]) => ({ name, p }));

export const mapColors = { sea: '#0b1d30', land: '#3d6b52', border: '#0b1d30', grid: 'rgba(160,190,230,0.18)', line: '#8fb3d9', accent: '#e9c46a', hot: '#e76f51' };
