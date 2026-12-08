// A document made from an IDocumentData snapshot, then extended through the Facade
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
      id: 'doc-create',
      title: 'Demo',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Hello Univer' }, { text: 'This document came from an IDocumentData snapshot.' }]),
    });
    await stage.rendered(univerAPI);
    stage.say('createDocument({ id, documentStyle, body: { dataStream, paragraphs } })');

    const lines = ['dataStream holds the text,', 'paragraphs mark where each one ends,', 'textRuns carry the styles.'];
    const show = (): void => stage.info(`id: ${doc.getId()}\ndataStream: ${JSON.stringify(doc.save().body?.dataStream)}`);
    show();
    if (stage.preview) {
      stage.every(1300, (i) => {
        if (i % 4 === 3) {
          for (const p of doc.getParagraphs().slice(2).reverse()) p.remove();
        } else {
          doc.appendParagraph(lines[i % 4]!);
        }
      });
    } else {
      let n = 0;
      stage.button('Append a paragraph', { onClick: () => { doc.appendParagraph(`Paragraph ${++n}`); show(); } });
    }
  },
);
