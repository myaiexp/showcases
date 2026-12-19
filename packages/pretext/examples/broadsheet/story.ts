// The front page's original copy; "|" marks where a long word may break with a hyphen
const soft = (s: string): string => s.replaceAll('|', '\u00AD');

export const PAPER = {
  name: 'The Meridian Ledger',
  dateline: ['Vol. CXLII · No. 51', 'Saturday, 19 December 2026', 'Late Edition · Two pence'],
  kicker: 'Harbour & Shore',
  headline: 'Harbour Board Votes to Keep Saltmere’s Lamp Lit, and the Last Ferry With It',
  byline: { by: 'By ', name: 'Ines Okafor-Lund', role: ' · Harbour Correspondent · ', chip: '6 MIN READ' },
};

/** The drop cap's letter; the first paragraph below starts after it. */
export const DROP_CAP = 'T';

export const PULL_QUOTE = {
  text: 'A lamp is cheaper than a funeral, and it does not ask for a vote every winter.',
  who: 'INES VARGA, HARBOURMASTER',
};

export const CAPTION = { full: 'Fig. 1. The Pier Light’s moon', card: 'Fig. 1' };

export const FOLIO = { page: 'A1', note: 'Printed at the Quayside Press' };

export const STORY: string[] = [
  soft(
    'he Salt|mere Harbour Board voted six to three on Thursday night to keep the Pier Light burning through the winter and to renew the ferry con|tract for a further five years, ending a dis|pute that had divided the town since the autumn. The decision, taken in a council cham|ber so crowded that late arrivals listened from the stairs, settles a question that many residents had come to regard as unanswerable.',
  ),
  soft(
    'The ar|gu|ment began in October, when an in|de|pen|dent survey found that the iron lantern on the end of the pier needed re|plac|ing before the spring tides. The estimate, a little over ninety thou|sand pounds, was more than the board had spent on the whole harbour in any year since the war. Coun|cil|lors who favoured econ|o|my pointed out that the mod|ern chart plotters aboard every fishing boat in the sound make a light|house large|ly decorative. Those on the other side re|plied that a dec|o|ra|tion was what the town had been paying for all along, and that it had never once complained of the bill.',
  ),
  soft(
    'The ferry was a separate matter that became en|tan|gled with the first. The little pas|sen|ger boat that crosses to Hollin Island four times a day carries about two hundred people a week in winter, most of them is|land|ers going to work, to school or to the phar|ma|cy. It loses money in every month but July. The op|er|a|tor had said openly that without a guaranteed subsidy it would sell the vessel in the new year, and the is|land|ers had begun, quietly, to ask what a road bridge might cost.',
  ),
  soft(
    'Ines Varga, who has been harbour|mas|ter for nineteen years, spoke last and for barely four minutes. She did not mention the survey. She described instead a night in February when a trawler out of Brack|wa|ter, its radar dead, found the mouth of the sound by the light alone, and she read out the names of the six men aboard. “A lamp is cheaper than a funeral,” she said, “and it does not ask for a vote every winter.” Nobody in the cham|ber, by several ac|counts, moved until she had sat down.',
  ),
  soft(
    'The vote itself was brisk. Coun|cil|lor Tomas Reyes, who had led the case for econ|o|my, withdrew his amendment before it was sec|ond|ed and said that he would rather lose an ar|gu|ment than a harbour. The three votes against came from members who objected not to the lamp but to the fi|nanc|ing: the board will cover the first year from its reserves and ask the county for the re|main|der, a plan that one of them called “hope with a spread|sheet”.',
  ),
  soft(
    'The work will be done by a firm of light|house en|gi|neers from the north coast, which has promised to keep the original cast-iron frame and replace only the lens, the lamp and the cor|rod|ed gallery rail. Its representative told the meeting that the old Fresnel glass, cracked since a storm in 1987, had been ex|am|ined and could not be saved, but that the new lens would be set in the same bronze ring so that the beam would look, from the water, exactly as it always has. “Sailors are con|ser|va|tive people,” he said. “They like the light where they left it.”',
  ),
  soft(
    'On Hollin Island the news was received with relief and a certain amount of sus|pi|cion. Marguerite Alder, who keeps the island shop and has crossed on the morning boat for thirty years, said she would believe in the ferry when she saw it leave on Christ|mas Eve. The op|er|a|tor, reached by telephone on Friday, confirmed that the sailing time|ta|ble would run unchanged over the holiday and that the con|tract, once signed, would include a clause pro|tect|ing the winter crossings from can|cel|la|tion for anything short of a gale.',
  ),
  soft(
    'There remains the matter of money. The county has not yet agreed to the board’s request, and its trea|sur|er has said only that the ap|pli|ca|tion will be con|sid|ered in the new year. Harbour Board officials are quietly op|ti|mis|tic. A fund opened by the Salt|mere His|tor|i|cal Society on Friday morning had raised four thou|sand pounds by noon, most of it in notes and coins left in a biscuit tin on the counter of the Anchor Bakery, where the queue for the sticky buns stretched, for once, past the door for a different reason.',
  ),
  soft(
    'Work on the lantern is ex|pect|ed to begin in March. Until then the old lamp will keep its sched|ule, coming on at dusk and going off at first light, and the people of Salt|mere, who have spent the autumn arguing about it, will go on doing what they have always done with it, which is to look for it on the way home and be glad to see it. The board meets again on the ninth of January, when the paint|ers will be asked to quote for the pier rail|ings.',
  ),
];
