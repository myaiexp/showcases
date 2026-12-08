// Sidebar: registerComponent adds a React component and openSidebar renders it in the side panel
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
  // React is Univer's own: its component manager hands out createElement.
  const { createElement } = univerAPI.getComponentManager().reactUtils;
  let opened = 0;
  stage.own(
    univerAPI.registerComponent('DemoSidebar', () =>
      createElement('div', { style: { padding: 12, lineHeight: 1.5 } }, createElement('b', null, 'Hello Univer!'), createElement('div', null, 'Opened ' + opened + ' time(s)')),
    ),
  );
  let sidebar: { dispose(): void } | undefined;
  const open = (): void => {
    opened++;
    sidebar = univerAPI.openSidebar({ header: { title: 'My sidebar' }, children: { label: 'DemoSidebar' }, width: stage.preview ? 140 : 320, onClose: () => stage.say('onClose') });
    stage.say('openSidebar({ children: { label: "DemoSidebar" } })');
  };
  const close = (): void => { sidebar?.dispose(); sidebar = undefined; stage.say('sidebar.dispose()'); };
  stage.onDispose(close);
  stage.every(2200, (i) => (i % 2 === 0 ? open() : close()));
  stage.button('Open', { onClick: open });
  stage.button('Close', { onClick: close });
});
