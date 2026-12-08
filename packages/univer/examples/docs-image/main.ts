// An inline document image from a data URL, then resized, rotated and wrapped
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { UniverDocsDrawingPreset } from '@univerjs/preset-docs-drawing';
import DocsDrawingEnUS from '@univerjs/preset-docs-drawing/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS, DocsDrawingEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverDocsDrawingPreset(),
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
      id: 'doc-image',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'A picture sits in the text flow:' }, { text: 'and text continues after it, as it would around any inline object.' }]),
    });
    await stage.rendered(univerAPI);

    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 150;
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#6366f1';
    g.fillRect(0, 0, 240, 150);
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(70, 55, 28, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#a5b4fc';
    g.beginPath();
    g.moveTo(0, 150);
    g.lineTo(100, 70);
    g.lineTo(170, 120);
    g.lineTo(240, 60);
    g.lineTo(240, 150);
    g.fill();

    const image = await doc.insertImage({
      source: canvas.toDataURL('image/png'),
      imageSourceType: univerAPI.Enum.ImageSourceType.BASE64,
      width: 110,
      wrappingStyle: univerAPI.Enum.TextWrappingStyle.INLINE,
    });
    stage.say('insertImage({ source, imageSourceType: BASE64, width: 110, wrappingStyle: INLINE })');
    if (!image) throw new Error('the image was not inserted');
    stage.info(`image id ${image.getId()}, size ${JSON.stringify(image.getSize())}`);

    if (stage.preview) {
      stage.every(1100, (i) => {
        image.setSize(70 + (i % 4) * 25, (70 + (i % 4) * 25) * 0.625);
        image.setRotate((i % 4) * 8);
      });
    } else {
      stage.slider('Width', { min: 40, max: 240, step: 10, value: 110, onInput: (w) => image.setSize(w, w * 0.625) });
      stage.slider('Rotate', { min: 0, max: 360, step: 5, value: 0, onInput: (a) => image.setRotate(a) });
      stage.button('Remove', { onClick: () => image.remove() });
    }
  },
);
