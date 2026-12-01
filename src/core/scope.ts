// Everything a view starts is registered here, so leaving the tab stops all of it.
import { gsap } from 'gsap';

export interface Scope {
  add(cleanup: () => void): void;
  on<K extends keyof WindowEventMap>(target: Window, type: K, fn: (e: WindowEventMap[K]) => void, options?: AddEventListenerOptions): void;
  on<K extends keyof DocumentEventMap>(target: Document, type: K, fn: (e: DocumentEventMap[K]) => void, options?: AddEventListenerOptions): void;
  on<K extends keyof HTMLElementEventMap>(target: Element, type: K, fn: (e: HTMLElementEventMap[K]) => void, options?: AddEventListenerOptions): void;
  tick(fn: () => void): void;
  interval(fn: () => void, ms: number): void;
  timeout(fn: () => void, ms: number): void;
  onResize(el: Element, fn: () => void): void;
  onVisible(el: Element, fn: (visible: boolean) => void): void;
  dispose(): void;
}

export function createScope(): Scope {
  const cleanups: (() => void)[] = [];
  const abort = new AbortController();
  const add = (cleanup: () => void) => { cleanups.push(cleanup); };

  return {
    add,
    on(target: EventTarget, type: string, fn: (e: never) => void, options: AddEventListenerOptions = {}) {
      target.addEventListener(type, fn as EventListener, { ...options, signal: abort.signal });
    },
    tick(fn) {
      gsap.ticker.add(fn);
      add(() => gsap.ticker.remove(fn));
    },
    interval(fn, ms) {
      const id = window.setInterval(fn, ms);
      add(() => window.clearInterval(id));
    },
    timeout(fn, ms) {
      const id = window.setTimeout(fn, ms);
      add(() => window.clearTimeout(id));
    },
    onResize(el, fn) {
      const observer = new ResizeObserver(() => fn());
      observer.observe(el);
      add(() => observer.disconnect());
    },
    onVisible(el, fn) {
      const observer = new IntersectionObserver(([entry]) => fn(entry?.isIntersecting ?? false));
      observer.observe(el);
      add(() => observer.disconnect());
    },
    dispose() {
      abort.abort();
      cleanups.splice(0).reverse().forEach((cleanup) => cleanup());
    },
  };
}
