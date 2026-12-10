/** Visual-only animation selection; never participates in raffle randomness. */
export const HOST_DANCE_CLIPS = [
  'Action_-_dance',
  'Does_a_breakdance_move',
  'Dances_like_nobody_is_watching_loop',
] as const;

export type HostDanceClip = typeof HOST_DANCE_CLIPS[number];

/** Uniformly choose one of the available clips, avoiding an immediate repeat. */
export function chooseDanceFrom(previous: HostDanceClip | null, unitRandom: number): HostDanceClip {
  const choices = HOST_DANCE_CLIPS.filter(clip => clip !== previous);
  const safeRandom = Number.isFinite(unitRandom) ? Math.max(0, Math.min(0.999999999, unitRandom)) : 0;
  return choices[Math.floor(safeRandom * choices.length)];
}

let previous: HostDanceClip | null = null;
export function selectWinnerDance(): HostDanceClip {
  const selected = chooseDanceFrom(previous, Math.random());
  previous = selected;
  return selected;
}
