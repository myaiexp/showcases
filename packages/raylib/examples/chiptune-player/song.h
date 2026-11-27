// Song data for the chiptune player: four channels of 64 sixteenth-note steps
#ifndef SONG_H
#define SONG_H

#define CHANNELS 4              // Lead pulse, arpeggio pulse, triangle bass, noise drums
#define SONG_STEPS 64           // Four bars of sixteenth notes
#define NOTE_REST 0
#define NOTE_HOLD 1             // Keep the previous note sounding
#define DRUM_KICK 10
#define DRUM_SNARE 11
#define DRUM_HAT 12

extern int songNotes[CHANNELS][SONG_STEPS];     // MIDI note numbers, or NOTE_*/DRUM_* codes
extern const char *chordNames[4];
extern const char *channelNames[CHANNELS];

void BuildSong(void);

#endif
