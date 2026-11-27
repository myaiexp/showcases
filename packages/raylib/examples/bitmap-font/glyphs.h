// The 5x7 pixel font: 64 glyphs (ASCII 32 to 95), one byte per row, bit 4 is the left pixel
#ifndef GLYPHS_H
#define GLYPHS_H

#define GLYPH_FIRST 32
#define GLYPH_COUNT 64
#define GLYPH_W 5
#define GLYPH_H 7

extern const unsigned char glyphRows[GLYPH_COUNT][GLYPH_H];

#endif
