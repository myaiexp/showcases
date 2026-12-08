// textRuns with bold, italic, underline, strikethrough, colour, background and size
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
    const on = BooleanNumber.TRUE;
    const doc = univerAPI.createDocument({
      id: 'doc-runs',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([
        { text: 'Text runs style ranges', runs: [['Text runs', { bl: on }]] },
        { text: 'bold  italic  underline  strike', runs: [['bold', { bl: on }], ['italic', { it: on }], ['underline', { ul: { s: on } }], ['strike', { st: { s: on } }]] },
        { text: 'colour  background  large', runs: [['colour', { cl: { rgb: '#dc2626' } }], ['background', { bg: { rgb: '#fde68a' } }], ['large', { fs: 24 }]] },
      ]),
    });
    await stage.rendered(univerAPI);
    stage.say('textRuns: { st, ed, ts: { bl, it, ul, st, cl, bg, fs } }');

    // The word "colour" starts paragraph 3; recolour it through the Facade.
    const start = doc.save().body!.dataStream.indexOf('colour');
    const palette = ['#dc2626', '#16a34a', '#2563eb', '#9333ea'];
    const tint = (i: number): void => {
      doc.getTextRange(start, start + 'colour'.length).setTextStyle({ cl: { rgb: palette[i % 4]! } });
    };
    if (stage.preview) stage.every(900, tint);
    else stage.slider('Colour', { min: 0, max: 3, step: 1, value: 0, onInput: tint });
  },
);
