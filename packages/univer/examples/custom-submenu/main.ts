// Submenus: createSubmenu groups createMenu items with separators and nests another submenu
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
          header: true,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'UI' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 90);
  sheet.getRange('A1:D4').setValues([['Item', 'Qty', 'Price', 'Total'], ['Apples', 4, 0.5, '=B2*C2'], ['Pears', 2, 0.8, '=B3*C3'], ['Plums', 9, 0.25, '=B4*C4']]);
  sheet.getRange('A1:D1').setFontWeight('bold');
  await stage.rendered(univerAPI);
  const act = (name: string) => () => { sheet.getActiveRange()?.setValue(name); stage.say(name + ' clicked'); };
  const a = univerAPI.createMenu({ id: 'sub-a', title: 'Fill "A"', action: act('A') });
  const b = univerAPI.createMenu({ id: 'sub-b', title: 'Fill "B"', action: act('B') });
  const nestedLeaf = univerAPI.createMenu({ id: 'sub-n', title: 'Nested item', action: act('nested') });
  const nested = univerAPI.createSubmenu({ id: 'sub-nested', title: 'Nested' }).addSubmenu(nestedLeaf);
  const root = univerAPI.createSubmenu({ id: 'sub-root', title: 'Fillers' }).addSubmenu(a).addSeparator().addSubmenu(b).addSubmenu(nested);
  root.appendTo('contextMenu.others');
  univerAPI.createSubmenu({ id: 'sub-root-ribbon', title: 'Fill menu' }).addSubmenu(a).addSubmenu(b).appendTo('ribbon.start.others');
  stage.say('Right-click a cell: "Fillers" holds two items, a separator and a nested submenu');
  stage.every(1500, (i) => { sheet.getRange(1 + (i % 3), 0).activate(); });
});
