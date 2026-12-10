/** Presentation-only motion math. Never used to choose or modify a raffle winner. */
export type Point = { x: number; y: number };
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function easeBetween(a: number, b: number, t: number): number {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}

/** Keep joint movement on the shortest arc, instead of rotating almost 360 degrees. */
export function signedAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** Protect an imperfect automatic skin rig from anatomically extreme angles. */
export function limitedJointAngle(angle: number, min: number, max: number): number {
  return clamp(signedAngle(angle), min, max);
}

export function leverPullAmount(progress: number): number {
  return easeBetween(0.20, 0.47, progress) * (1 - easeBetween(0.68, 0.90, progress));
}

/**
 * Fixed-side 2D arm solution: the elbow never swaps sides as the lever moves.
 * Returns signed local joint angles (no long-way-round rotations).
 */
export function solveReach(upper: Point, lower: Point, goal: Point): { shoulderAngle: number; elbowAngle: number; actual: Point } {
  const l1 = Math.hypot(upper.x, upper.y);
  const l2 = Math.hypot(lower.x, lower.y);
  if (l1 < 0.001 || l2 < 0.001) return { shoulderAngle: 0, elbowAngle: 0, actual: { x: 0, y: 0 } };
  const requested = Math.max(0.001, Math.hypot(goal.x, goal.y));
  const distance = clamp(requested, Math.abs(l1 - l2) + 0.001, (l1 + l2) * 0.965);
  const dir = { x: goal.x / requested, y: goal.y / requested };
  const along = (distance * distance + l1 * l1 - l2 * l2) / (2 * distance);
  const outward = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  // Use the same bend side throughout the movement to prevent elbow snapping.
  const elbow = { x: dir.x * along - dir.y * outward, y: dir.y * along + dir.x * outward };
  const actual = { x: dir.x * distance, y: dir.y * distance };
  const shoulderAngle = signedAngle(Math.atan2(elbow.y, elbow.x) - Math.atan2(upper.y, upper.x));
  const elbowAngle = signedAngle(Math.atan2(actual.y - elbow.y, actual.x - elbow.x) - Math.atan2(lower.y, lower.x) - shoulderAngle);
  return { shoulderAngle, elbowAngle, actual };
}

export type CelebrationPose = {
  vertical: number;
  tilt: number;
  armRaise: number;
  elbowBend: number;
  kneeBend: number;
};

/**
 * One short celebration: anticipate -> jump -> absorb landing -> settle.
 * Unlike the old imported animation, this never combines two independent jumps,
 * and it returns to a neutral pose even while the raffle keeps showing the winner.
 */
export function celebrationPose(seconds: number): CelebrationPose {
  const t = Math.max(0, seconds);
  const crouch = easeBetween(0.02, 0.16, t) * (1 - easeBetween(0.17, 0.27, t));
  const air = t > 0.23 && t < 0.78 ? Math.sin(Math.PI * ((t - 0.23) / 0.55)) : 0;
  const landing = easeBetween(0.78, 0.84, t) * (1 - easeBetween(0.87, 1.10, t));
  const arms = easeBetween(0.15, 0.36, t) * (1 - easeBetween(0.83, 1.32, t));
  const smallBounce = t > 0.81 && t < 1.1 ? 0.012 * Math.sin(Math.PI * ((t - 0.81) / 0.29)) : 0;
  return {
    vertical: -0.072 * crouch + 0.29 * air - 0.034 * landing + smallBounce,
    tilt: 0.026 * arms - 0.018 * crouch,
    armRaise: 0.76 * arms,
    elbowBend: 0.13 * arms,
    kneeBend: 0.14 * crouch + 0.12 * landing,
  };
}
