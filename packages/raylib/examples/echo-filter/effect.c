// The echo and filter effect: a feedback delay into a resonant low-pass, as an audio processor
#include "effect.h"
#include <math.h>

#define DELAY_MAX (SAMPLE_RATE*2)

volatile EffectParams fx = { 0.3f, 0.5f, 0.4f, 6000.0f, 0.7f };
volatile bool bypass = false;
float histDry[HIST], histWet[HIST];
volatile int histHead = 0;

static float delayBuf[2][DELAY_MAX];
static int writePos = 0;
static float delaySmooth = 0.3f*SAMPLE_RATE;
static float damp[2];                           // One-pole low-pass in the feedback path
static float low[2], band[2];                   // State variable filter
static float peakDry = 0.0f, peakWet = 0.0f;
static int histCount = 0;

void EffectProcessor(void *buffer, unsigned int frames)
{
    float *io = (float *)buffer;
    float time = fx.time, feedback = fx.feedback, mix = fx.mix, cutoff = fx.cutoff, reso = fx.reso;
    float f = 2.0f*sinf(3.14159265f*cutoff/(2.0f*SAMPLE_RATE)), q = 1.0f/(0.55f + 7.0f*reso*reso);

    for (unsigned int i = 0; i < frames; i++)
    {
        delaySmooth += (time*SAMPLE_RATE - delaySmooth)*0.0004f;       // Turning the knob bends the pitch, like tape
        float rp = (float)writePos - delaySmooth;
        if (rp < 0.0f) rp += DELAY_MAX;
        int r0 = (int)rp, r1 = (r0 + 1)%DELAY_MAX;
        float frac = rp - r0, dry[2] = { io[2*i], io[2*i + 1] }, out[2];

        for (int c = 0; c < 2; c++)
        {
            float echo = delayBuf[1 - c][r0]*(1.0f - frac) + delayBuf[1 - c][r1]*frac;     // Ping-pong: each side hears the other's echo
            damp[c] += (echo - damp[c])*0.35f;
            delayBuf[c][writePos] = dry[c] + damp[c]*feedback;
            float wet = dry[c] + echo*mix*1.4f;

            // Chamberlin state variable filter, low-pass output (run twice a sample so it stays stable up high)
            for (int pass = 0; pass < 2; pass++)
            {
                low[c] += f*band[c];
                float high = wet - low[c] - q*band[c];
                band[c] += f*high;
            }
            out[c] = bypass? dry[c] : low[c];
            if (out[c] > 1.0f) out[c] = 1.0f; else if (out[c] < -1.0f) out[c] = -1.0f;
        }
        writePos = (writePos + 1)%DELAY_MAX;
        io[2*i] = out[0]; io[2*i + 1] = out[1];

        float d = fabsf(dry[0]), w = fabsf(out[0]);
        if (d > peakDry) peakDry = d;
        if (w > peakWet) peakWet = w;
        if (++histCount >= 512)
        {
            histCount = 0;
            histDry[histHead] = peakDry; histWet[histHead] = peakWet;
            histHead = (histHead + 1)%HIST;
            peakDry = peakWet = 0.0f;
        }
    }
}
