// A tile per bundled theme, filterable by light and dark
import { bundledThemesInfo, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// fizzbuzz
for (let i = 1; i <= 15; i++)
  console.log(i % 15 ? i % 5 ? i % 3
    ? i : 'Fizz' : 'Buzz' : 'FizzBuzz')`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 500 });
  const grid = stage.pane('tw-grid');

  if (stage.preview) {
    // Cards: four tiles at a time, moving through the list.
    stage.play(async () => {
      for (let i = 0; ; i = (i + 4) % bundledThemesInfo.length) {
        const pick = [0, 1, 2, 3].map((n) => bundledThemesInfo[(i + n) % bundledThemesInfo.length]!);
        const htmls = await Promise.all(pick.map((t) => codeToHtml(code, { lang: 'js', theme: t.id })));
        grid.replaceChildren();
        htmls.forEach((html, n) => {
          const tile = stage.pane('tw-tile', grid);
          tile.dataset['name'] = pick[n]!.displayName;
          stage.show(tile, html);
        });
        await stage.wait(1600);
      }
    });
    return stage.dispose;
  }

  const tiles = await Promise.all(
    bundledThemesInfo.map(async (t) => {
      const tile = stage.pane('tw-tile', grid);
      tile.dataset['name'] = `${t.displayName} · ${t.type}`;
      stage.show(tile, await codeToHtml(code, { lang: 'js', theme: t.id }));
      return [t.type, tile] as const;
    }),
  );
  const count = (type: string) => tiles.filter(([t]) => type === 'all' || t === type).length;
  stage.select('Show', {
    options: ['all', 'dark', 'light'].map((v) => ({ value: v, label: `${v} (${count(v)})` })),
    onChange: (type) => {
      for (const [t, tile] of tiles) tile.hidden = type !== 'all' && t !== type;
    },
  });
  stage.say(`${count('dark')} dark and ${count('light')} light themes.`);
  return stage.dispose;
};

export default mount;
