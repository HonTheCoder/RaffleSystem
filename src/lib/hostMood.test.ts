import { describe, expect, it } from 'vitest';
import { getHostMood } from './hostMood';

describe('Host 3D expressions', () => {
  it('never shows unhappy expressions, even after the raffle returns to idle', () => {
    for (let time = 0; time < 180; time += 0.2) {
      expect(['none','happy','hearts']).toContain(getHostMood('idle', time, 0, true, false));
    }
  });
  it('shows heart-eyes immediately on winner reveal and while settling back into idle', () => {
    expect(getHostMood('celebrate', 20, 0, true, false)).toBe('hearts');
    expect(getHostMood('victory', 20, 0, true, false)).toBe('hearts');
    expect(getHostMood('idle', 21, 28, true, false)).toBe('hearts');
    expect(getHostMood('idle', 27.99, 28, true, false)).toBe('hearts');
    expect(getHostMood('idle', 28.01, 28, true, false)).not.toBe('hearts');
  });
  it('hides expressions during the pull and rolling phases, including an interrupted celebration', () => {
    expect(getHostMood('pull', 24, 28, true, false)).toBe('none');
    expect(getHostMood('spin', 24, 28, true, false)).toBe('none');
  });
  it('respects the user toggle and reduced motion', () => {
    expect(getHostMood('celebrate', 20, 0, false, false)).toBe('none');
    expect(getHostMood('idle', 5, 0, true, true)).toBe('none');
    expect(getHostMood('celebrate', 20, 0, true, true)).toBe('hearts');
  });
});
