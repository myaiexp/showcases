// mosaic-vgplot example: cast, tryCast and the numeric shorthands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cast, tryCast and the numeric shorthands",
  summary:
    "cast converts a column to another SQL type and tryCast returns NULL where the conversion fails. int32, float32 and float64 are shorthands for common casts.",
  section: "SQL: Expressions & operators",
  tags: ["cast", "tryCast", "int32", "float32", "float64"],
  docs: [
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
