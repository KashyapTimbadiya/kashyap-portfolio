// Turns the web tab's symbol into a point cloud with a colour per point.

export interface Cloud {
  positions: Float32Array;
  /** RGBA per point. */
  colors: Float32Array;
}

const SIZE = 420;

function paintSymbol(c: CanvasRenderingContext2D) {
  c.font = '800 190px "JetBrains Mono", monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('</>', SIZE / 2, SIZE / 2);
}

function context2d(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('2D canvas unavailable');
  return c;
}

const hexToRgb = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function glyphCloud(count: number, color: string): Cloud {
  const c = context2d(SIZE, SIZE);
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  paintSymbol(c);
  const { data } = c.getImageData(0, 0, SIZE, SIZE);
  const lit: number[] = [];
  for (let i = 0; i < SIZE * SIZE; i += 3) if ((data[i * 4 + 3] ?? 0) > 128) lit.push(i);

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 4);
  const rgb = hexToRgb(color);
  for (let i = 0; i < count; i += 1) {
    const pixel = lit[Math.floor(Math.random() * lit.length)] ?? 0;
    const x = (pixel % SIZE) + Math.random() * 2 - 1;
    const y = Math.floor(pixel / SIZE) + Math.random() * 2 - 1;
    positions.set([(x - SIZE / 2) / 100, -(y - SIZE / 2) / 100, (Math.random() - 0.5) * 0.5], i * 3);
    const spark = Math.random() > 0.9;
    colors.set([spark ? 1 : rgb[0], spark ? 1 : rgb[1], spark ? 1 : rgb[2], 0.9], i * 4);
  }
  return { positions, colors };
}
