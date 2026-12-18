// Traffic: ring-road paths and cars on createMotionPath
import { animate, svg } from 'animejs';
import type { City } from './city.ts';
import { T } from './scene.ts';

const NS = 'http://www.w3.org/2000/svg';

// A rounded rectangle through the road centres, driven clockwise or the other way.
const ring = (x0: number, y0: number, x1: number, y1: number, k: number, cw: boolean): string =>
  cw
    ? `M${x0 + k} ${y0}L${x1 - k} ${y0}Q${x1} ${y0} ${x1} ${y0 + k}L${x1} ${y1 - k}Q${x1} ${y1} ${x1 - k} ${y1}L${x0 + k} ${y1}Q${x0} ${y1} ${x0} ${y1 - k}L${x0} ${y0 + k}Q${x0} ${y0} ${x0 + k} ${y0}Z`
    : `M${x0 + k} ${y0}Q${x0} ${y0} ${x0} ${y0 + k}L${x0} ${y1 - k}Q${x0} ${y1} ${x0 + k} ${y1}L${x1 - k} ${y1}Q${x1} ${y1} ${x1} ${y1 - k}L${x1} ${y0 + k}Q${x1} ${y0} ${x1 - k} ${y0}Z`;

export interface Traffic {
  cars: HTMLElement[];
  svg: SVGSVGElement;
  start: () => void; // call inside a scope: begins the laps and fades the cars in
}

export const createTraffic = (plane: HTMLElement, host: HTMLElement, city: City, count: number): Traffic => {
  const root = document.createElementNS(NS, 'svg');
  root.setAttribute('class', 'lanes');
  root.setAttribute('width', String(city.n * T));
  root.setAttribute('height', String(city.n * T));
  host.append(root);

  const { c0, c1, r0, r1 } = city.loop;
  const lane = T * 0.14;
  const [x0, x1, y0, y1] = [(c0 + 0.5) * T, (c1 + 0.5) * T, (r0 + 0.5) * T, (r1 + 0.5) * T];
  const paths = [true, false].map((cw) => {
    const d = cw ? lane : -lane;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ring(x0 + d, y0 + d, x1 - d, y1 - d, T * 0.5, cw));
    root.append(p);
    return p;
  });

  const palette = ['car-a', 'car-b', 'car-c', 'car-d', 'car-e'];
  const cars = Array.from({ length: count }, (_, k) => {
    const car = document.createElement('div');
    car.className = `car ${palette[k % palette.length]}`;
    car.style.opacity = '0';
    plane.append(car);
    return car;
  });

  const start = (): void => {
    cars.forEach((car, k) => {
      const path = paths[k % 2]!;
      const length = path.getTotalLength();
      animate(car, {
        ease: 'linear',
        duration: length * (k % 3 === 2 ? 24 : 17), // the slow ones are buses
        loop: true,
        ...svg.createMotionPath(path, (0.07 + k * 0.23) % 1),
      });
      animate(car, { opacity: [0, 1], duration: 600, delay: 2100 + k * 250, ease: 'outQuad' });
    });
  };
  return { cars, svg: root, start };
};
