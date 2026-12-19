// Invented cards, their first transactions, and the purchases a payment cycles
export interface Tx {
  merchant: string;
  /** Negative for money out, in cents. */
  cents: number;
  when: string;
}

export interface CardDef {
  id: string;
  bank: string;
  product: string;
  holder: string;
  last4: string;
  expiry: string;
  /** Seeds the card's generated artwork. */
  seed: number;
  /** Starting balance in cents. */
  start: number;
  tx: Tx[];
}

export const CARDS: CardDef[] = [
  {
    id: 'aurora',
    bank: 'Northwind Bank',
    product: 'Aurora Debit',
    holder: 'M. ARDEN',
    last4: '4821',
    expiry: '09/29',
    seed: 7,
    start: 248650,
    tx: [
      { merchant: 'Lumen Café', cents: -480, when: 'Today' },
      { merchant: 'Pinebrook Market', cents: -2315, when: 'Today' },
      { merchant: 'Salary, Brightwork', cents: 312000, when: 'Yesterday' },
      { merchant: 'Tidal Books', cents: -1790, when: 'Mon' },
    ],
  },
  {
    id: 'kite',
    bank: 'Kiteline',
    product: 'Everyday Credit',
    holder: 'M. ARDEN',
    last4: '9034',
    expiry: '02/28',
    seed: 23,
    start: 91220,
    tx: [
      { merchant: 'Ferry Line', cents: -620, when: 'Today' },
      { merchant: 'Oddfellow Cinema', cents: -1250, when: 'Yesterday' },
      { merchant: 'Marlow Bakery', cents: -835, when: 'Yesterday' },
      { merchant: 'Refund, Tidal Books', cents: 1790, when: 'Sun' },
    ],
  },
  {
    id: 'olive',
    bank: 'Olive & Vale',
    product: 'Travel Plus',
    holder: 'M. ARDEN',
    last4: '1177',
    expiry: '11/27',
    seed: 41,
    start: 532000,
    tx: [
      { merchant: 'Skyward Tickets', cents: -5900, when: 'Today' },
      { merchant: 'Harbor Hotel', cents: -18400, when: 'Sat' },
      { merchant: 'Copper Kettle', cents: -1460, when: 'Sat' },
    ],
  },
  {
    id: 'halcyon',
    bank: 'Halcyon Trust',
    product: 'Slate Reserve',
    holder: 'M. ARDEN',
    last4: '6502',
    expiry: '06/30',
    seed: 64,
    start: 1480075,
    tx: [
      { merchant: 'Quill & Compass', cents: -9500, when: 'Yesterday' },
      { merchant: 'Dividend, Halcyon', cents: 42000, when: 'Fri' },
      { merchant: 'Lumen Café', cents: -480, when: 'Thu' },
    ],
  },
];

export interface Purchase {
  merchant: string;
  cents: number;
}

/** What the terminal asks for, in turn. */
export const PURCHASES: Purchase[] = [
  { merchant: 'Lumen Café', cents: 480 },
  { merchant: 'Pinebrook Market', cents: 2315 },
  { merchant: 'Tidal Books', cents: 1790 },
  { merchant: 'Oddfellow Cinema', cents: 1250 },
  { merchant: 'Ferry Line', cents: 620 },
  { merchant: 'Marlow Bakery', cents: 835 },
  { merchant: 'Copper Kettle', cents: 1460 },
  { merchant: 'Skyward Tickets', cents: 5900 },
];

/** Added to a card that cannot cover a payment. */
export const TOP_UP = 150000;
