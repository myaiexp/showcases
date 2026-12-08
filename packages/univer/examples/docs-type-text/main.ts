// Typing into a document with insertText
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
      id: 'doc-type',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: '' }]),
    });
    await stage.rendered(univerAPI);

    const words = 'Every edit goes through a command, so undo, redo and collaboration all work.'.split(' ');
    let at = 0;
    const type = (i: number): void => {
      if (i % (words.length + 3) >= words.length) {
        if (i % (words.length + 3) === words.length + 2) {
          doc.getParagraphs()[0]?.setText('');
          at = 0;
        }
        return;
      }
      const w = (at ? ' ' : '') + words[i % (words.length + 3)];
      doc.insertText(at, w);
      at += w.length;
      stage.say(`insertText(${at - w.length}, ${JSON.stringify(w)})`);
    };
    if (stage.preview) stage.every(350, type);
    else {
      let n = 0;
      stage.button('Type the next word', { onClick: () => type(n++ % words.length) });
      stage.button('Insert at the start', { onClick: () => { doc.insertText(0, '>> '); at += 3; } });
    }
  },
);
