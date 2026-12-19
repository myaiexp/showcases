// Disk Map: a seeded, fictional laptop home folder of about 3,000 files, built from word lists
import { makeKit, type Kit } from './fs-kit.ts';
import { buildCache, buildLibrary, buildProjects } from './fs-system.ts';
import { ARTISTS, ALBUMS, BOOK_WORDS, CLIP_WORDS, DOC_WORDS, INSTALLERS, OCCASIONS, PLACES, TRACK_WORDS } from './words.ts';
import { totals, type DiskNode } from './tree.ts';

const MB = 1e6;
const GB = 1e9;

function photos(k: Kit, root: DiskNode): void {
  const top = k.dir(root, 'Photos');
  const place = k.deck(PLACES);
  let shot = 1000;
  for (let year = 2019; year <= 2024; year++) {
    const y = k.dir(top, String(year));
    for (let e = k.int(3, 4); e > 0; e--) {
      const event = k.dir(y, `${place()} ${k.pick(OCCASIONS)}`);
      for (let n = k.int(12, 28); n > 0; n--) {
        shot += k.int(1, 4);
        const raw = k.chance(0.08);
        k.file(event, `IMG_${shot}.${raw ? 'dng' : k.chance(0.1) ? 'heic' : 'jpg'}`, raw ? k.size(25 * MB, 0.1, 22 * MB, 29 * MB) : k.size(4.2 * MB, 0.3, 2 * MB, 8 * MB));
      }
    }
  }
  const shots = k.dir(top, 'Screenshots');
  for (let n = 0; n < 24; n++) k.file(shots, `Screenshot ${2024 - (n % 3)}-${String(1 + (n % 12)).padStart(2, '0')}-${String(1 + ((n * 7) % 28)).padStart(2, '0')} at ${k.int(8, 21)}.${k.int(10, 59)}.${k.int(10, 59)}.png`, k.size(0.9 * MB, 0.5, 0.2 * MB, 4 * MB));
}

function videos(k: Kit, root: DiskNode): void {
  const top = k.dir(root, 'Videos');
  const place = k.deck(PLACES);
  const word = k.deck(CLIP_WORDS);
  for (const group of ['Trips', 'Family', 'Edits']) {
    const g = k.dir(top, group);
    const folders = group === 'Trips' ? 5 : 2;
    for (let f = 0; f < folders; f++) {
      const d = k.dir(g, group === 'Trips' ? place() : `${2020 + f * 2} ${word()}`);
      for (let n = k.int(4, 8); n > 0; n--) {
        k.file(d, `${word()}_${String(n).padStart(2, '0')}.${k.chance(0.6) ? 'mov' : 'mp4'}`, k.size(0.9 * GB, 0.85, 0.2 * GB, 4 * GB));
      }
    }
  }
  const rec = k.dir(top, 'Screen Recordings');
  for (let n = 0; n < 14; n++) k.file(rec, `Recording ${n + 1}.mov`, k.size(0.35 * GB, 0.5, 0.2 * GB, 0.9 * GB));
}

function music(k: Kit, root: DiskNode): void {
  const albums = k.dir(k.dir(root, 'Music'), 'Albums');
  const artist = k.deck(ARTISTS);
  const album = k.deck(ALBUMS);
  const track = k.deck(TRACK_WORDS);
  for (let a = 0; a < 38; a++) {
    const flac = k.chance(0.15);
    const dir = k.dir(k.dir(albums, artist()), album());
    for (let t = 1; t <= k.int(8, 13); t++) {
      const title = `${track()} ${track()}`;
      k.file(dir, `${String(t).padStart(2, '0')} ${title}.${flac ? 'flac' : 'mp3'}`, flac ? k.size(30 * MB, 0.25, 18 * MB, 45 * MB) : k.size(8.5 * MB, 0.3, 3 * MB, 16 * MB));
    }
    k.file(dir, 'cover.jpg', k.size(0.4 * MB, 0.4, 0.1 * MB, 1.2 * MB));
  }
}

function downloads(k: Kit, root: DiskNode): void {
  const top = k.dir(root, 'Downloads');
  for (const [name, bytes] of INSTALLERS) k.file(top, name, Math.round(bytes * (0.95 + 0.1 * (k.int(0, 100) / 100))));
  const doc = k.deck(DOC_WORDS);
  for (let n = 0; n < 22; n++) k.file(top, `${doc()} ${2020 + (n % 5)}.pdf`, k.size(1.4 * MB, 0.8, 0.1 * MB, 12 * MB));
  for (let n = 0; n < 8; n++) k.file(top, `photo-${k.int(100, 999)}.jpg`, k.size(3 * MB, 0.4, 1 * MB, 7 * MB));
}

function documents(k: Kit, root: DiskNode): void {
  const top = k.dir(root, 'Documents');
  const doc = k.deck(DOC_WORDS);
  const taxes = k.dir(top, 'Taxes');
  for (let y = 2019; y <= 2024; y++) {
    const d = k.dir(taxes, String(y));
    for (let n = k.int(6, 11); n > 0; n--) k.file(d, `${doc()}.pdf`, k.size(0.5 * MB, 0.7, 0.05 * MB, 5 * MB));
  }
  const work = k.dir(top, 'Work');
  for (const team of ['Roadmaps', 'Meeting notes', 'Proposals']) {
    const d = k.dir(work, team);
    for (let n = 0; n < 16; n++) k.file(d, `${doc()} ${n + 1}.${k.pick(['docx', 'xlsx', 'pptx', 'pdf'])}`, k.size(0.8 * MB, 0.9, 0.04 * MB, 14 * MB));
  }
  const receipts = k.dir(top, 'Receipts');
  for (let n = 0; n < 36; n++) k.file(receipts, `Receipt ${2023 + (n % 2)}-${String(1 + (n % 12)).padStart(2, '0')}-${String(n + 1).padStart(3, '0')}.pdf`, k.size(0.12 * MB, 0.6, 0.02 * MB, 0.9 * MB));
  const books = k.dir(top, 'Books');
  for (const title of BOOK_WORDS) k.file(books, `${title}.${k.chance(0.5) ? 'epub' : 'pdf'}`, k.size(9 * MB, 0.9, 1 * MB, 60 * MB));
  const notes = k.dir(top, 'Notes');
  for (let n = 0; n < 24; n++) k.file(notes, `${doc()} ideas.txt`, k.size(6e3, 1, 300, 90e3));
  k.file(top, 'Archive 2019.zip', Math.round(3.4 * GB));
  k.file(top, 'Old laptop backup.zip', Math.round(6.1 * GB));
}

/** The whole disk: the same tree for the same seed. */
export function makeDisk(seed = 7): DiskNode {
  const k = makeKit(seed);
  const root: DiskNode = { name: '~', path: '~', size: 0, children: [] };
  photos(k, root);
  videos(k, root);
  music(k, root);
  buildProjects(k, root);
  downloads(k, root);
  documents(k, root);
  buildCache(k, root);
  buildLibrary(k, root);
  totals(root);
  return root;
}
