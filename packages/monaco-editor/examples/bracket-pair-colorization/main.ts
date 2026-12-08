// bracketPairColorization and guides: nested brackets coloured and connected
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = [
  'function deep(a) {',
  '  return [',
  '    { items: [ (a + 1) * (a - 1), [[a]] ] },',
  '    { call: fn(g(h(a))) },',
  '  ];',
  '}',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      bracketPairColorization: { enabled: true, independentColorPoolPerBracketType: false },
      guides: { bracketPairs: true, bracketPairsHorizontal: true, indentation: true, highlightActiveBracketPair: true },
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  editor.setPosition({ lineNumber: 3, column: 22 });

  const s = { colors: true, indep: false, pairs: true, indent: true };
  const apply = (): void => {
    editor.updateOptions({
      bracketPairColorization: { enabled: s.colors, independentColorPoolPerBracketType: s.indep },
      guides: { bracketPairs: s.pairs, bracketPairsHorizontal: s.pairs, indentation: s.indent },
    });
    stage.say(`colorization: ${s.colors}, independent pools: ${s.indep}, bracket guides: ${s.pairs}`);
  };
  const t = [
    stage.toggle('bracketPairColorization.enabled', { checked: s.colors, onChange: (v) => ((s.colors = v), apply()) }),
    stage.toggle('independentColorPoolPerBracketType', { checked: s.indep, onChange: (v) => ((s.indep = v), apply()) }),
    stage.toggle('guides.bracketPairs', { checked: s.pairs, onChange: (v) => ((s.pairs = v), apply()) }),
    stage.toggle('guides.indentation', { checked: s.indent, onChange: (v) => ((s.indent = v), apply()) }),
  ];
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [c, i, p] of [[true, false, true], [true, true, false], [false, false, true], [true, false, false]]) {
        Object.assign(s, { colors: c, indep: i, pairs: p });
        t.forEach((x, k) => x?.set([c, i, p, true][k]!));
        apply();
        await stage.wait(1700);
      }
    });
  }
});
