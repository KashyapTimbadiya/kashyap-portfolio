// Sums behind the phone-only layouts. Pure functions (no DOM) so they can be unit tested.

/**
 * Where a sticky card pins. A card taller than the free space pins higher (even above the screen),
 * so it is fully read before the next card covers it.
 */
export const stickTop = (base: number, viewport: number, height: number, reserved: number): number =>
  Math.min(base, viewport - height - reserved);
