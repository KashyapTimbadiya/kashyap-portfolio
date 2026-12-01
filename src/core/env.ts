const mq = (q: string) => window.matchMedia(q).matches;
export const env = Object.freeze({
  /** Always full motion, by the owner's choice. The system's reduced-motion setting is not followed. */
  reduced: false as boolean,
  fine: mq('(hover: hover) and (pointer: fine)'),
  small: mq('(max-width: 767px)'),
});

/** Query an element the page cannot work without. Fails loudly if the markup changes. */
export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

export function $$<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/** `event.target.closest()` with the null and non-element cases handled. */
export function closestFrom(target: EventTarget | null, selector: string): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>(selector) : null;
}
