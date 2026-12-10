import { describe, expect, it } from 'vitest';
import { HOST_SHOWTIME_SECONDS, sampleHostShowtime } from './hostDance';

describe('The Host — original Showman Groove choreography', () => {
  it('starts at rest and ends in a presenter pose', () => {
    const start = sampleHostShowtime(0);
    const final = sampleHostShowtime(HOST_SHOWTIME_SECONDS);
    expect(start.step).toBe(0);
    expect(start.lift).toBe(0);
    expect(final.step).toBe(0);
    expect(final.lift).toBe(0);
    expect(final.rightArm).toBeGreaterThan(0.25);
    expect(final.leftArm).toBeLessThan(0);
  });
  it('moves both directions and finishes cleanly without repeating', () => {
    expect(sampleHostShowtime(0.52).step).toBeGreaterThan(0.1);
    expect(sampleHostShowtime(1.31).step).toBeLessThan(-0.1);
    expect(sampleHostShowtime(999)).toEqual(sampleHostShowtime(HOST_SHOWTIME_SECONDS));
  });
  it('respects joint and camera safety bounds at every frame', () => {
    for (let i = 0; i <= 270; i++) {
      const p = sampleHostShowtime(i / 100);
      expect(Math.abs(p.step)).toBeLessThanOrEqual(0.17);
      expect(p.lift).toBeGreaterThanOrEqual(-0.05);
      expect(p.lift).toBeLessThanOrEqual(0.11);
      expect(Math.abs(p.lean)).toBeLessThan(0.09);
      expect(Math.abs(p.turn)).toBeLessThan(0.12);
      for (const k of ['leftArm','rightArm','leftElbow','rightElbow','leftHip','rightHip','leftKnee','rightKnee','head'] as const) {
        expect(Number.isFinite(p[k])).toBe(true);
        expect(Math.abs(p[k])).toBeLessThanOrEqual(0.52);
      }
    }
  });
  it('avoids abrupt jumps between 60fps samples', () => {
    for (let ms = 16; ms <= 2700; ms += 16) {
      const prev = sampleHostShowtime((ms - 16) / 1000);
      const cur = sampleHostShowtime(ms / 1000);
      for (const key of Object.keys(prev) as (keyof typeof prev)[]) {
        expect(Math.abs(cur[key] - prev[key])).toBeLessThan(0.045);
      }
    }
  });
  it('handles negative and invalid times', () => {
    expect(sampleHostShowtime(-1)).toEqual(sampleHostShowtime(0));
    expect(sampleHostShowtime(NaN)).toEqual(sampleHostShowtime(0));
  });
});
