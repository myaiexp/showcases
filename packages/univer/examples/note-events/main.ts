// Note events logged, with a Before event that vetoes deleting the protected note
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsNotePreset } from '@univerjs/preset-sheets-note';
import SheetsNoteEnUS from '@univerjs/preset-sheets-note/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsNoteEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsNotePreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Notes' }).getActiveSheet();
    sheet.getRange('A1:A3').setValues([['Open'], ['Protected'], ['Done']]);
    sheet.setColumnWidths(0, 1, 110);
    await stage.rendered(univerAPI);

    const log: string[] = [];
    const note = (what: string): void => {
      log.push(what);
      stage.info(log.slice(-9).join('\n'));
    };
    for (const name of ['SheetNoteAdd', 'SheetNoteUpdate', 'SheetNoteDelete'] as const) {
      stage.own(univerAPI.addEvent(univerAPI.Event[name], (p) => note(`${name} row ${p.row + 1}`)));
    }
    // The note on row 2 (index 1) cannot be deleted.
    stage.own(
      univerAPI.addEvent(univerAPI.Event.BeforeSheetNoteDelete, (p) => {
        if (p.row === 1) {
          p.cancel = true;
          note('BeforeSheetNoteDelete row 2: cancelled');
        }
      }),
    );

    stage.play(async () => {
      while (!stage.disposed) {
        sheet.getRange('A1').createOrUpdateNote({ note: 'Free note', width: 120, height: 60, show: true });
        sheet.getRange('A2').createOrUpdateNote({ note: 'Guarded note', width: 120, height: 60, show: true });
        stage.say('two notes added');
        await stage.wait(1700);
        sheet.getRange('A1').createOrUpdateNote({ note: 'Edited', width: 120, height: 60, show: true });
        await stage.wait(1500);
        sheet.getRange('A1').deleteNote();
        sheet.getRange('A2').deleteNote();
        stage.say('delete both: only one goes');
        await stage.wait(1700);
        sheet.getRange('A2').createOrUpdateNote({ note: 'Guarded note', width: 120, height: 60, show: false });
        await stage.wait(300);
        log.length = 0;
      }
    });
  },
);
