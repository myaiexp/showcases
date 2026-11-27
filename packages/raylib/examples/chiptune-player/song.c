// Song data for the chiptune player: a four-bar loop in A minor (Am, F, C, G)
#include "song.h"

int songNotes[CHANNELS][SONG_STEPS];
const char *chordNames[4] = { "Am", "F", "C", "G" };
const char *channelNames[CHANNELS] = { "LEAD", "ARP", "BASS", "DRUMS" };

// One bar of lead melody per chord (1 = hold the note, 0 = rest)
static const int lead[4][16] = {
    { 76, 1, 1, 1, 79, 1, 76, 1, 72, 1, 1, 1, 76, 1, 1, 0 },
    { 77, 1, 1, 1, 81, 1, 77, 1, 72, 1, 74, 1, 77, 1, 1, 0 },
    { 79, 1, 1, 1, 76, 1, 72, 1, 79, 1, 1, 1, 84, 1, 79, 1 },
    { 74, 1, 1, 1, 71, 1, 74, 1, 79, 1, 77, 1, 74, 1, 1, 0 } };
static const int chordTones[4][4] = { { 57, 60, 64, 69 }, { 53, 57, 60, 65 }, { 55, 60, 64, 67 }, { 55, 59, 62, 67 } };
static const int bassRoot[4] = { 45, 41, 48, 43 };

void BuildSong(void)
{
    static const int arpOrder[16] = { 0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 1 };
    for (int bar = 0; bar < 4; bar++) for (int s = 0; s < 16; s++)
    {
        int i = bar*16 + s;
        songNotes[0][i] = lead[bar][s];
        songNotes[1][i] = chordTones[bar][arpOrder[s]];
        // Bass: eighth notes on the root, jumping an octave on the off-beats
        songNotes[2][i] = (s%2 == 0)? bassRoot[bar] + ((s%8 == 6)? 12 : 0) : NOTE_HOLD;
        int d = NOTE_REST;
        if (s%2 == 0) d = DRUM_HAT;
        if (s == 0 || s == 8 || (s == 10 && bar%2 == 1)) d = DRUM_KICK;
        if (s == 4 || s == 12) d = DRUM_SNARE;
        if (bar == 3 && s >= 13) d = DRUM_SNARE;
        songNotes[3][i] = d;
    }
}
