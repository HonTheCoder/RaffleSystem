import { describe, expect, it } from 'vitest';
import { CYMBAL_START_MS, DRUM_TO_SUSPENSE_MS, PULL_DURATION_MS, SPIN_DURATION_MS, WINNER_ENTRANCE_MS, WINNER_REVEAL_DELAY_MS } from './drawSequence';

describe('15-second draw presentation (cosmetic only)', () => {
  it('does not count the lever pull as part of the full 15-second spin', () => {
    expect(SPIN_DURATION_MS).toBe(15_000);
    expect(PULL_DURATION_MS).toBe(1_900);
    expect(PULL_DURATION_MS + SPIN_DURATION_MS).toBe(16_900);
  });
  it('opens the winner modal immediately, then completes the spin-and-zoom entrance', () => {
    expect(WINNER_REVEAL_DELAY_MS).toBe(0);
    expect(WINNER_ENTRANCE_MS).toBeGreaterThanOrEqual(650);
    expect(WINNER_ENTRANCE_MS).toBeLessThanOrEqual(1000);
    expect(CYMBAL_START_MS + 500).toBe(SPIN_DURATION_MS);
  });
  it('plays drum first, then suspense, then final cymbal within 15 seconds', () => {
    expect(DRUM_TO_SUSPENSE_MS).toBe(7_000);
    expect(CYMBAL_START_MS).toBe(14_500);
    expect(DRUM_TO_SUSPENSE_MS).toBeLessThan(CYMBAL_START_MS);
    expect(CYMBAL_START_MS).toBeGreaterThan(SPIN_DURATION_MS * 0.95);
    expect(CYMBAL_START_MS).toBeLessThan(SPIN_DURATION_MS);
  });
});
