// Log the doc.command ids that Facade edits execute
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
      id: 'doc-log',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Command log' }]),
    });
    await stage.rendered(univerAPI);

    const log: string[] = [];
    stage.own(
      univerAPI.addEvent(univerAPI.Event.CommandExecuted, ({ id }) => {
        if (!id.startsWith('doc.')) return;
        log.push(id);
        stage.say(id);
        stage.info(log.slice(-10).join('\n'));
      }),
    );
    let n = 0;
    const edit = (): void => {
      const step = n++ % 3;
      if (step === 0) doc.appendParagraph(`Line ${n}`);
      else if (step === 1) doc.getParagraphs()[0]?.setStyle({ textStyle: { bl: 1 } });
      else void univerAPI.executeCommand('doc.command.set-name', { unitId: doc.getId(), name: `Notes ${n}` });
    };
    if (stage.preview) stage.every(1200, edit);
    else stage.button('Run an edit', { onClick: edit });
  },
);
