// A stand-in views can talk to immediately, even while the 3D scene is still loading.
import type { Anchor, Particles } from './particles';

export function createStage() {
  let real: Particles | null = null;
  let anchors: [Anchor, Anchor] | null = null;
  let opacity = 1;

  const stage: Particles = {
    setAnchor(wide, narrow) { anchors = [wide, narrow]; real?.setAnchor(wide, narrow); },
    setOpacity(value) { opacity = value; real?.setOpacity(value); },
    setSpeed(value) { real?.setSpeed(value); },
    pulse(strength) { real?.pulse(strength); },
    burst() { real?.burst(); },
    intro() { real?.intro(); },
  };

  return {
    stage,
    attach(particles: Particles) {
      real = particles;
      if (anchors) particles.setAnchor(...anchors);
      particles.setOpacity(opacity);
    },
  };
}
