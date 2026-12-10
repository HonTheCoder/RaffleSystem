import { describe, expect, it } from 'vitest';
import { celebrationPose, leverPullAmount, limitedJointAngle, signedAngle, solveReach } from './hostMotion';

describe('Host and lever presentation motion', () => {
  it('pulls then releases the lever before the reel spins', () => {
    expect(leverPullAmount(0)).toBe(0);
    expect(leverPullAmount(0.47)).toBeCloseTo(1, 6);
    expect(leverPullAmount(0.6)).toBeCloseTo(1, 6);
    expect(leverPullAmount(1)).toBe(0);
  });
  it('preserves wrist-target geometry without a 360-degree shoulder spin', () => {
    const upper = { x: -0.15, y: -0.26 };
    const lower = { x: -0.12, y: -0.22 };
    const reach = solveReach(upper, lower, { x: -0.46, y: 0.194 });
    expect(Math.abs(reach.shoulderAngle)).toBeLessThan(Math.PI);
    expect(Math.abs(reach.elbowAngle)).toBeLessThan(Math.PI);
    const c1 = reach.shoulderAngle;
    const c2 = reach.shoulderAngle + reach.elbowAngle;
    const endX = upper.x * Math.cos(c1) - upper.y * Math.sin(c1) + lower.x * Math.cos(c2) - lower.y * Math.sin(c2);
    const endY = upper.x * Math.sin(c1) + upper.y * Math.cos(c1) + lower.x * Math.sin(c2) + lower.y * Math.cos(c2);
    expect(endX).toBeCloseTo(reach.actual.x, 5);
    expect(endY).toBeCloseTo(reach.actual.y, 5);
  });
  it('retains one elbow-bend side across the lever movement', () => {
    const upper = { x: -0.15, y: -0.26 };
    const lower = { x: -0.12, y: -0.22 };
    const reaches = [
      { x: -0.46, y: 0.194 }, { x: -0.37, y: 0.15 },
      { x: -0.29, y: 0.09 }, { x: -0.22, y: 0.025 },
    ].map(goal => solveReach(upper, lower, goal));
    for (const joint of reaches) {
      expect(Number.isFinite(joint.shoulderAngle)).toBe(true);
      expect(Number.isFinite(joint.elbowAngle)).toBe(true);
      expect(Math.abs(joint.shoulderAngle)).toBeLessThanOrEqual(Math.PI);
      expect(Math.abs(joint.elbowAngle)).toBeLessThanOrEqual(Math.PI);
    }
    for (let i = 1; i < reaches.length; i++) {
      expect(Math.abs(signedAngle(reaches[i].shoulderAngle - reaches[i - 1].shoulderAngle))).toBeLessThan(0.6);
    }
  });
  it('clamps out-of-reach targets instead of stretching the skeleton', () => {
    const reach = solveReach({ x: -0.15, y: -0.26 }, { x: -0.12, y: -0.22 }, { x: -9, y: 3 });
    expect(Math.hypot(reach.actual.x, reach.actual.y)).toBeLessThan(0.55);
  });
  it('limits rotations for imperfect GLB skin weights', () => {
    expect(signedAngle(5.23)).toBeCloseTo(-1.0531853071795865, 5);
    expect(limitedJointAngle(5.23, -1.18, 0.14)).toBeGreaterThan(-1.18);
    expect(limitedJointAngle(5.23, -1.18, 0.14)).toBeLessThan(0.14);
    expect(limitedJointAngle(12, -0.6, 0.6)).toBeGreaterThanOrEqual(-0.6);
  });
  it('crouches, jumps, lands and returns to idle without repeating', () => {
    const start = celebrationPose(0);
    const crouch = celebrationPose(0.16);
    const flight = celebrationPose(0.5);
    const landed = celebrationPose(0.85);
    const rested = celebrationPose(1.6);
    expect(start.vertical).toBe(0);
    expect(crouch.vertical).toBeLessThan(0);
    expect(flight.vertical).toBeGreaterThan(0.2);
    expect(landed.vertical).toBeLessThan(0.05);
    expect(rested.vertical).toBe(0);
    expect(rested.armRaise).toBe(0);
    expect(rested.kneeBend).toBe(0);
  });
});
