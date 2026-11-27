// The polyphonic voice engine: ten voices, four waveforms and an ADSR envelope
#ifndef SYNTH_H
#define SYNTH_H

#include <stdbool.h>

#define SAMPLE_RATE 44100
#define KEYS 25                 // Two octaves of semitones plus the top C
#define VOICES 10
#define SCOPE 1024
#define HOLD_TIME 0.4f          // How long the editor shows a held key, between decay and release

enum { WAVE_SINE, WAVE_TRIANGLE, WAVE_SQUARE, WAVE_SAW };
enum { STAGE_ATTACK, STAGE_DECAY, STAGE_SUSTAIN, STAGE_RELEASE, STAGE_IDLE };

typedef struct { int key, stage; float freq, phase, level, age, relAge, relLevel; } SynthVoice;

extern volatile bool keyDown[KEYS];             // Set by the main loop, read by the audio thread
extern volatile int waveform, octaveShift;
extern volatile float envA, envD, envS, envR;   // Seconds, seconds, level, seconds
extern SynthVoice voices[VOICES];
extern float scopeBuf[SCOPE];
extern volatile int scopeHead;

void SynthInit(void);
void SynthGenerate(short *out, unsigned int frames);     // 16-bit mono

#endif
