// Insert a table of contents from the headings with InsertTableOfContentsCommand
import { InsertTableOfContentsCommand, UniverDocsTocPlugin, UpdateTableOfContentsCommand } from '@univerjs/docs-toc';
import { UniverDocsTocUIPlugin } from '@univerjs/docs-toc-ui';
import DocsTocEnUS from '@univerjs/docs-toc-ui/locale/en-US';
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, NamedStyleType, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS, DocsTocEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),

        ],
        plugins: [UniverDocsTocPlugin, UniverDocsTocUIPlugin],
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
    const h = (text: string, level: NamedStyleType) => ({ text, style: { namedStyleType: level } });
    const doc = univerAPI.createDocument({
      id: 'doc-toc',
      documentStyle: { documentFlavor: DocumentFlavor.TRADITIONAL, pageSize: { width: 320, height: 420 }, marginTop: 20, marginBottom: 20, marginLeft: 24, marginRight: 24 },
      body: makeBody([
        { text: '' },
        h('Introduction', NamedStyleType.HEADING_1),
        { text: 'Why this exists.' },
        h('Method', NamedStyleType.HEADING_1),
        { text: 'How it works.' },
        h('Results', NamedStyleType.HEADING_1),
        { text: 'What we found.' },
      ]),
    });
    await stage.rendered(univerAPI);

    // The command inserts at the cursor: put it in the empty first paragraph.
    const insert = async (): Promise<void> => {
      doc.setSelection(0, 0);
      await stage.wait(300);
      const done = await univerAPI.executeCommand(InsertTableOfContentsCommand.id, { levels: 3, showPageNumbers: true, rightAlignPageNumbers: true });
      stage.say('InsertTableOfContentsCommand { levels: 3 }');
      stage.info(`InsertTableOfContentsCommand -> ${done}\nfirst lines: ${JSON.stringify(doc.getParagraphs().slice(0, 4).map((p) => p.getText()))}`);
    };
    stage.play(insert);
    const rename = async (title: string): Promise<void> => {
      doc.getParagraphs().find((p) => p.getText() === 'Results' || p.getText() === 'Findings')?.setText(title);
      const done = await univerAPI.executeCommand(UpdateTableOfContentsCommand.id, { mode: 'entireTable' });
      stage.say(`"${title}" heading, then UpdateTableOfContentsCommand`);
      stage.info(`UpdateTableOfContentsCommand -> ${done}`);
    };
    if (stage.preview) {
      stage.every(2200, (i) => void rename(i % 2 ? 'Results' : 'Findings'));
    } else {
      let n = 0;
      stage.button('Rename a heading and update', { onClick: () => void rename(n++ % 2 ? 'Results' : 'Findings') });
    }
  },
);
