// Text readouts written on change (clock, per-city temperature and condition, detail tiles) and the day's temperature curve
import { mapValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { CITIES } from './data.ts';
import { CONDITION_LABEL, conditionOf, feelsLike, rainChance, sampleCities, sampleHour } from './forecast.ts';
import { clockText, LAST_HOUR } from './logic.ts';
import type { Pager } from './cities.ts';
import type { State } from './state.ts';

export interface Details {
  /** Re-reads the forecasts: after a refresh. */
  redraw(): void;
}

const TILES = [
  ['wind', 'Wind'],
  ['humidity', 'Humidity'],
  ['rain', 'Chance of rain'],
  ['feels', 'Feels like'],
] as const;
const [T_MIN, T_MAX] = [-8, 36];
const CHART = { w: 230, h: 64 };

const put = (node: Element, text: string): void => {
  if (node.textContent !== text) node.textContent = text;
};

/** `side` holds the tiles and the chart; null in the card, which shows only the scene's text. */
export function buildDetails(side: HTMLElement | null, clock: HTMLElement, s: State, pager: Pager, live: Live): Details {
  const vals: MotionValue<any>[] = [];
  live.onDispose(() => vals.forEach((v) => v.destroy()));
  const tiles: Record<string, HTMLElement> = {};
  const paths: SVGPathElement[] = [];

  if (side) {
    side.innerHTML = `
      <div class="wd-tiles">${TILES.map(([k, label]) => `<div class="wd-tile"><span class="wd-tl">${label}</span><b class="wd-tv" data-k="${k}"></b></div>`).join('')}</div>
      <div class="wd-chart"><span class="wd-tl">Temperature today</span>
        <div class="wd-plot"><svg viewBox="0 0 ${CHART.w} ${CHART.h}" preserveAspectRatio="none" aria-hidden="true">${CITIES.map(() => '<path/>').join('')}</svg><i class="wd-dotm"></i></div>
      </div>`;
    side.querySelectorAll<HTMLElement>('.wd-tv').forEach((n) => (tiles[n.dataset.k!] = n));
    paths.push(...Array.from(side.querySelectorAll<SVGPathElement>('path')));
    // One curve per city, cross-fading as the pager passes; the marker rides the blended temperature at the hour.
    paths.forEach((p, i) => {
      const o = mapValue(s.cityPos, [i - 1, i, i + 1], [0, 1, 0]);
      vals.push(o);
      live.onDispose(styleEffect(p as unknown as HTMLElement, { opacity: o }));
    });
    const marker = side.querySelector<HTMLElement>('.wd-dotm')!;
    const left = transformValue(() => `${(s.hour.get() / LAST_HOUR) * 100}%`);
    const topPct = transformValue(() => `${(1 - (sampleCities(s.world.cur, s.hour.get(), s.cityPos.get(), 'temp') - T_MIN) / (T_MAX - T_MIN)) * 100}%`);
    vals.push(left, topPct);
    live.onDispose(styleEffect(marker, { left, top: topPct }));
  }

  const update = (): void => {
    const hour = s.hour.get();
    put(clock, clockText(hour));
    CITIES.forEach((_, i) => {
      const f = s.world.cur[i]!;
      const cover = sampleHour(f, hour, 'cover');
      const rain = sampleHour(f, hour, 'rain');
      const temps = f.map((h) => h.temp);
      put(pager.temps[i]!, `${Math.round(sampleHour(f, hour, 'temp'))}°`);
      put(pager.conds[i]!, `${CONDITION_LABEL[conditionOf(cover, rain)]}  ·  H ${Math.round(Math.max(...temps))}°  L ${Math.round(Math.min(...temps))}°`);
    });
    if (!side) return;
    const f = s.world.cur[Math.round(s.cityPos.get())]!;
    const [temp, wind, humidity, cover, rain] = (['temp', 'wind', 'humidity', 'cover', 'rain'] as const).map((k) => sampleHour(f, hour, k)) as [number, number, number, number, number];
    put(tiles.wind!, `${Math.round(wind)} km/h`);
    put(tiles.humidity!, `${Math.round(humidity)}%`);
    put(tiles.rain!, `${rainChance(cover, rain)}%`);
    put(tiles.feels!, `${Math.round(feelsLike(temp, wind, humidity))}°`);
  };

  const redraw = (): void => {
    paths.forEach((p, i) => {
      const pts = s.world.cur[i]!.map((h, n) => {
        const x = (n / LAST_HOUR) * CHART.w;
        const y = (1 - (h.temp - T_MIN) / (T_MAX - T_MIN)) * CHART.h;
        return `${n ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      p.setAttribute('d', pts.join(' '));
    });
    update();
  };

  live.onDispose(s.hour.on('change', update));
  live.onDispose(s.cityPos.on('change', update));
  redraw();
  return { redraw };
}
