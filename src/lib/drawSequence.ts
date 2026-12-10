/** Cosmetic durations only. The winner is chosen with secureIndex before the timeline starts. */
export const PULL_DURATION_MS = 1900;
export const SPIN_DURATION_MS = 15000;
/** Smooth, compositor-driven, visual-only spin-and-zoom entrance after the final cymbal. */
export const WINNER_ENTRANCE_MS = 1000;
/** The original drum-roll recording plays first; original synthesized suspense music follows. */
export const DRUM_TO_SUSPENSE_MS = 7_000;
/** The isolated cymbal strikes during the last half-second of the spin. */
export const CYMBAL_LEAD_MS = 500;
export const CYMBAL_START_MS = SPIN_DURATION_MS - CYMBAL_LEAD_MS;

// No separate dance intro: the 3D Host dances alongside the winner immediately.
export const WINNER_REVEAL_DELAY_MS = 0;

/** GLB renderer compatibility; the winner modal now always uses 'reveal'. */
export type WinnerPresentationPhase = 'dance' | 'reveal';
