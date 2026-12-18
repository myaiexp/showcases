// Undo and redo as capped snapshots of the artwork group's JSON
import paper from 'paper';

interface State {
  json: string;
  tag: boolean;
}

export interface History {
  /** Records the artwork as it is now, dropping any redo states. */
  commit(): void;
  /** Starts over with the artwork as it is now as the only state. */
  reset(): void;
  undo(): boolean;
  redo(): boolean;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

/**
 * Each state remembers the page orientation (`tag`) it was drawn on; `restored` gets that tag back.
 * `quiet` runs a function with the selection drawing switched off (exportJSON writes `selected`);
 * `restored` is told after a snapshot was imported, when the old item objects are gone.
 */
export function createHistory(
  art: paper.Group,
  quiet: <T>(fn: () => T) => T,
  tag: () => boolean,
  restored: (tag: boolean) => void,
  cap = 40,
): History {
  const snap = (): State => ({ json: quiet(() => art.exportJSON()), tag: tag() });
  let states: State[] = [snap()];
  let at = 0;
  const go = (to: number): boolean => {
    if (to < 0 || to >= states.length) return false;
    at = to;
    // Importing a Group's JSON into the group replaces its children.
    art.importJSON(states[at]!.json);
    restored(states[at]!.tag);
    return true;
  };
  return {
    commit() {
      states = states.slice(0, at + 1);
      states.push(snap());
      if (states.length > cap) states.shift();
      at = states.length - 1;
    },
    reset() {
      states = [snap()];
      at = 0;
    },
    undo: () => go(at - 1),
    redo: () => go(at + 1),
    get canUndo() {
      return at > 0;
    },
    get canRedo() {
      return at < states.length - 1;
    },
  };
}
