// A small gravity toy: skill tags drop in, pile up, and can be grabbed and thrown.
import { gsap } from 'gsap';
import { env, $, $$ } from '../core/env';
import type { Scope } from '../core/scope';
import { clamp, esc } from '../core/utils';
import { skills } from '../data/career';
import { playStep } from '../audio/sound';
import { renderBurst, mountBurst } from './skill-burst';

interface Body { el: HTMLElement; x: number; y: number; vx: number; vy: number; w: number; h: number }

export function renderTags(): string {
  const tags = skills.flatMap((group, g) => group.items.map((item) => `<li style="--g:${g}">${esc(item)}</li>`));
  return `
    <section class="toys" data-chapter="Toolbox">
      <div class="wrap">
        <h2 class="title">Grab my stack</h2>
        <p class="toys__help"><span class="wide-only">Drag a skill and throw it.</span><span class="phone-only">Tap a skill to make it jump.</span></p>
        <div class="pit" data-cursor="THROW">
          <ul>${tags.join('')}</ul>
        </div>
        <button type="button" class="btn btn--small" data-shake>Shake it</button>
        ${renderBurst()}
      </div>
    </section>`;
}

const GRAVITY = 0.55;
const BOUNCE = 0.42;

/** Push two overlapping boxes apart along the shallower axis and trade some speed. */
function collide(a: Body, b: Body, held: Body | null) {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  const overlapX = (a.w + b.w) / 2 - Math.abs(dx);
  const overlapY = (a.h + b.h) / 2 - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return;
  const horizontal = overlapX < overlapY;
  const push = (horizontal ? overlapX : overlapY) / 2;
  const sign = (horizontal ? dx : dy) < 0 ? -1 : 1;
  const [axis, speed] = horizontal ? (['x', 'vx'] as const) : (['y', 'vy'] as const);
  if (a !== held) a[axis] -= push * sign;
  if (b !== held) b[axis] += push * sign;
  const average = (a[speed] + b[speed]) / 2;
  a[speed] = average - (a[speed] - average) * BOUNCE;
  b[speed] = average - (b[speed] - average) * BOUNCE;
}

export function mountTags(root: HTMLElement, scope: Scope) {
  mountBurst(root, scope);
  if (env.reduced) return;
  const pit = $('.pit', root);
  const elements = $$('li', pit);
  let bodies: Body[] = [];
  let held: Body | null = null;
  let holder: number | null = null;
  let grab = { x: 0, y: 0 };
  let visible = false;
  let lastClack = 0;

  function drop() {
    pit.classList.add('is-live');
    const width = pit.clientWidth;
    bodies = elements.map((el, i) => ({
      el, w: el.offsetWidth, h: el.offsetHeight,
      x: Math.random() * Math.max(1, width - el.offsetWidth),
      y: -40 - i * 13, vx: (Math.random() - 0.5) * 4, vy: 0,
    }));
  }

  function frame() {
    if (!visible || !bodies.length) return;
    // Up to four catch-up steps when frames are slow.
    const steps = Math.min(4, Math.max(1, Math.round(gsap.ticker.deltaRatio(60))));
    for (let i = 0; i < steps; i += 1) simulate();
    for (const body of bodies) {
      body.el.style.transform = `translate3d(${body.x}px,${body.y}px,0) rotate(${clamp(body.vx * 1.4, -14, 14)}deg)`;
    }
  }

  function simulate() {
    const width = pit.clientWidth;
    const floor = pit.clientHeight;
    for (const body of bodies) {
      if (body === held) continue;
      body.vy += GRAVITY;
      body.vx *= 0.985;
      body.x += clamp(body.vx, -28, 28);
      body.y += clamp(body.vy, -28, 28);
      if (body.x < 0 || body.x > width - body.w) {
        body.x = clamp(body.x, 0, Math.max(0, width - body.w));
        body.vx *= -BOUNCE;
      }
      if (body.y > floor - body.h) {
        const impact = body.vy;
        body.y = floor - body.h;
        body.vy = impact > 2 ? -impact * BOUNCE : 0;
        body.vx *= 0.85;
        if (impact > 7 && performance.now() - lastClack > 110) {
          lastClack = performance.now();
          playStep(Math.floor(body.x / 90) + 3, 0.05);
        }
      }
    }
    for (let pass = 0; pass < 3; pass += 1) {
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          const a = bodies[i];
          const b = bodies[j];
          if (a && b) collide(a, b, held);
        }
      }
    }
    for (const body of bodies) body.y = Math.min(body.y, floor - body.h);
  }

  scope.tick(frame);
  scope.onVisible(pit, (now) => {
    visible = now;
    if (now && !bodies.length) drop();
  });

  const pointer = (e: PointerEvent) => {
    const box = pit.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  scope.on(pit, 'pointerdown', (e) => {
    const body = bodies.find((b) => b.el === e.target);
    if (!body || held) return;
    held = body;
    holder = e.pointerId;
    pit.setPointerCapture(e.pointerId);
    const p = pointer(e);
    grab = { x: p.x - held.x, y: p.y - held.y };
    playStep(9, 0.08);
  });
  scope.on(pit, 'pointermove', (e) => {
    if (!held || e.pointerId !== holder) return;
    const p = pointer(e);
    const x = p.x - grab.x;
    const y = p.y - grab.y;
    held.vx = x - held.x;
    held.vy = y - held.y;
    held.x = x;
    held.y = y;
  });
  const release = (e: PointerEvent) => { if (e.pointerId === holder) held = null; };
  scope.on(pit, 'pointerup', release);
  scope.on(pit, 'pointercancel', release);

  scope.on($('[data-shake]', root), 'click', () => {
    bodies.forEach((b) => {
      b.vy = -12 - Math.random() * 16;
      b.vx = (Math.random() - 0.5) * 26;
    });
  });
}
