// registerLinkProvider and registerLinkOpener: T-42 becomes a link that the page handles itself
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `Fixed in T-42, see also T-7.
Blocked by T-108 until Friday.
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'changelog' });

    stage.own(
      monaco.languages.registerLinkProvider('changelog', {
        provideLinks(model) {
          const matches = model.findMatches('T-\\d+', false, true, false, null, false);
          // Each link is a range and a URL; the scheme here is our own
          return { links: matches.map((m) => ({ range: m.range, url: `ticket:${model.getValueInRange(m.range).slice(2)}` })) };
        },
      }),
    );

    // Without an opener a click would navigate; this one handles "ticket:" itself
    stage.own(
      monaco.editor.registerLinkOpener({
        open(resource) {
          if (resource.scheme !== 'ticket') return false;
          stage.info(`opened ticket ${resource.path}`);
          return true;
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'changelog',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        links: true,
        colorDecorators: false,
      }),
    );
    stage.say('provideLinks → ILink { range, url } + registerLinkOpener');

    if (stage.preview) {
      const spots: [number, number][] = [
        [1, 12],
        [2, 15],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Ctrl+click a ticket number.' },
);
