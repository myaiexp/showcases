// Comment threads anchored to text ranges
import { UniverDocsCorePreset } from '@univerjs/preset-docs-core';
import DocsCoreEnUS from '@univerjs/preset-docs-core/locales/en-US';
import { UniverDocsThreadCommentPreset } from '@univerjs/preset-docs-thread-comment';
import DocsCommentEnUS from '@univerjs/preset-docs-thread-comment/locales/en-US';
import { createUniver, LocaleType, mergeLocales, DocumentFlavor, type IDocumentBody, type IParagraphStyle, type ITextStyle } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';
// The comment Facade is not part of the preset: these two entries add createCommentAsync and friends.
import '@univerjs/thread-comment/facade';
import '@univerjs/docs-thread-comment/facade';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(DocsCoreEnUS, DocsCommentEnUS) },
        darkMode: true,
        presets: [
          UniverDocsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverDocsThreadCommentPreset(),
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
      id: 'doc-comment',
      documentStyle: { documentFlavor: DocumentFlavor.MODERN },
      body: makeBody([{ text: 'Comments attach to text ranges: this phrase, that word, any span.' }]),
    });
    await stage.rendered(univerAPI);

    const text = doc.getParagraphs()[0]!.getText();
    const span = (word: string) => doc.getTextRange(text.indexOf(word), text.indexOf(word) + word.length);
    const show = async (): Promise<void> => {
      const threads = await span('phrase').listCommentsAsync();
      stage.info(`comments on "phrase": ${threads.length}`);
    };
    const targets = ['this phrase', 'that word', 'any span'];
    if (stage.preview) {
      stage.play(async () => {
        for (let i = 0; ; i++) {
          await span(targets[i % 3]!).createCommentAsync(`Please review "${targets[i % 3]}".`);
          stage.say(`createCommentAsync on "${targets[i % 3]}"`);
          await stage.wait(1800);
        }
      });
    } else {
      for (const t of targets) {
        stage.button(`Comment "${t}"`, { onClick: () => stage.play(async () => { await span(t).createCommentAsync(`Please review "${t}".`); await show(); }) });
      }
    }
  },
);
