// setEOL and line accessors: the text as the model sees it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['alpha', 'beta gamma', 'delta'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(CODE, 'plaintext', monaco.Uri.parse('file:///model-eol-and-lines/a.txt')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 200 }), {
      model,
      renderWhitespace: 'all',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const report = (): void => {
    const eol = model.getEOL() === '\r\n' ? 'CRLF' : 'LF';
    stage.say(`EOL ${eol}, ${model.getLineCount()} lines, ${model.getValueLength()} characters`);
    stage.info(
      [
        `getEOL() → ${JSON.stringify(model.getEOL())}`,
        `getLinesContent() → ${JSON.stringify(model.getLinesContent())}`,
        `getLineMaxColumn(2) → ${model.getLineMaxColumn(2)}`,
        `getValueInRange(1:3–2:5) → ${JSON.stringify(model.getValueInRange(new monaco.Range(1, 3, 2, 5)))}`,
      ].join('\n'),
    );
  };
  stage.own(model.onDidChangeContent(report));
  // setEOL rewrites the line breaks; the text itself keeps its lines
  stage.button('setEOL(LF)', { onClick: () => model.setEOL(monaco.editor.EndOfLineSequence.LF) });
  stage.button('setEOL(CRLF)', { onClick: () => model.setEOL(monaco.editor.EndOfLineSequence.CRLF) });
  report();

  if (stage.preview) {
    stage.loop(async () => {
      model.setEOL(monaco.editor.EndOfLineSequence.LF);
      await stage.wait(1200);
      model.setEOL(monaco.editor.EndOfLineSequence.CRLF);
      await stage.wait(1500);
    });
  }
});
