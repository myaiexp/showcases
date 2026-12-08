// IViewZone: a block of DOM inserted between lines of text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['function pay(order) {', '  const fee = order.total * 0.3;', '  return order.total - fee;', '}', 'pay({ total: 100 });'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 280 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    let zoneId: string | null = null;
    const add = (): void => {
      const note = document.createElement('div');
      note.className = 'vz-note';
      note.textContent = 'Reviewer: is a 30% fee intended?';
      // Zones are only added or removed inside changeViewZones
      editor.changeViewZones((accessor) => {
        if (zoneId) return;
        zoneId = accessor.addZone({ afterLineNumber: 2, heightInPx: 30, domNode: note });
      });
      stage.say('addZone({ afterLineNumber: 2, heightInPx: 30, domNode })');
    };
    const remove = (): void => {
      editor.changeViewZones((accessor) => {
        if (zoneId) accessor.removeZone(zoneId);
        zoneId = null;
      });
      stage.say('removeZone(id)');
    };
    stage.onDispose(remove);
    stage.button('Add zone', { onClick: add });
    stage.button('Remove zone', { onClick: remove });
    add();

    if (stage.preview) {
      stage.loop(async () => {
        await stage.wait(1800);
        remove();
        await stage.wait(1200);
        add();
      });
    }
  },
);
