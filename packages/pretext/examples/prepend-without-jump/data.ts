// Deterministic message text for a given id
import { seededLcg } from '@/random.ts';
const WORDS =
  'earlier older history message loaded from the server arrives later than the ones already on screen so it lands above them and would push everything down'.split(
    ' ',
  );

export function messageText(id: number): string {
  const rand = seededLcg(id * 2654435761);
  const n = 2 + Math.floor(rand() * rand() * 40);
  const words: string[] = [];
  for (let i = 0; i < n; i++) words.push(WORDS[Math.floor(rand() * WORDS.length)] ?? '');
  return `#${id} ${words.join(' ')}.`;
}

export const SAMPLE_TEXT = `${WORDS.join(' ')} #0123456789`;
