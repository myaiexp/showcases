// A small FFT spectrum analyser fed with stereo float frames
#ifndef ANALYSER_H
#define ANALYSER_H

#define BANDS 32

extern volatile float spectrum[BANDS];          // 0..1 per band, low to high pitch

// Takes interleaved stereo frames, as an audio processor receives them
void AnalyseFrames(void *bufferData, unsigned int frames);

#endif
