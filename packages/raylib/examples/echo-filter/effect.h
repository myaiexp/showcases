// The echo and filter effect: a feedback delay into a resonant low-pass, as an audio processor
#ifndef EFFECT_H
#define EFFECT_H

#include <stdbool.h>

#define SAMPLE_RATE 44100
#define HIST 240                // Level history columns, 512 frames each (about 2.8 s)

typedef struct { float time, feedback, mix, cutoff, reso; } EffectParams;

extern volatile EffectParams fx;        // Written by the knobs, read by the audio thread
extern volatile bool bypass;
extern float histDry[HIST], histWet[HIST];
extern volatile int histHead;

// raylib's AudioCallback shape: interleaved stereo floats, processed in place
void EffectProcessor(void *buffer, unsigned int frames);

#endif
