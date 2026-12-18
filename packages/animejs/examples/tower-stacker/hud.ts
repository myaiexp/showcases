// hud: score, best, combo callout and the start / game-over card
import type { AnimationParams } from 'animejs';

export type Fx = (targets: object, params: AnimationParams) => unknown;

const div = (cls: string, parent: HTMLElement, text = ''): HTMLElement => {
  const n = document.createElement('div');
  n.className = cls;
  n.textContent = text;
  parent.append(n);
  return n;
};

export function createHud(host: HTMLElement, preview: boolean, fx: Fx) {
  const hud = div('hud', host);
  const score = div('score', hud, '0');
  const best = div('best', hud);
  const combo = div('combo', hud);
  const card = div('card', hud);
  const title = div('card-title', card);
  const sub = div('card-sub', card);
  const prompt = div('card-prompt', card);
  const pop = { s: 1, o: 0 };
  const cardState = { o: 0, y: 12 };
  if (preview) best.hidden = card.hidden = true;

  const drawCombo = (): void => {
    combo.style.opacity = String(pop.o);
    combo.style.transform = `translateY(${(1 - pop.o) * -8}px) scale(${pop.s})`;
  };
  const drawCard = (): void => {
    card.style.opacity = String(cardState.o);
    card.style.transform = `translateY(${cardState.y}px)`;
  };
  drawCombo();
  drawCard();

  function showCard(t: string, s: string, p: string): void {
    title.textContent = t;
    sub.textContent = s;
    prompt.textContent = p;
    if (preview) return;
    fx(cardState, { o: 1, y: 0, duration: 520, ease: 'outCubic', onUpdate: drawCard });
  }

  return {
    setScore: (v: number) => (score.textContent = String(v)),
    setBest: (v: number) => (best.textContent = v > 0 ? `Best ${v}` : ''),
    showStart: () => showCard('Tower Stacker', 'Drop each block as it lines up. Perfect drops build a combo.', 'Tap, click or press Space'),
    showOver: (s: number, b: number) =>
      showCard(s >= b && s > 0 ? 'New best' : 'Collapsed', `${s} ${s === 1 ? 'level' : 'levels'} stacked. Best ${b}.`, 'Tap to stack again'),
    hideCard: () => fx(cardState, { o: 0, y: -10, duration: 240, ease: 'outQuad', onUpdate: drawCard }),
    flash(text: string): void {
      if (preview) return;
      combo.textContent = text;
      pop.s = 0.6;
      pop.o = 1;
      fx(pop, {
        s: [{ to: 1.25, duration: 160, ease: 'outBack' }, { to: 1, duration: 200 }],
        o: { to: 0, delay: 650, duration: 400, ease: 'inQuad' },
        onUpdate: drawCombo,
      });
    },
  };
}
