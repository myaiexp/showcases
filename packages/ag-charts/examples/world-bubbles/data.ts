// Wealth and Health Bubbles: made-up nations with income, lifespan and population
import { normal, seeded } from '../../shared/data.ts';

export type Nation = { name: string; income: number; lifespan: number; population: number };

const NAMES: Record<string, string[]> = {
  Northland: ['Alvria', 'Brennmark', 'Coldhaven', 'Dalsund', 'Eskeland', 'Fjorrin', 'Grimsey'],
  Midlands: ['Hollin', 'Istra', 'Jorvia', 'Kavel', 'Lunesse', 'Morvane', 'Nerith', 'Ostrel'],
  Sunreach: ['Palmyre', 'Quessa', 'Rhunia', 'Saltara', 'Tavissa', 'Umbria Nova', 'Vellis'],
  Archipelago: ['Wakari', 'Xilo Isles', 'Yunara', 'Zephyra', 'Amaru', 'Bai Reef'],
  Highlands: ['Cordessa', 'Drumlin', 'Eryndor', 'Fallow Peaks', 'Gavanto', 'Hesk'],
};

// Each region has its own typical income; lifespan rises with the log of income.
const BASE_INCOME: Record<string, number> = {
  Northland: 42000,
  Midlands: 18000,
  Sunreach: 5200,
  Archipelago: 9000,
  Highlands: 2400,
};

/** One array of nations per region. */
export function nations(year: number): Record<string, Nation[]> {
  const rand = seeded(11);
  const growth = Math.pow(1.025, year - 2000);
  const out: Record<string, Nation[]> = {};
  for (const [region, names] of Object.entries(NAMES)) {
    out[region] = names.map((name) => {
      const income = Math.round(BASE_INCOME[region]! * Math.exp(normal(rand, 0, 0.5)) * growth);
      const lifespan = Math.round((28 + 7.2 * Math.log10(income) * 1.25 + normal(rand, 0, 2)) * 10) / 10;
      const population = Math.round(Math.exp(normal(rand, 2.6, 1.1)) * 10) / 10;
      return { name, income, lifespan: Math.min(86, lifespan), population };
    });
  }
  return out;
}
