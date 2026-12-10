import { describe, expect, it } from 'vitest';
import { HOST_DANCE_CLIPS, chooseDanceFrom } from './winnerDance';

describe('winner presentation dance choices', () => {
  it('contains exactly three distinct user-exported clips', () => {
    expect(HOST_DANCE_CLIPS).toHaveLength(3);
    expect(new Set(HOST_DANCE_CLIPS).size).toBe(3);
  });
  it('covers every animation with uniform random buckets on the first draw', () => {
    expect([0, 0.4, 0.8].map(n => chooseDanceFrom(null, n))).toEqual([...HOST_DANCE_CLIPS]);
  });
  it('never repeats the previous clip immediately', () => {
    for (const previous of HOST_DANCE_CLIPS) {
      for (const value of [0, 0.25, 0.5, 0.75, 0.99999]) {
        expect(chooseDanceFrom(previous, value)).not.toBe(previous);
      }
    }
  });
  it('always returns an available clip', () => {
    for (const previous of [null, ...HOST_DANCE_CLIPS]) {
      for (const value of [-1, 0, 0.5, 1, Infinity, Number.NaN]) {
        expect(HOST_DANCE_CLIPS).toContain(chooseDanceFrom(previous, value));
      }
    }
  });
});
