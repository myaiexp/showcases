// minimap section headers: MARK: and #region comments labelled in the overview
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const body = (n: number): string => Array.from({ length: n }, (_, i) => `console.log(${i});`).join('\n');
const CODE = [
  '// MARK: Setup',
  body(8),
  '// MARK: - Parsing',
  body(10),
  '// #region Rendering',
  body(8),
  '// #endregion',
  '// MARK: Teardown',
  body(8),
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 360 }), {
      value: CODE,
      language: 'javascript',
      minimap: {
        enabled: true,
        renderCharacters: false,
        // MARK: comments and #region markers get a header drawn in the minimap
        showMarkSectionHeaders: true,
        showRegionSectionHeaders: true,
        sectionHeaderFontSize: stage.preview ? 8 : 11,
      },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  stage.say("minimap: { showMarkSectionHeaders, showRegionSectionHeaders }");

  const state = { mark: true, region: true };
  const apply = (): void => {
    editor.updateOptions({
      minimap: { enabled: true, renderCharacters: false, showMarkSectionHeaders: state.mark, showRegionSectionHeaders: state.region, sectionHeaderFontSize: stage.preview ? 8 : 11 },
    });
    stage.say(`showMarkSectionHeaders: ${state.mark}, showRegionSectionHeaders: ${state.region}`);
  };
  stage.toggle('showMarkSectionHeaders', { checked: true, onChange: (v) => ((state.mark = v), apply()) });
  stage.toggle('showRegionSectionHeaders', { checked: true, onChange: (v) => ((state.region = v), apply()) });

  if (stage.preview) {
    stage.loop(async () => {
      for (const [mark, region] of [[true, true], [false, true], [true, false], [false, false]]) {
        state.mark = mark!;
        state.region = region!;
        apply();
        await stage.wait(1600);
      }
    });
  }
});
