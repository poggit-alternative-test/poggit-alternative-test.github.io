import { useEffect, useRef, type RefObject } from 'react';

/**
 * Decorative field of short coloured strokes for the home hero. They radiate from one point on the right
 * and a slow ripple travels outward through them, like a wave. Purely visual (aria-hidden).
 *
 * It is built to be cheap:
 *  - ~30 fps, not 60, and not one draw call per stroke: strokes are grouped by colour / opacity / width
 *    and drawn as ~40 paths per frame;
 *  - positions and the "is this stroke too close to the text?" test are worked out once, on resize;
 *  - nothing runs while the hero is scrolled out of view or the tab is hidden;
 *  - if a frame ever takes too long (slow device) it stops animating and keeps a still picture;
 *  - no pointer tracking.
 *
 * It is always animated while it is on screen. That is a product decision (the owner wants the wave
 * always active, with no pause button and no special case for `prefers-reduced-motion`). Note this is
 * contrary to WCAG 2.2.2 (level A: auto-playing motion longer than 5 s needs a pause control) and to the
 * spirit of `prefers-reduced-motion`; if that decision is ever revisited, the clean fix is a pause
 * button plus honouring the system setting by default.
 *
 * Positions come from a seeded generator, so the picture is identical on every visit and in screenshots.
 *
 * `data-state` on the canvas is for tests and debugging:
 *   running  the wave is playing
 *   paused   not playing right now because nobody can see it (hero scrolled offscreen, or tab hidden)
 *   idle     gave up on a slow device and kept a still picture
 */

interface Particle {
  rn: number; // 0..1 distance from the centre of the burst (in units of the burst radius)
  cos: number; // direction from the centre; the stroke also points this way
  sin: number;
  theta: number;
  len: number;
  thick: boolean;
  color: number; // index into the palette
  alpha: number;
  delay: number; // ms before this stroke's entrance starts (inner ones first: "liftoff")
}

const SEED = 20261214;
const ENTRANCE_MS = 900;
const MAX_DELAY_MS = 580;
const FRAME_MS = 1000 / 30;

