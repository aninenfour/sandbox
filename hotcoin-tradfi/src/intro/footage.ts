// Real footage slots for the intro. Files live in public/intro/footage/ (gitignored, supplied by the Hotcoin team).
// Each slot falls back to a still from the deck when its clip is missing.
export type Clip = {file: string; from: number};
export const FOOTAGE: {clips: Record<string, Clip>; joe: (Clip & {dur: number; fit?: 'cover' | 'contain'}) | null; aura: (Clip & {dur: number}) | null} = {
  clips: {},
  joe: null,
  aura: null,
};
