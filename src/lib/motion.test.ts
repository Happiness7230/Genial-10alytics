import { describe, expect, it } from 'vitest';
import {
  createOverlayBackdropVariants,
  createOverlayPanelVariants,
  DURATION_MS,
  DURATION_S,
  exitDuration,
  staggerDelay,
} from './motion';

describe('motion tokens and choreography', () => {
  it('defines exact foundation duration tokens', () => {
    expect(DURATION_MS).toEqual({
      instant: 80,
      fast: 120,
      base: 180,
      slow: 280,
      page: 360,
    });
    expect(exitDuration(DURATION_S.base)).toBeCloseTo(0.126, 3);
  });

  it('caps list stagger at 8 items (24ms per step)', () => {
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(3)).toBeCloseTo(0.072, 4);
    expect(staggerDelay(8)).toBeCloseTo(0.192, 4);
    expect(staggerDelay(20)).toBeCloseTo(0.192, 4);
    expect(staggerDelay(4, true)).toBe(0);
  });

  it('collapses overlay panels to opacity-only 80ms fade when reduced motion is enabled', () => {
    const standard = createOverlayPanelVariants(false);
    expect(standard.hidden).toMatchObject({ opacity: 0, y: 8, scale: 0.98 });

    const reduced = createOverlayPanelVariants(true);
    expect(reduced.hidden).toEqual({ opacity: 0 });
    expect(reduced.visible).toMatchObject({
      opacity: 1,
      transition: { duration: 0.08 },
    });

    const backdrop = createOverlayBackdropVariants(true);
    expect(backdrop.visible).toMatchObject({
      opacity: 1,
      transition: { duration: 0.08 },
    });
  });
});
