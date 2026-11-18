// raylib example: Data codecs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data codecs',
  summary: 'Type text and see CompressData and DecompressData shrink it and prove the round trip, with a byte map of both, a compression-ratio bar, Base64 from EncodeDataBase64 and the CRC32, MD5, SHA-1 and SHA-256 hashes live.',
  section: 'Core',
  tags: ['CompressData', 'DecompressData', 'EncodeDataBase64', 'ComputeCRC32', 'ComputeMD5', 'ComputeSHA1', 'ComputeSHA256'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
