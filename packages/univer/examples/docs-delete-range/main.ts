// Removing a span of text with deleteRange, then restoring it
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
    const sentence = 'Offsets count UTF-16 code units from the start of the body.';
    const doc = univerAPI.createDocument({
      id: 'doc-delete',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: sentence }]),
    });
    await stage.rendered(univerAPI);

    const cut = (startOffset: number, endOffset: number): void => {
      doc.deleteRange({ startOffset, endOffset });
      stage.say(`deleteRange({ startOffset: ${startOffset}, endOffset: ${endOffset} })`);
    };
    const restore = (): void => {
      doc.getParagraphs()[0]?.setText(sentence);
      stage.say('setText restores the sentence');
    };
    if (stage.preview) {
      stage.every(1500, (i) => {
        const step = i % 4;
        if (step === 0) cut(0, 8);
        else if (step === 1) cut(doc.getParagraphs()[0]!.getText().length - 9, doc.getParagraphs()[0]!.getText().length);
        else if (step === 2) cut(0, 6);
        else restore();
      });
    } else {
      stage.button('Delete first word', { onClick: () => cut(0, 8) });
      stage.button('Delete the last 9 characters', { onClick: () => { const n = doc.getParagraphs()[0]!.getText().length; cut(n - 9, n); } });
      stage.button('Restore', { onClick: restore });
    }
  },
);
