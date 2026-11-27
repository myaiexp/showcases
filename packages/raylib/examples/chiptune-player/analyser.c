// A small FFT spectrum analyser fed with stereo float frames
#include "analyser.h"
#include <math.h>

#define FFT_SIZE 1024

volatile float spectrum[BANDS];
static float ring[FFT_SIZE];
static int head = 0;

static void Fft(float *re, float *im)
{
    for (int i = 1, j = 0; i < FFT_SIZE; i++)       // Bit-reversal permutation
    {
        int bit = FFT_SIZE >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { float t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (int len = 2; len <= FFT_SIZE; len <<= 1)
    {
        float ang = -6.2831853f/len;
        for (int i = 0; i < FFT_SIZE; i += len) for (int k = 0; k < len/2; k++)
        {
            float wr = cosf(ang*k), wi = sinf(ang*k);
            int a = i + k, b = i + k + len/2;
            float xr = re[b]*wr - im[b]*wi, xi = re[b]*wi + im[b]*wr;
            re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
    }
}

void AnalyseFrames(void *bufferData, unsigned int frames)
{
    const float *in = (const float *)bufferData;
    for (unsigned int i = 0; i < frames; i++) { ring[head] = 0.5f*(in[2*i] + in[2*i + 1]); head = (head + 1)%FFT_SIZE; }

    static float re[FFT_SIZE], im[FFT_SIZE];
    for (int i = 0; i < FFT_SIZE; i++)
    {
        float w = 0.5f - 0.5f*cosf(6.2831853f*i/(FFT_SIZE - 1));     // Hann window
        re[i] = ring[(head + i)%FFT_SIZE]*w; im[i] = 0.0f;
    }
    Fft(re, im);

    // Log-spaced bands from bin 2 (86 Hz) to bin 372 (16 kHz) at 44.1 kHz
    for (int b = 0; b < BANDS; b++)
    {
        int lo = (int)(2.0f*powf(186.0f, (float)b/BANDS)), hi = (int)(2.0f*powf(186.0f, (float)(b + 1)/BANDS));
        if (hi <= lo) hi = lo + 1;
        float peak = 0.0f;
        for (int k = lo; k < hi; k++) { float m = sqrtf(re[k]*re[k] + im[k]*im[k]); if (m > peak) peak = m; }
        float db = 20.0f*log10f(peak/(FFT_SIZE/4.0f) + 1e-6f);
        float v = (db + 75.0f)/65.0f;
        v = v < 0.0f? 0.0f : (v > 1.0f? 1.0f : v);
        v *= v;
        spectrum[b] = (v > spectrum[b])? v : spectrum[b]*0.9f + v*0.1f;
    }
}
