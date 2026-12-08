// Read the document back as a snapshot with save()
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, BooleanNumber, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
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
      id: 'doc-save',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Save me', runs: [['Save', { bl: BooleanNumber.TRUE }]] }]),
    });
    await stage.rendered(univerAPI);

    const show = (): void => {
      const body = doc.save().body;
      stage.say(`dataStream: ${JSON.stringify(body?.dataStream)}`.slice(0, 70));
      stage.info(`dataStream: ${JSON.stringify(body?.dataStream)}\nparagraphs: ${JSON.stringify(body?.paragraphs?.map((p) => p.startIndex))}\ntextRuns: ${JSON.stringify(body?.textRuns)}`);
    };
    show();
    let n = 0;
    const edit = (): void => {
      doc.appendParagraph(`Edit ${++n}`);
      show();
    };
    if (stage.preview) stage.every(1300, (i) => (i % 5 === 4 ? (doc.getParagraphs().slice(1).reverse().forEach((p) => p.remove()), (n = 0), show()) : edit()));
    else stage.button('Append a paragraph', { onClick: edit });
  },
);
