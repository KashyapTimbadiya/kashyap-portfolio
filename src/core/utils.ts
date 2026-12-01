// Pure helpers (no DOM) so they can be unit tested with node:test.

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export function timecode(seconds: number, fps = 24): string {
  const total = Math.max(0, Math.floor(seconds * fps));
  const pad = (n: number) => String(n).padStart(2, '0');
  const f = total % fps;
  const s = Math.floor(total / fps);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value: unknown): string => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);
