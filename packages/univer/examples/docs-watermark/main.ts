// A text watermark over a document
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { UniverWatermarkPlugin } from '@univerjs/watermark';
import '@univerjs/watermark/facade';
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
        plugins: [UniverWatermarkPlugin],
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
    univerAPI.createDocument({
      id: 'doc-watermark',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Confidential memo' }, { text: 'The watermark is drawn over the document, not written into it.' }]),
    });
    await stage.rendered(univerAPI);

    const mark = (content: string, rotate: number): void => {
      univerAPI.addWatermark(univerAPI.Enum.IWatermarkTypeEnum.Text, {
        content,
        fontSize: 22,
        color: '#dc2626',
        bold: true,
        italic: false,
        direction: 'ltr',
        x: 20,
        y: 20,
        repeat: true,
        spacingX: 50,
        spacingY: 50,
        rotate,
        opacity: 0.3,
      });
      stage.say(`addWatermark('text', { content: '${content}', rotate: ${rotate} })`);
    };
    mark('DRAFT', -30);
    if (stage.preview) stage.every(1800, (i) => (i % 3 === 2 ? (univerAPI.deleteWatermark(), stage.say('deleteWatermark()')) : mark(i % 3 ? 'FINAL' : 'DRAFT', i % 3 ? 0 : -30)));
    else {
      stage.button('Draft', { onClick: () => mark('DRAFT', -30) });
      stage.button('Final', { onClick: () => mark('FINAL', 0) });
      stage.button('Remove', { onClick: () => univerAPI.deleteWatermark() });
    }
  },
);
