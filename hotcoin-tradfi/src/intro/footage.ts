// Real footage for the intro. Files live in public/intro/footage/ (gitignored, supplied by the Hotcoin team, see FOOTAGE_CREDITS.md).
// Any slot left null falls back to deck stills, so the comp still renders without the files.
//  - t49film.mp4  = Hotcoin @hotcoinex reel, "Hotcoin turns 9" film at TOKEN2049 Singapore (Oct 7 to 8, 2026), 1280x720
//  - t49recap.mp4 = Hotcoin @hotcoinex reel, TOKEN2049 booth recap, 1280x720
//  - joe.mp4      = Why Scripted interview with Joe (Hotcoin, SE Asia) at Hong Kong Web3 Festival 2026, 720x1280, with sound
//  - r10.mp4      = Hotcoin Brazil welcome reel, Ronaldinho speaking (PT), 720x1280, with sound
export type Clip = {file: string; from: number; max?: number; rate?: number};
// an insert plays the clip's own sound; `gain` brings it to about -18 LUFS (voiceover level)
export type Insert = Clip & {dur: number; gain: number; vertical?: boolean; cut?: [number, number][]};

export const FOOTAGE: {clips: Record<string, Clip>; joe: Insert | null; r10: Insert | null; film: Insert | null} = {
  clips: {
    // clean stretches only (the reels carry burned-in titles elsewhere); max = usable source seconds
    'crowd-1': {file: 't49recap.mp4', from: 11.25, max: 1.8, rate: 0.5},
  },
  // source 6.8 to 27.85: "Recently, we have introduced Hotcoin Live ... one of our major selling points." (-14.5 LUFS)
  // cut = source windows where the creator's edit cuts to film clips we can't use: we show our own b-roll there instead
  joe: {file: 'joe.mp4', from: 6.8, dur: 21.05, gain: 0.67, vertical: true, cut: [[10.6, 13.75], [16.75, 21.0]]},
  // source 4.6 to 11.4: "Aqui é o Ronaldinho. Jogue do seu jeito, faça a magia acontecer. A gente se vê na Hotcoin." (-13.7 LUFS)
  r10: {file: 'r10.mp4', from: 4.6, dur: 6.8, gain: 0.61, vertical: true},
  // source 4.0 to 25.6: "Hotcoin turns 9" to the team line-up, its own music (-13.5 LUFS)
  film: {file: 't49film.mp4', from: 4.0, dur: 21.6, gain: 0.6},
};
