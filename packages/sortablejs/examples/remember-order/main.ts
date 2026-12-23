// An album ranking saved to localStorage by the README's store, rebuilt on demand
import Sortable from 'sortablejs';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { loopDrive } from '../../shared/drive.ts';
import { release } from '../../shared/lifecycle.ts';
import './style.css';

const ALBUMS = ['Blue Hour', 'Paper Planes', 'Night Shift', 'Slow Rivers', 'Golden Static'];
// The store key comes from the group name. Cards use their own, so they never touch the full view's order.
const PREFIX = 'showcases-sortablejs-remember-order:';

// Storage can be full (setItem throws) or blocked (reading window.localStorage throws).
function readOrder(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Stores `order`; false when the browser refused. */
function writeOrder(key: string, order: string): boolean {
  try {
    localStorage.setItem(key, order);
    return true;
  } catch {
    return false;
  }
}

/** Removes the stored order; false when the browser refused. */
function clearOrder(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

const mount: Mount = (el, { preview, signal }) => {
  const group = preview ? 'remember-order-card' : 'remember-order';
  const key = PREFIX + group;
  // Cards start from a clean slate every time; the full view keeps what you did last visit.
  if (preview) clearOrder(key);

  const head = document.createElement('div');
  head.className = 'head';
  head.innerHTML = '<span class="note"></span>';
  const list = document.createElement('ol');
  list.className = 'albums';
  el.append(head, list);
  el.classList.toggle('compact', preview);
  const note = head.querySelector('.note')!;
  let sortable: Sortable | null = null;
  /** The list is in an order the browser refused to store. */
  let unsaved = false;

  const build = (): void => {
    if (sortable?.el) sortable.destroy();
    unsaved = false;
    list.replaceChildren();
    for (const a of ALBUMS) {
      const li = document.createElement('li');
      li.className = 'album';
      li.dataset['id'] = a;
      li.textContent = a;
      list.append(li); // always created in the original order...
    }
    sortable = Sortable.create(list, {
      group, // its name doubles as the storage key
      animation: 150,
      ghostClass: 'ghost',
      store: {
        // ...and store.get puts them back in the saved order while the list is created.
        get: (s) => {
          const order = readOrder(PREFIX + groupName(s));
          return order ? order.split('|') : [];
        },
        // set runs after every drop, before Sortable ends the drag: a throw here would leave
        // that drag open, and with it every other list on the page.
        set: (s) => {
          unsaved = !writeOrder(PREFIX + groupName(s), s.toArray().join('|'));
          if (unsaved) flash('Could not save: storage is full or blocked');
        },
      },
    });
  };
  const groupName = (s: Sortable): string => {
    const g = s.options.group;
    return typeof g === 'string' ? g : (g?.name ?? '');
  };
  const flash = (text: string): void => {
    note.textContent = text;
  };
  build();
  flash(readOrder(key) ? 'Restored your saved order' : 'Drag to rank');

  const reload = (): void => {
    build();
    flash(readOrder(key) ? 'Reloaded: rebuilt from the saved order' : 'Reloaded: no saved order, back to the original');
  };
  if (!preview) {
    button(head, 'Reload list', () => {
      if (unsaved) sortable?.save(); // storage may have room again
      if (unsaved) flash('Not reloaded: your order could not be saved (storage is full or blocked), so the list stays as it is');
      else reload();
    });
    button(head, 'Reset', () => {
      const cleared = clearOrder(key);
      build();
      flash(cleared ? 'Cleared: back to the original order' : 'Could not clear the saved order: storage is blocked');
    });
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Rank the albums, then reload the list, or even the whole page: your order stays.';
    el.append(hint);
  } else {
    loopDrive(el, signal, async (hand) => {
      flash('Drag to rank');
      await hand.drag(list.lastElementChild!, { el: list.firstElementChild!, fy: 0.2 }, 0.9);
      await hand.wait(0.6);
      list.replaceChildren(); // the list vanishes...
      await hand.wait(0.4);
      reload(); // ...and is rebuilt in the saved order
      await hand.wait(1);
    }, 0.4);
  }

  return () => {
    if (preview) clearOrder(key);
    if (sortable) release(sortable);
  };
};

export default mount;
