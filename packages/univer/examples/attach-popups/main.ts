// Cell popups: attachPopup shows a registered component beside a cell and attachAlertPopup shows an alert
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
          header: false,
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
  // React is Univer's own: its component manager hands out createElement.
  const { createElement } = univerAPI.getComponentManager().reactUtils;
  stage.own(univerAPI.registerComponent('DemoPopup', () => createElement('div', { style: { padding: 8, whiteSpace: 'nowrap' } }, 'Popup anchored to a cell')));
  let current: ReturnType<ReturnType<typeof sheet.getRange>['attachPopup']> | undefined;
  stage.onDispose(() => current?.dispose());
  stage.every(2000, (i) => {
    current?.dispose();
    if (i % 2 === 0) {
      current = sheet.getRange('B2').attachPopup({ componentKey: 'DemoPopup' });
      stage.say('attachPopup({ componentKey })');
    } else {
      current = sheet.getRange('C3').attachAlertPopup({ key: 'demo-alert', title: 'Heads up', message: 'attachAlertPopup', width: 200, height: 70, type: 1 });
      stage.say('attachAlertPopup({ type: 1 })');
    }
  });
});
