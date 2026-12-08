// document.undo and document.redo over a few edits
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),

        ],
      }),
    );

    // A body from paragraphs: runs name the words to style, and every index is computed from the text.
    const makeBody = (paras: { text: string; style?: IParagraphStyle; runs?: [string, ITextStyle][] }[]): IDocumentBody => {
      let data = '';
      const paragraphs: NonNullable<IDocumentBody['paragraphs']> = [];
      const textRuns: NonNullable<IDocumentBody['textRuns']> = [];
      paras.forEach((p, i) => {
        for (const [word, ts] of p.runs ?? []) {
          const at = p.text.indexOf(word);
          if (at >= 0) textRuns.push({ st: data.length + at, ed: data.length + at + word.length, ts });
        }
        data += `${p.text}\r`;
        paragraphs.push({ startIndex: data.length - 1, paragraphId: `p${i}`, paragraphStyle: p.style });
      });
      return { dataStream: `${data}\n`, paragraphs, textRuns };
    };
    const doc = univerAPI.createDocument({
      id: 'doc-undo',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'History' }]),
    });
    await stage.rendered(univerAPI);

    const edits = ['first edit', 'second edit', 'third edit'];
    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          for (const e of edits) {
            doc.appendParagraph(e);
            stage.say(`appendParagraph("${e}")`);
            await stage.wait(900);
          }
          for (let i = 0; i < 3; i++) {
            doc.undo();
            stage.say('undo()');
            await stage.wait(900);
          }
          for (let i = 0; i < 3; i++) {
            doc.redo();
            stage.say('redo()');
            await stage.wait(900);
          }
          for (const p of doc.getParagraphs().slice(1).reverse()) p.remove();
          await stage.wait(600);
        }
      });
    } else {
      let n = 0;
      stage.button('Append', { onClick: () => doc.appendParagraph(`edit ${++n}`) });
      stage.button('Undo', { onClick: () => doc.undo() });
      stage.button('Redo', { onClick: () => doc.redo() });
    }
  },
);
