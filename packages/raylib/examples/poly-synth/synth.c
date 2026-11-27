// The polyphonic voice engine: ten voices, four waveforms and an ADSR envelope
#include "synth.h"
#include <math.h>

volatile bool keyDown[KEYS];
volatile int waveform = WAVE_SAW, octaveShift = 0;
volatile float envA = 0.02f, envD = 0.3f, envS = 0.55f, envR = 0.5f;
SynthVoice voices[VOICES];
float scopeBuf[SCOPE];
volatile int scopeHead = 0;
static bool held[KEYS];

void SynthInit(void) { for (int i = 0; i < VOICES; i++) voices[i].stage = STAGE_IDLE; }

// Band-limiting correction at a waveform's jumps, so high notes do not alias
static float Blep(float t, float dt)
{
    if (t < dt) { t /= dt; return t + t - t*t - 1.0f; }
    if (t > 1.0f - dt) { t = (t - 1.0f)/dt; return t*t + t + t + 1.0f; }
    return 0.0f;
}

static float Oscillator(int wave, float p, float dt)
{
    switch (wave)
    {
        case WAVE_SINE: return sinf(2.0f*3.14159265f*p);
        case WAVE_TRIANGLE: return 4.0f*fabsf(p - 0.5f) - 1.0f;
        case WAVE_SQUARE: return ((p < 0.5f)? 1.0f : -1.0f) + Blep(p, dt) - Blep(fmodf(p + 0.5f, 1.0f), dt);
        default: return 2.0f*p - 1.0f - Blep(p, dt);
    }
}

static void NoteOn(int key)
{
    int pick = 0;
    float best = 1.0e9f;
    for (int i = 0; i < VOICES; i++)       // An idle voice, else the quietest releasing one, else the oldest
    {
        float score = (voices[i].stage == STAGE_IDLE)? -1.0e8f : (voices[i].stage == STAGE_RELEASE)? voices[i].level - 1.0e4f : -voices[i].age;
        if (score < best) { best = score; pick = i; }
    }
    SynthVoice *v = &voices[pick];
    int midi = 48 + key + 12*octaveShift;
    *v = (SynthVoice){ key, STAGE_ATTACK, 440.0f*powf(2.0f, (midi - 69)/12.0f), 0.0f, 0.0f, 0.0f, 0.0f, 0.0f };
}

void SynthGenerate(short *out, unsigned int frames)
{
    // Keys going down or up since the last block start or release voices
    for (int k = 0; k < KEYS; k++)
    {
        if (keyDown[k] && !held[k]) { held[k] = true; NoteOn(k); }
        else if (!keyDown[k] && held[k])
        {
            held[k] = false;
            for (int i = 0; i < VOICES; i++) if (voices[i].key == k && voices[i].stage < STAGE_RELEASE)
            { voices[i].stage = STAGE_RELEASE; voices[i].relLevel = voices[i].level; voices[i].relAge = 0.0f; }
        }
    }
    float a = envA, d = envD, s = envS, r = envR, dt = 1.0f/SAMPLE_RATE;
    int wave = waveform;
    for (unsigned int n = 0; n < frames; n++)
    {
        float mix = 0.0f;
        for (int i = 0; i < VOICES; i++)
        {
            SynthVoice *v = &voices[i];
            if (v->stage == STAGE_IDLE) continue;
            switch (v->stage)
            {
                case STAGE_ATTACK: v->level += dt/fmaxf(a, 0.002f); if (v->level >= 1.0f) { v->level = 1.0f; v->stage = STAGE_DECAY; } break;
                case STAGE_DECAY: v->level -= (1.0f - s)*dt/fmaxf(d, 0.01f); if (v->level <= s) { v->level = s; v->stage = STAGE_SUSTAIN; } break;
                case STAGE_SUSTAIN: v->level += (s - v->level)*0.002f; break;
                default:
                    v->level -= v->relLevel*dt/fmaxf(r, 0.02f);
                    v->relAge += dt;
                    if (v->level <= 0.0f) { v->level = 0.0f; v->stage = STAGE_IDLE; }
            }
            if (v->stage < STAGE_RELEASE) v->age += dt;
            float step = v->freq*dt;
            v->phase += step; if (v->phase >= 1.0f) v->phase -= 1.0f;
            mix += Oscillator(wave, v->phase, step)*v->level;
        }
        mix = tanhf(mix*0.4f);
        scopeBuf[scopeHead] = mix;
        scopeHead = (scopeHead + 1)%SCOPE;
        out[n] = (short)(mix*26000.0f);
    }
}
