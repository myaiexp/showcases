// The card's script: the camera flies between places while the sheet steps through its detents
import type { Live } from '../../shared/live.ts';
import type { Detent } from './logic.ts';

export interface PreviewActions {
  select(id: string | null): void;
  detent(d: Detent): void;
  category(c: string): void;
}

/** One step every couple of seconds, calling only the piece's own actions. No pointer events are made. */
export function runPreview(live: Live, a: PreviewActions): void {
  const steps: (() => void)[] = [
    () => a.select('brine'),
    () => a.detent('half'),
    () => a.select('ledger'),
    () => a.detent('full'),
    () => a.select(null),
    () => a.category('food'),
    () => a.select('lantern'),
    () => a.detent('half'),
    () => (a.select(null), a.category('all')),
    () => a.select('central'),
    () => a.select('ferry'),
    () => a.select(null),
    () => a.detent('full'),
    () => a.detent('half'),
  ];
  let i = 0;
  live.after(0.7, () => steps[i++ % steps.length]!());
  live.every(2.4, () => steps[i++ % steps.length]!());
}
