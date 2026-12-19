// A place name for each seed, printed on the sheet title

const FIRST = ['Harrow', 'Kestrel', 'Wether', 'Ammer', 'Tarn', 'Orrin', 'Skell', 'Brack', 'Linnet', 'Corrie', 'Sable', 'Ravel'];
const LAST = ['Fell', 'Pike', 'Moor', 'Edge', 'Law', 'Scar', 'Rigg', 'Dale'];

export function placeName(seed: number): string {
  const a = Math.abs(Math.floor(seed * 2654435761)) >>> 0;
  return `${FIRST[a % FIRST.length]} ${LAST[(a >>> 8) % LAST.length]}`;
}

/** Sheet numbers run 01-99 from the seed. */
export function sheetNumber(seed: number): string {
  return String((Math.abs(Math.floor(seed * 7919)) % 99) + 1).padStart(2, '0');
}
