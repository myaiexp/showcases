// A sticky note on a cell, updated and then deleted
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
    sheet.getRange('A1:B1').setValues([['Task', 'Owner']]);
    sheet.getRange('A2:B4').setValues([['Plan', 'Ann'], ['Build', 'Bo'], ['Ship', 'Cy']]);
    sheet.setColumnWidths(0, 2, 70);
    await stage.rendered(univerAPI);

    const cell = sheet.getRange('A2');
    const list = (): void =>
      stage.info(sheet.getNotes().map((n) => `${sheet.getRange(n.row, n.col).getA1Notation()}: ${JSON.stringify(n.note)}`).join('\n') || 'no notes');
    const put = (text: string, show: boolean): void => {
      cell.createOrUpdateNote({ note: text, width: 140, height: 70, show });
      stage.say(`createOrUpdateNote({ note: '${text}', show: ${show} })`);
      list();
    };
    const drop = (): void => {
      cell.deleteNote();
      stage.say('deleteNote()');
      list();
    };

    put('Kick-off on Monday', true);
    if (stage.preview) {
      const steps = [() => put('Moved to Tuesday', true), () => put('Moved to Tuesday', false), drop, () => put('Kick-off on Monday', true)];
      stage.every(1700, (i) => steps[i % 4]!());
    } else {
      stage.button('Update text', { onClick: () => put('Moved to Tuesday', true) });
      stage.button('Hide it', { onClick: () => put('Moved to Tuesday', false) });
      stage.button('Delete', { onClick: drop });
    }
  },
);
