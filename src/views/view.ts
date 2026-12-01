import type { Scope } from '../core/scope';
import type { Particles } from '../hero/particles';

export interface View {
  /** Return the markup. Must not attach listeners. */
  render(): string;
  /** Attach behaviour. Register everything on the scope so it is removed on leave. */
  mount(root: HTMLElement, scope: Scope, stage: Particles): void;
}
