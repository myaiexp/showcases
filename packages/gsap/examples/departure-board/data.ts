// Departures data: airports in two languages, flights, route geometry
export type Lang = 'en' | 'fi';
export type Status = 'ontime' | 'delayed' | 'boarding' | 'closed' | 'departed';

export interface Airport {
  en: string;
  fi: string;
  code: string;
  lat: number;
  lon: number;
}

// Every flight leaves Helsinki. Names are at most 10 characters in both languages.
export const HOME: Airport = { en: 'HELSINKI', fi: 'HELSINKI', code: 'HEL', lat: 60.32, lon: 24.96 };

export const AIRPORTS: Airport[] = [
  { en: 'STOCKHOLM', fi: 'TUKHOLMA', code: 'ARN', lat: 59.65, lon: 17.92 },
  { en: 'LONDON', fi: 'LONTOO', code: 'LHR', lat: 51.47, lon: -0.45 },
  { en: 'PARIS', fi: 'PARIISI', code: 'CDG', lat: 49.01, lon: 2.55 },
  { en: 'ROME', fi: 'ROOMA', code: 'FCO', lat: 41.8, lon: 12.25 },
  { en: 'BERLIN', fi: 'BERLIINI', code: 'BER', lat: 52.36, lon: 13.5 },
  { en: 'OSLO', fi: 'OSLO', code: 'OSL', lat: 60.19, lon: 11.1 },
  { en: 'VIENNA', fi: 'WIEN', code: 'VIE', lat: 48.11, lon: 16.57 },
  { en: 'PRAGUE', fi: 'PRAHA', code: 'PRG', lat: 50.1, lon: 14.26 },
  { en: 'TALLINN', fi: 'TALLINNA', code: 'TLL', lat: 59.41, lon: 24.83 },
  { en: 'RIGA', fi: 'RIIKA', code: 'RIX', lat: 56.92, lon: 23.97 },
  { en: 'WARSAW', fi: 'VARSOVA', code: 'WAW', lat: 52.17, lon: 20.97 },
  { en: 'LISBON', fi: 'LISSABON', code: 'LIS', lat: 38.77, lon: -9.13 },
  { en: 'ATHENS', fi: 'ATEENA', code: 'ATH', lat: 37.94, lon: 23.94 },
  { en: 'MADRID', fi: 'MADRID', code: 'MAD', lat: 40.47, lon: -3.56 },
  { en: 'ZURICH', fi: 'ZÜRICH', code: 'ZRH', lat: 47.46, lon: 8.55 },
  { en: 'AMSTERDAM', fi: 'AMSTERDAM', code: 'AMS', lat: 52.31, lon: 4.76 },
  { en: 'DUBLIN', fi: 'DUBLIN', code: 'DUB', lat: 53.42, lon: -6.27 },
  { en: 'REYKJAVIK', fi: 'REYKJAVIK', code: 'KEF', lat: 63.99, lon: -22.62 },
  { en: 'ROVANIEMI', fi: 'ROVANIEMI', code: 'RVN', lat: 66.56, lon: 25.83 },
  { en: 'KITTILÄ', fi: 'KITTILÄ', code: 'KTT', lat: 67.7, lon: 24.85 },
  { en: 'IVALO', fi: 'IVALO', code: 'IVL', lat: 68.61, lon: 27.41 },
  { en: 'KUUSAMO', fi: 'KUUSAMO', code: 'KAO', lat: 65.99, lon: 29.24 },
  { en: 'OULU', fi: 'OULU', code: 'OUL', lat: 64.93, lon: 25.35 },
  { en: 'VAASA', fi: 'VAASA', code: 'VAA', lat: 63.05, lon: 21.76 },
];

export const DEST_W = 10;
export const REM_W = 11;

export interface Flight {
  id: number;
  dep: number; // scheduled minute, counted from the board's start
  delay: number;
  dest: number;
  no: string;
  gate: string;
}

/** The minute a flight really leaves. */
export const eff = (f: Flight): number => f.dep + f.delay;

export const statusOf = (f: Flight, now: number): Status => {
  const d = eff(f) - now;
  if (d <= 0) return 'departed';
  if (d <= 6) return 'closed';
  if (d <= 22) return 'boarding';
  return f.delay > 0 ? 'delayed' : 'ontime';
};

/** True once a departed flight has been on the board long enough to be replaced. */
export const expired = (f: Flight, now: number): boolean => now - eff(f) >= 5;

