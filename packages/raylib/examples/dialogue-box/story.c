// The lighthouse keeper's conversation, as data
#include "story.h"
#include <stddef.h>

const Line story[STORY_COUNT] = {
    { 0, "A traveller on the cliff path, alone, in this fog? Brave of you. Or foolish. Which one are you?",
      { "Brave, I hope.", "Mostly lost.", "I came about the light." }, { 1, 2, 3 } },
    { 0, "Hope is a fine lamp, but it burns down. Sit by the stove before the wind takes your hat.",
      { "Tell me about the light.", "I should go.", NULL }, { 3, 5, 0 } },
    { 0, "Lost is honest, and honest folk are rare out here. The lamp room has a spare stool.",
      { "Show me the lamp.", "Is there any food?", NULL }, { 4, 6, 0 } },
    { 0, "It turns once every twelve seconds, and in forty years it has missed a single turn. Shall I tell you why?",
      { "Yes, please.", "Maybe later.", NULL }, { 7, 5, 0 } },
    { 0, "Mind the lens. A hundred and four glass prisms, each one older than the two of us together.",
      { "How does it work?", "Back downstairs.", NULL }, { 3, 0, 0 } },
    { 0, "Then go carefully. The path forgets its own bends in the dark, and so do I.",
      { "Start again.", NULL, NULL }, { 0, 0, 0 } },
    { 0, "There is soup, and it is mostly kindness. Sit, eat, and ask me about the light afterwards.",
      { "Ask about the light.", NULL, NULL }, { 3, 0, 0 } },
    { 0, "The night my brother's ship passed, I slept. Now I never do on watch, and the lamp has not missed since.",
      { "Start again.", NULL, NULL }, { 0, 0, 0 } },
};
