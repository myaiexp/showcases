// Log the comment events while a comment is added, edited, resolved and deleted
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsThreadCommentPreset } from '@univerjs/preset-sheets-thread-comment';
import SheetsCommentEnUS from '@univerjs/preset-sheets-thread-comment/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsCommentEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsThreadCommentPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Comments' }).getActiveSheet();
    sheet.getRange('A1:A3').setValues([['Draft'], ['Review'], ['Ship']]);
    sheet.setColumnWidths(0, 1, 120);
    await stage.rendered(univerAPI);

    const log: string[] = [];
    const note = (what: string): void => {
      log.push(what);
      stage.info(log.slice(-8).join('\n'));
    };
    for (const name of ['CommentAdded', 'CommentUpdated', 'CommentResolved', 'CommentDeleted'] as const) {
      stage.own(univerAPI.addEvent(univerAPI.Event[name], () => note(name)));
    }

    const text = (t: string) => univerAPI.newRichText().insertText(t);
    stage.play(async () => {
      while (!stage.disposed) {
        await sheet.getRange('A2').addCommentAsync(univerAPI.newTheadComment().setContent(text('Please look')).setId('e1'));
        await stage.wait(1500);
        await sheet.getCommentById('e1')?.updateAsync(text('Please look again'));
        stage.say('updateAsync');
        await stage.wait(1500);
        await sheet.getCommentById('e1')?.resolveAsync();
        stage.say('resolveAsync');
        await stage.wait(1500);
        await sheet.clearComments();
        stage.say('sheet.clearComments()');
        await stage.wait(1500);
      }
    });
  },
);
