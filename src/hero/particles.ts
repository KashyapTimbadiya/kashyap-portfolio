// One WebGL canvas for the whole site. Views only tell it where to sit.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  ShaderMaterial, Points, Vector2, NormalBlending,
} from 'three';
import { gsap } from 'gsap';
import { env } from '../core/env';
import { tabs } from '../data/profile';
import { glyphCloud } from './shapes';
import { vertexShader, fragmentShader } from './shaders';

export interface Anchor {
  /** Position as a fraction of the half-width and half-height of the screen. */
  x: number;
  y: number;
  scale: number;
}

export interface Particles {
  setAnchor(wide: Anchor, narrow: Anchor): void;
  setOpacity(value: number): void;
  setSpeed(value: number): void;
  pulse(strength: number): void;
  burst(): void;
  intro(): void;
}

export function createParticles(canvas: HTMLCanvasElement): Particles {
  const count = env.small ? 28000 : 70000;
  const ratio = Math.min(window.devicePixelRatio, env.small ? 1.5 : 2);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(ratio);
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 8.4;

  const cloud = glyphCloud(count, tabs.web.color);

  const rand = Float32Array.from({ length: count }, () => Math.random());
  const fromPosition = Float32Array.from({ length: count * 3 }, () => (Math.random() - 0.5) * 18);
  const fromColor = cloud.colors.slice();
  const attributes = {
    position: new BufferAttribute(fromPosition, 3),
    aTarget: new BufferAttribute(cloud.positions.slice(), 3),
    aFromColor: new BufferAttribute(fromColor, 4),
    aToColor: new BufferAttribute(cloud.colors.slice(), 4),
    aRand: new BufferAttribute(rand, 1),
  };
  const geometry = new BufferGeometry();
  Object.entries(attributes).forEach(([name, attribute]) => geometry.setAttribute(name, attribute));

  const uniforms = {
    uMix: { value: env.reduced ? 1 : 0 }, uTime: { value: 0 }, uBurst: { value: 0 },
    uBeat: { value: 0 }, uSpeed: { value: 0 }, uOpacity: { value: 0 },
    uSize: { value: env.small ? 27 : 29 }, uRatio: { value: ratio },
    uMouse: { value: new Vector2(99, 99) },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: NormalBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const wanted = { opacity: 1, speed: 0 };
  const tilt = { x: 0, y: 0 };
  let anchors: { wide: Anchor; narrow: Anchor } = { wide: { x: 0.45, y: 0, scale: 1 }, narrow: { x: 0, y: 0.45, scale: 0.6 } };
  let frame = 0;

  const halfHeight = () => Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;

  function place(ease: number) {
    const wide = camera.aspect > 1.05;
    const anchor = wide ? anchors.wide : anchors.narrow;
    const halfWidth = halfHeight() * camera.aspect;
    const scale = anchor.scale * (wide ? Math.min(1, camera.aspect / 1.55) : Math.min(1, halfWidth / 2));
    points.position.x += (anchor.x * halfWidth - points.position.x) * ease;
    points.position.y += (anchor.y * halfHeight() - points.position.y) * ease;
    points.scale.setScalar(points.scale.x + (scale - points.scale.x) * ease);
  }

  function render(time: number) {
    uniforms.uTime.value = time / 1000;
    uniforms.uBeat.value *= 0.9;
    uniforms.uSpeed.value += (wanted.speed - uniforms.uSpeed.value) * 0.08;
    // Hiding is quicker than showing, so a symbol never lingers over the photo.
    const fade = wanted.opacity === 0 ? 0.3 : 0.12;
    uniforms.uOpacity.value += (wanted.opacity - uniforms.uOpacity.value) * (env.reduced ? 1 : fade);
    const sway = 0.42;
    points.rotation.y += (tilt.x * sway - points.rotation.y) * 0.05;
    points.rotation.x += (tilt.y * sway * 0.5 - points.rotation.x) * 0.05;
    place(env.reduced ? 1 : 0.07);
    canvas.style.visibility = uniforms.uOpacity.value < 0.02 ? 'hidden' : 'visible';
    if (uniforms.uOpacity.value >= 0.02) renderer.render(scene, camera);
  }

  function loop(time: number) {
    render(time);
    frame = requestAnimationFrame(loop);
  }

  /** Calm mode draws single frames on demand instead of animating. */
  const redraw = () => { if (env.reduced) render(0); };

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    redraw();
  }
  window.addEventListener('resize', resize);
  document.documentElement.addEventListener('pointerleave', () => uniforms.uMouse.value.set(99, 99));
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    if (!env.reduced && !document.hidden) frame = requestAnimationFrame(loop);
  });
  window.addEventListener('pointermove', (e) => {
    // A finger leaves no cursor behind, so touches must not punch a hole in the cloud.
    if (!env.fine || e.pointerType !== 'mouse') return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    tilt.x = nx;
    tilt.y = -ny;
    uniforms.uMouse.value.set(
      (nx * halfHeight() * camera.aspect - points.position.x) / points.scale.x,
      (ny * halfHeight() - points.position.y) / points.scale.x,
    );
  }, { passive: true });

  resize();
  place(1);
  if (env.reduced) render(0);
  else frame = requestAnimationFrame(loop);

  return {
    setAnchor(wide, narrow) {
      anchors = { wide, narrow };
      redraw();
    },
    setOpacity(value) {
      wanted.opacity = value;
      redraw();
    },
    setSpeed(value) {
      wanted.speed = Math.max(-1, Math.min(1, value / 45));
    },
    pulse(strength) {
      uniforms.uBeat.value = Math.max(uniforms.uBeat.value, strength);
    },
    burst() {
      if (!env.reduced) gsap.fromTo(uniforms.uBurst, { value: 1.4 }, { value: 0, duration: 1.5, ease: 'power3.out' });
    },
    intro() {
      if (!env.reduced) gsap.fromTo(uniforms.uMix, { value: 0 }, { value: 1, duration: 2.8, ease: 'power2.inOut' });
    },
  };
}
