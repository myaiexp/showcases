// Sheet events: SheetCreated, SheetNameChanged, SheetDeleted and BeforeSheetDelete (cancellable) around sheet changes
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Events' });
  workbook.getActiveSheet().setName('Main');
  const lines: string[] = [];
  const note = (t: string): void => { lines.unshift(t); lines.length = Math.min(lines.length, 8); stage.say(t); stage.info(lines.join('\n')); };
  let veto = false;
  univerAPI.addEvent(univerAPI.Event.SheetCreated, () => note('SheetCreated'));
  univerAPI.addEvent(univerAPI.Event.SheetNameChanged, (e) => note('SheetNameChanged -> ' + e.newName));
  univerAPI.addEvent(univerAPI.Event.SheetDeleted, () => note('SheetDeleted'));
  univerAPI.addEvent(univerAPI.Event.BeforeSheetDelete, (e) => {
    if (veto) { e.cancel = true; note('BeforeSheetDelete cancelled'); }
  });
  stage.toggle('Veto deletes', { checked: false, onChange: (v) => (veto = v) });
  stage.play(async () => {
    for (;;) {
      const s = workbook.insertSheet('Temp');
      await stage.wait(1000);
      s.setName('Renamed');
      await stage.wait(1000);
      workbook.deleteSheet(s);
      await stage.wait(1000);
      if (veto) workbook.deleteSheet(workbook.getSheetByName('Renamed') ?? s);
    }
  });
});
