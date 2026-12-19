// Greenhouse: ten original levels, each with a par in moves
export interface Level {
  name: string;
  /** `#` wall, `-` floor, `.` target, `$` pot, `@` gardener (see sokoban.ts). */
  map: readonly string[];
  /** The solver's move count for the level; a run at or under it is a perfect one. */
  par: number;
  /** One shortest-in-pushes solution (the solver's), played by the autopilot; tested. */
  solution: string;
}

export const LEVELS: readonly Level[] = [
  {
    name: 'Seedling',
    map: ['#######', '#-----#', '#-.---#', '#--$--#', '#--@--#', '#######'],
    par: 4,
    solution: 'URUL',
  },
  {
    name: 'Pair',
    map: ['########', '#--..--#', '#------#', '#-$--$-#', '#--@---#', '########'],
    par: 17,
    solution: 'LUULURDDDRRRUURUL',
  },
  {
    name: 'Cross Pollination',
    map: ['#########', '#---.---#', '#--#-#--#', '#-------#', '#.-$@$-.#', '#---$---#', '#--#-#--#', '#-------#', '#########'],
    par: 16,
    solution: 'LLRRRRDDDLLUUUUU',
  },
  {
    name: 'Cloche',
    map: ['############', '#----#-----#', '#-.--#-.---#', '#----------#', '#-$--#--$--#', '#----#-----#', '#-##-#-###-#', '#-@--------#', '############'],
    par: 19,
    solution: 'LUURUURRRRDDRRUURUL',
  },
  {
    name: 'Trellis',
    map: ['#########', '#.-#-.--#', '#--#---.#', '#-$---$-#', '#-@--$--#', '#-------#', '#########'],
    par: 27,
    solution: 'RULDLUUDDDRRRRRUULURDDDLUUU',
  },
  {
    name: 'Potting Shed',
    map: ['##########', '#---#----#', '#-$-#--.-#', '#-$--$-..#', '#-@-#----#', '#---#----#', '##########'],
    par: 47,
    solution: 'LUURLDDRRURRDRULURDLLLDLLURRRRRRLLLLLUURDLDRRRR',
  },
  {
    name: 'Lean-to',
    map: ['##########', '#...-----#', '#-#####--#', '#-$-$-$--#', '#--------#', '#-@------#', '##########'],
    par: 56,
    solution: 'URULDLUUDDRRRRURDLLLURRDRRUURULLLLLRRRRDDDLLURDRUURULLLL',
  },
  {
    name: 'Cold Frame',
    map: ['###########', '#.--#-----#', '#.--#-$-$-#', '#.--------#', '#---#-@-$-#', '#---#-----#', '###########'],
    par: 65,
    solution: 'ULUURDURRDLDLLLLDLUURULDDRRRURRRRDLLLLLLDLURULDRRRDDRRRURULLLLLLL',
  },
  {
    name: 'Orchard',
    map: ['############', '#..--#-----#', '#.---#-$---#', '#----------#', '#-$--#--$--#', '#----#-----#', '#-#-----#-##', '#-@--------#', '############'],
    par: 59,
    solution: 'RUUUURRRUURDRDLLLLDLUURULLDDLDDRUUUDRRRRDDRRURULLLLLDLURULL',
  },
  {
    name: 'Glasshouse',
    map: ['############', '#.-.-.-----#', '#-#-#-#-##-#', '#----------#', '#--$-$-$---#', '#----@-----#', '#-##-##-##-#', '#----------#', '############'],
    par: 51,
    solution: 'LLUUUDRRUULLLRDDDDRRUUUDRRUULLLRDDDDRRUUUDRRRUULLLL',
  },
];

/** Points for clearing a level: 100 at or under par, a point less per extra move, at least 20. */
export const levelPoints = (moves: number, par: number): number => Math.max(20, 100 - Math.max(0, moves - par));

/** The total over every level's best move count (null = not cleared, scores nothing). */
export const totalPoints = (best: readonly (number | null)[]): number =>
  best.reduce<number>((sum, m, i) => sum + (m == null ? 0 : levelPoints(m, LEVELS[i]!.par)), 0);
