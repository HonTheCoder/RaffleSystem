/**
 * The Host's ORIGINAL, hand-authored showtime choreography.
 * These poses are presentation-only and never affect random winner selection.
 * Joint rotations are small, local Z-axis offsets from the character's rest pose.
 */
export const HOST_SHOWTIME_SECONDS = 2.7;

export type HostDancePose = {
  step: number;
  lift: number;
  lean: number;
  turn: number;
  head: number;
  leftArm: number;
  leftElbow: number;
  rightArm: number;
  rightElbow: number;
  leftHip: number;
  rightHip: number;
  leftKnee: number;
  rightKnee: number;
};

type Frame = { at: number; pose: HostDancePose };
const pose = (overrides: Partial<HostDancePose> = {}): HostDancePose => ({
  step: 0, lift: 0, lean: 0, turn: 0, head: 0,
  leftArm: 0, leftElbow: 0, rightArm: 0, rightElbow: 0,
  leftHip: 0, rightHip: 0, leftKnee: 0, rightKnee: 0,
  ...overrides,
});

/** Two gentle side-steps, a shoulder pop, and an open-arm winner flourish. */
const FRAMES: readonly Frame[] = [
  { at: 0.00, pose: pose() },
  { at: 0.22, pose: pose({ lift: -0.035, leftKnee: 0.10, rightKnee: -0.08, leftArm: -0.09, rightArm: 0.09 }) },
  { at: 0.52, pose: pose({ step: 0.125, lift: 0.028, lean: 0.055, turn: 0.085, head: -0.045, leftArm: -0.26, leftElbow: -0.12, rightArm: 0.18, rightElbow: 0.14, leftHip: -0.11, rightHip: 0.08, leftKnee: 0.10 }) },
  { at: 0.79, pose: pose({ step: 0.155, lift: 0.012, lean: 0.025, head: 0.025, leftArm: -0.13, rightArm: 0.24, rightElbow: 0.17, leftHip: -0.04, rightKnee: -0.08 }) },
  { at: 1.03, pose: pose({ lift: -0.032, leftKnee: 0.10, rightKnee: -0.10, leftArm: -0.05, rightArm: 0.06 }) },
  { at: 1.31, pose: pose({ step: -0.135, lift: 0.029, lean: -0.06, turn: -0.07, head: 0.045, leftArm: -0.15, leftElbow: -0.10, rightArm: 0.29, rightElbow: 0.18, leftHip: 0.09, rightHip: -0.12, rightKnee: -0.10 }) },
  { at: 1.57, pose: pose({ step: -0.095, lift: 0.015, lean: -0.02, head: -0.015, leftArm: -0.22, rightArm: 0.20, leftKnee: 0.08 }) },
  { at: 1.84, pose: pose({ lift: -0.038, leftKnee: 0.13, rightKnee: -0.13, leftArm: -0.31, rightArm: 0.31, leftElbow: -0.12, rightElbow: 0.12 }) },
  { at: 2.12, pose: pose({ lift: 0.09, lean: 0.015, head: -0.035, leftArm: -0.47, leftElbow: -0.19, rightArm: 0.47, rightElbow: 0.19, leftHip: -0.03, rightHip: 0.03 }) },
  { at: 2.40, pose: pose({ lift: 0.045, lean: -0.012, turn: -0.05, head: 0.025, leftArm: -0.34, leftElbow: -0.13, rightArm: 0.43, rightElbow: 0.13 }) },
  { at: HOST_SHOWTIME_SECONDS, pose: pose({ turn: -0.04, leftArm: -0.21, leftElbow: -0.07, rightArm: 0.34, rightElbow: 0.11 }) },
];

const keys = Object.keys(FRAMES[0].pose) as (keyof HostDancePose)[];
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Seekable choreography: no accumulation, random frame rate independent, no looping after reveal. */
export function sampleHostShowtime(seconds: number): HostDancePose {
  const time = Number.isFinite(seconds) ? Math.max(0, Math.min(HOST_SHOWTIME_SECONDS, seconds)) : 0;
  const next = FRAMES.findIndex(f => f.at >= time);
  if (next <= 0) return { ...FRAMES[0].pose };
  const end = FRAMES[next];
  const start = FRAMES[next - 1];
  const fraction = smooth(Math.max(0, Math.min(1, (time - start.at) / (end.at - start.at))));
  const result = {} as HostDancePose;
  for (const key of keys) result[key] = start.pose[key] + (end.pose[key] - start.pose[key]) * fraction;
  return result;
}
