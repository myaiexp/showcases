// Add, reply to, resolve and delete a comment on a cell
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
    sheet.getRange('A1:B1').setValues([['Item', 'Price']]);
    sheet.getRange('A2:B4').setValues([['Tea', 3.5], ['Coffee', 4.2], ['Juice', 5]]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    const text = (t: string) => univerAPI.newRichText().insertText(t);
    const add = async (): Promise<void> => {
      await sheet.getRange('B3').addCommentAsync(univerAPI.newTheadComment().setContent(text('Is this price right?')).setId('c1'));
      stage.say('addCommentAsync: B3 gets a comment marker');
    };
    const reply = async (): Promise<void> => {
      await sheet.getCommentById('c1')?.replyAsync(univerAPI.newTheadComment().setContent(text('Checked: yes.')));
      stage.say('replyAsync: the thread now has a reply');
    };
    const resolve = async (): Promise<void> => {
      await sheet.getCommentById('c1')?.resolveAsync();
      stage.say('resolveAsync: the thread is resolved');
    };
    const remove = async (): Promise<void> => {
      await sheet.getCommentById('c1')?.deleteAsync();
      stage.say('deleteAsync: the comment is gone');
    };
    const report = (): void =>
      stage.info(sheet.getComments().map((c) => `${c.getIsRoot() ? 'root' : 'reply'}: ${c.getRichText().toPlainText()} (resolved: ${c.getCommentData().resolved})`).join('\n') || 'no comments');

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await add();
          await stage.wait(1500);
          await reply();
          await stage.wait(1500);
          await resolve();
          await stage.wait(1500);
          await remove();
          await stage.wait(1300);
        }
      });
    } else {
      stage.button('Add comment', { onClick: () => stage.play(async () => { await add(); report(); }) });
      stage.button('Reply', { onClick: () => stage.play(async () => { await reply(); report(); }) });
      stage.button('Resolve', { onClick: () => stage.play(async () => { await resolve(); report(); }) });
      stage.button('Delete', { onClick: () => stage.play(async () => { await remove(); report(); }) });
    }
  },
);
