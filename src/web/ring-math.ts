/** Distance from the centre at which `count` cards of this width form a ring with small gaps. */
export function ringRadius(cardWidth: number, count: number): number {
  return Math.round((cardWidth / 2) / Math.tan(Math.PI / count) + cardWidth * 0.08);
}

/** Which card faces the viewer after the ring has turned by `angle` degrees. */
export function frontIndex(angle: number, count: number): number {
  const index = Math.round(angle / (360 / count)) % count;
  return (index + count) % count;
}
