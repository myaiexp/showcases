// An invented shop: three products, three ways to ship, a sample card
import type { Line } from './logic.ts';

export type ProductId = 'mug' | 'throw' | 'lamp';
export type DeliveryId = 'standard' | 'express' | 'pickup';

export interface Product {
  id: ProductId;
  name: string;
  note: string;
  /** In cents. */
  price: number;
  /** The thumbnail's backdrop. */
  tone: string;
}

export const PRODUCTS: Record<ProductId, Product> = {
  mug: { id: 'mug', name: 'Ember mug', note: 'Stoneware, clay glaze', price: 2400, tone: '#f1d9c8' },
  throw: { id: 'throw', name: 'Moss throw', note: 'Washed linen, sage', price: 6800, tone: '#d6e4d8' },
  lamp: { id: 'lamp', name: 'Lumen lamp', note: 'Brass, warm glow', price: 5200, tone: '#f5e5b9' },
};

export const PRODUCT_IDS: readonly ProductId[] = ['mug', 'throw', 'lamp'];

export interface DeliveryOption {
  id: DeliveryId;
  name: string;
  blurb: string;
  /** In cents; standard is free over FREE_OVER. */
  price: number;
  minDays: number;
  maxDays: number;
}

export const DELIVERY: readonly DeliveryOption[] = [
  { id: 'standard', name: 'Standard', blurb: 'Free over $100, by courier', price: 490, minDays: 4, maxDays: 6 },
  { id: 'express', name: 'Express', blurb: 'Tracked, signed for', price: 1290, minDays: 1, maxDays: 2 },
  { id: 'pickup', name: 'Studio pickup', blurb: 'Ready the next morning', price: 0, minDays: 1, maxDays: 1 },
];

/** Standard shipping is free at or above this subtotal (cents). */
export const FREE_OVER = 10000;
export const MAX_QTY = 9;

export const START_LINES: readonly Line[] = [
  { id: 'mug', qty: 2 },
  { id: 'throw', qty: 1 },
  { id: 'lamp', qty: 1 },
];

/** A made-up cardholder with a number that passes the Luhn check, for the "Use sample card" button. */
export const SAMPLE_CARD = { name: 'Ada Merelli', number: '4111111111111111', expiry: '12/39', cvc: '123' };

export const CONFETTI_TONES = ['#2f6b4f', '#e8a33d', '#c8472f', '#4f8fa8', '#f1d9c8', '#8a6bb0'];