const WAVELENGTH = 240; // px between ripple crests
const PERIOD_MS = 7500; // time for a crest to travel one wavelength
const AMPLITUDE = 6; // px a stroke slides along its own direction at a crest
const ALPHA_LEVELS = 4; // opacity is quantised so strokes can be batched
const SLOW_FRAME_MS = 11; // average draw time above this: give up animating on this device

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeParticles(count: number): Particle[] {
  const rand = mulberry32(SEED);
  return Array.from({ length: count }, () => {
    const rn = 0.14 + 0.86 * Math.pow(rand(), 0.9); // an empty ring in the middle, then a burst
    const theta = rand() * Math.PI * 2;
    return {
      rn,
      theta,
      cos: Math.cos(theta),
      sin: Math.sin(theta),
      len: 4 + rn * 11 * (0.65 + rand() * 0.7), // longer toward the edge, so the radial pattern reads
      thick: rand() > 0.55,
      color: Math.floor(rand() * 5),
      alpha: 0.6 + rand() * 0.4,
      delay: rn * (MAX_DELAY_MS - 160) + rand() * 160,
    };
  });
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Reads the decorative palette (`--art-1..5`, RGB triplets) so it follows the light/dark theme. */
function readPalette(): string[] {
  const style = getComputedStyle(document.documentElement);
  return [1, 2, 3, 4, 5].map((i) => {
    const [r, g, b] = style.getPropertyValue(`--art-${i}`).trim().split(/\s+/).map(Number);
    return `rgb(${r},${g},${b})`;
  });
}

interface HeroArtProps {
  /** The text block. Strokes fade out around it so they never sit under the words. */
  avoid: RefObject<HTMLElement>;
  className?: string;
}

export function HeroArt({ avoid, className }: HeroArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let baseX = new Float32Array(0);
    let baseY = new Float32Array(0);
    let dist = new Float32Array(0);
    let visible = new Float32Array(0); // 0 near the text, 1 away from it
    let layout = { cx: 0.74, cy: 0.5, rx: 0.46, ry: 0.66 };
    let palette = readPalette();

    let inView = true;
    let raf = 0;
    let lastDraw = 0;
    let start = performance.now();
    let clock = 0; // time of the last drawn frame; redraws while not playing reuse it so the picture doesn't jump
    let entranceDone = false;
    let frames = 0;
    let cost = 0; // moving average of the time spent drawing one frame, in ms
    let gaveUp = false;

    const setState = (state: 'running' | 'paused' | 'idle') => {
      canvas.dataset.state = state;
    };

    function measure() {
      const box = canvas!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);

      // Wide screens: the text sits on the left, so the burst goes on the right. Narrow screens: the text
      // fills the width, so the burst moves below it instead of hiding behind it.
      layout = width < 640 ? { cx: 0.5, cy: 0.86, rx: 0.5, ry: 0.2 } : { cx: 0.74, cy: 0.5, rx: 0.46, ry: 0.66 };

      const count = clamp(Math.round((width * height) / (width < 640 ? 1500 : 1900)), 110, 520);
      if (particles.length !== count) particles = makeParticles(count);

      const el = avoid.current;
      const pad = 22;
      const rect = el
        ? (() => {
            const r = el.getBoundingClientRect();
            return { left: r.left - box.left - pad, top: r.top - box.top - pad, right: r.right - box.left + pad, bottom: r.bottom - box.top + pad };
          })()
        : null;

      baseX = new Float32Array(count);
      baseY = new Float32Array(count);
      dist = new Float32Array(count);
      visible = new Float32Array(count);
      const cx = layout.cx * width;
      const cy = layout.cy * height;
      particles.forEach((p, i) => {
        const x = cx + p.rn * layout.rx * width * p.cos;
        const y = cy + p.rn * layout.ry * height * p.sin;
        baseX[i] = x;
        baseY[i] = y;
        dist[i] = Math.hypot(x - cx, y - cy);
        if (!rect) {
          visible[i] = 1;
        } else {
          const dx = Math.max(rect.left - x, 0, x - rect.right);
          const dy = Math.max(rect.top - y, 0, y - rect.bottom);
          visible[i] = smoothstep(0, 60, Math.hypot(dx, dy)); // 0 inside the text block, 1 about 60px away
        }
      });
    }

    function render(now: number) {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      ctx!.lineCap = 'round';

      // colour × opacity level × thickness  ->  one path each
      const paths = new Map<number, Path2D>();
      const phaseTime = (now / PERIOD_MS) * Math.PI * 2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const vis = visible[i];
        if (vis <= 0.02) continue;

        const e = entranceDone ? 1 : easeOutCubic(clamp((now - start - p.delay) / ENTRANCE_MS, 0, 1));
        if (e <= 0) continue;

        // The ripple: a sine of (distance from the centre - time), so crests move outward.
        const wave = Math.sin((dist[i] / WAVELENGTH) * Math.PI * 2 - phaseTime);
        const back = (1 - e) * (26 + 54 * p.rn); // entrance: start nearer the centre and move out
        const slide = AMPLITUDE * wave - back;
        const x = baseX[i] + p.cos * slide;
        const y = baseY[i] + p.sin * slide;
        if (x < -12 || y < -12 || x > width + 12 || y > height + 12) continue;

        const strength = p.alpha * e * vis * (0.68 + 0.32 * (0.5 + 0.5 * wave)); // crests are a bit stronger
        if (strength < 0.04) continue;
        const level = Math.min(ALPHA_LEVELS - 1, Math.floor(strength * ALPHA_LEVELS));
        const key = (p.color * ALPHA_LEVELS + level) * 2 + (p.thick ? 1 : 0);

        let path = paths.get(key);
        if (!path) {
          path = new Path2D();
          paths.set(key, path);
        }
        path.moveTo(x, y);
        path.lineTo(x + p.cos * p.len, y + p.sin * p.len);
      }

      for (const [key, path] of paths) {
        const thick = key & 1;
        const rest = key >> 1;
        const level = rest % ALPHA_LEVELS;
        const color = Math.floor(rest / ALPHA_LEVELS);
        ctx!.globalAlpha = (level + 0.7) / ALPHA_LEVELS;
        ctx!.strokeStyle = palette[color];
        ctx!.lineWidth = thick ? 2.3 : 1.6;
        ctx!.stroke(path);
      }
      ctx!.globalAlpha = 1;
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - lastDraw < FRAME_MS - 1) return; // ~30 fps
      lastDraw = now;
      clock = now;
      if (!entranceDone && now - start > ENTRANCE_MS + MAX_DELAY_MS + 60) entranceDone = true;

      const t0 = performance.now();
      render(now);
      cost = frames === 0 ? performance.now() - t0 : cost * 0.9 + (performance.now() - t0) * 0.1;
      frames++;
      canvas!.dataset.frames = String(frames);
      if (frames % 20 === 0) canvas!.dataset.cost = cost.toFixed(2);

      // Too slow for this device: keep the current picture and stop spending its battery.
      if (frames > 45 && cost > SLOW_FRAME_MS) {
        gaveUp = true;
        entranceDone = true;
        sync();
      }
    }

    /** Runs the loop only when there is something to watch; otherwise holds a still picture. */
    function sync() {
      const shouldRun = !gaveUp && inView && document.visibilityState !== 'hidden';

      if (shouldRun) {
        if (!raf) {
          lastDraw = 0;
          raf = requestAnimationFrame(frame);
        }
        setState('running');
        return;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      render(clock);
      setState(gaveUp ? 'idle' : 'paused');
    }

    function redraw() {
      measure();
      render(clock);
    }

    measure();
    palette = readPalette();
    sync();

    // Re-layout when the hero changes size, fonts finish loading (the text block moves), or the theme flips.
    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(canvas);
    if (avoid.current) resizeObserver.observe(avoid.current);
    document.fonts?.ready.then(redraw);

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      render(clock);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(canvas);

    const onVisibility = () => sync();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [avoid]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className ?? 'absolute inset-0 h-full w-full'} />;
}
