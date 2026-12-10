/**
 * The Host's 3D expressions are cosmetic. They never affect the raffle draw.
 * Only happy/heart-eyes states exist; there is no sad or impatient outcome.
 */
export type HostMoodPhase = 'idle' | 'pull' | 'spin' | 'celebrate' | 'victory';
export type HostMood = 'none' | 'happy' | 'hearts';

export function getHostMood(
  phase: HostMoodPhase,
  elapsedSeconds: number,
  heartHoldUntilSeconds: number,
  enabled: boolean,
  reducedMotion: boolean,
): HostMood {
  if (!enabled) return 'none';
  if (phase === 'pull' || phase === 'spin') return 'none';
  // Keep a static heart-eyed face for reduced-motion users during/after a win.
  if (phase === 'celebrate' || phase === 'victory' || elapsedSeconds < heartHoldUntilSeconds) return 'hearts';
  if (reducedMotion || phase !== 'idle') return 'none';
  const cycle = ((elapsedSeconds % 16) + 16) % 16;
  return cycle >= 4.0 && cycle < 6.8 ? 'happy' : 'none';
}
