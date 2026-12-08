// Dialog: openDialog renders a registered component in a draggable dialog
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
  stage.own(univerAPI.registerComponent('DemoDialog', () => createElement('div', { style: { padding: 8 } }, 'Hello from a registered component')));
  let dialog: { dispose(): void } | undefined;
  const open = (): void => {
    dialog?.dispose();
    dialog = univerAPI.openDialog({
      id: 'demo-dialog', draggable: true, width: stage.preview ? 200 : 320, title: { title: 'My dialog' },
      children: { label: 'DemoDialog' }, onClose: () => {},
    });
    stage.say('openDialog({ id, title, children: { label } })');
  };
  stage.onDispose(() => dialog?.dispose());
  stage.every(2400, (i) => { if (i % 2 === 0) open(); else { dialog?.dispose(); dialog = undefined; stage.say('dialog.dispose()'); } });
  stage.button('Open dialog', { onClick: open });
});