const REMARKS: Record<Lang, Record<Status, string>> = {
  en: { ontime: 'ON TIME', delayed: 'DELAYED', boarding: 'BOARDING', closed: 'GATE CLOSED', departed: 'DEPARTED' },
  fi: { ontime: 'ON AJASSA', delayed: 'MYÖHÄSSÄ', boarding: 'PORTILLA', closed: 'SULJETTU', departed: 'LÄHTENYT' },
};
export const remark = (s: Status, lang: Lang): string => REMARKS[lang][s];

export const LABELS: Record<Lang, { title: string; cols: [string, string, string, string, string]; lang: string; hour: string }> = {
  en: { title: 'DEPARTURES', cols: ['TIME', 'TO', 'FLIGHT', 'GATE', 'REMARKS'], lang: 'Language', hour: '+1 hour' },
  fi: { title: 'LÄHTEVÄT', cols: ['AIKA', 'MÄÄRÄNPÄÄ', 'LENTO', 'PORTTI', 'HUOMIOT'], lang: 'Kieli', hour: '+1 tunti' },
};

export const clockText = (minute: number): string => {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}`;
};
export const pretty = (hhmm: string): string => `${hhmm.slice(0, 2)}:${hhmm.slice(2)}`;

const AIRLINES = ['NV', 'KR', 'OL', 'LU', 'HV', 'TY', 'SK', 'AX'];

export interface Rng {
  (min: number, max: number): number;
}

/** Makes a flight to a destination not in `used`, leaving at `dep`. */
export function makeFlight(id: number, dep: number, used: Set<number>, rnd: Rng): Flight {
  let dest = rnd(0, AIRPORTS.length - 1);
  for (let i = 0; used.has(dest) && i < AIRPORTS.length; i++) dest = (dest + 1) % AIRPORTS.length;
  const letter = 'ABCD'[rnd(0, 3)];
  return {
    id,
    dep,
    delay: 0,
    dest,
    no: `${AIRLINES[rnd(0, AIRLINES.length - 1)]} ${rnd(100, 899)}`,
    gate: `${letter}${String(rnd(1, 24)).padStart(2, '0')}`,
  };
}

const rad = (d: number): number => (d * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function distanceKm(a: Airport, b: Airport): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export const durationMin = (km: number): number => Math.round(km / 13 + 28);

export interface Route {
  d: string;
  from: [number, number];
  to: [number, number];
}

/** A great-circle arc between two airports, fitted into a w x h box and bowed upward. */
export function route(a: Airport, b: Airport, w: number, h: number): Route {
  const vec = (p: Airport): [number, number, number] => [
    Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)),
    Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)),
    Math.sin(rad(p.lat)),
  ];
  const [va, vb] = [vec(a), vec(b)];
  const omega = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const kx = Math.cos(rad((a.lat + b.lat) / 2));
  const raw: [number, number][] = [];
  const N = 36;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const s0 = Math.sin((1 - t) * omega) / Math.sin(omega);
    const s1 = Math.sin(t * omega) / Math.sin(omega);
    const x = s0 * va[0] + s1 * vb[0];
    const y = s0 * va[1] + s1 * vb[1];
    const z = s0 * va[2] + s1 * vb[2];
    raw.push([Math.atan2(y, x) * (180 / Math.PI) * kx, Math.asin(Math.max(-1, Math.min(1, z))) * (180 / Math.PI)]);
  }
  // Bow the arc north (up the screen), by a fraction of its length
  const first = raw[0] as [number, number];
  const last = raw[N] as [number, number];
  const len = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1;
  const pts = raw.map(([x, y], i) => [x, y + Math.sin((i / N) * Math.PI) * len * 0.22] as [number, number]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const mx = Math.min(34, w * 0.1);
  const my = Math.min(20, h * 0.18);
  const k = Math.min((w - 2 * mx) / Math.max(x1 - x0, 0.001), (h - 2 * my) / Math.max(y1 - y0, 0.001));
  const ox = (w - (x1 - x0) * k) / 2;
  const oy = (h - (y1 - y0) * k) / 2;
  const scr = pts.map(([x, y]) => [ox + (x - x0) * k, h - (oy + (y - y0) * k)] as [number, number]);
  const f = (n: number): string => n.toFixed(1);
  return {
    d: scr.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' '),
    from: scr[0] as [number, number],
    to: scr[N] as [number, number],
  };
}
