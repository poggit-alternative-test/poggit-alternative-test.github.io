import { useEffect, useRef, type RefObject } from 'react';

/**
 * Decorative "plugin network" for the home hero: small dots drift slowly and draw a thin line to any dot
 * that comes close, so the picture keeps re-wiring itself. Purely visual (aria-hidden).
 *
 * It is built to be cheap:
 *  - ~30 fps, not 60, and not one draw call per dot or line: they are grouped by colour / opacity and
 *    drawn as a few dozen paths per frame;
 *  - the "is this too close to the text?" mask is recomputed once per layout change, not per frame;
 *  - nothing runs while the hero is scrolled out of view or the tab is hidden;
 *  - if a frame ever takes too long (slow device) it stops animating and keeps a still picture;
 *  - no pointer tracking.
 *
 * It is always animated while it is on screen. That is a product decision (the owner wants the motion
 * always active, with no pause button and no special case for `prefers-reduced-motion`). Note this is
 * contrary to WCAG 2.2.2 (level A: auto-playing motion longer than 5 s needs a pause control) and to the
 * spirit of `prefers-reduced-motion`; if that decision is ever revisited, the clean fix is a pause
 * button plus honouring the system setting by default.
 *
 * Start positions and speeds come from a seeded generator, so the first frame is identical on every visit.
 *
 * `data-state` on the canvas is for tests and debugging:
 *   running  the network is moving
 *   paused   not moving right now because nobody can see it (hero scrolled offscreen, or tab hidden)
 *   idle     gave up on a slow device and kept a still picture
 */

interface Node {
  x: number; // px, inside the canvas
  y: number;
  vx: number; // px per second
  vy: number;
  r: number; // dot radius
  color: number; // index into the palette
}

const SEED = 20261214;
const ENTRANCE_MS = 1400;
const FRAME_MS = 1000 / 30;

const FAINT = 100; // added to a batch key for the parts that sit behind the text
const LINK = 112; // px: dots closer than this are connected
const SPEED = 9; // px per second, typical
const ALPHA_LEVELS = 4; // opacity is quantised so lines can be batched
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
  /** The text block. Dots and lines fade out around it so they never sit under the words. */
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
    let nodes: Node[] = [];
    let visible = new Float32Array(0); // per dot: 0 near the text, 1 away from it (recomputed when dots move)
    let textRect: { left: number; top: number; right: number; bottom: number } | null = null;
    let fade = 70; // px over which dots fade in around the text block
    let floor = 0; // lowest visibility (see updateVisibility)
    let bounds = { top: 0, bottom: 0 }; // vertical range the dots roam in: the whole hero
    let palette = readPalette();

    let inView = true;
    let raf = 0;
    let lastDraw = 0;
    let lastStep = 0;
    const start = performance.now();
    let clock = 0; // time of the last drawn frame; redraws while not playing reuse it so the picture doesn't jump
    let frames = 0;
    let cost = 0; // moving average of the time spent drawing one frame, in ms
    let gaveUp = false;

    const setState = (state: 'running' | 'paused' | 'idle') => {
      canvas.dataset.state = state;
    };

    function makeNodes(count: number): Node[] {
      const rand = mulberry32(SEED);
      return Array.from({ length: count }, () => {
        const angle = rand() * Math.PI * 2;
        const speed = SPEED * (0.5 + rand());
        return {
          x: rand() * width,
          y: bounds.top + rand() * (bounds.bottom - bounds.top),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.5 + rand() * 1.9,
          color: Math.floor(rand() * 5),
        };
      });
    }

    /** `floor` inside the text block (0 on wide screens), 1 `fade` px away from it. */
    function visibilityAt(x: number, y: number) {
      if (!textRect) return 1;
      const dx = Math.max(textRect.left - x, 0, x - textRect.right);
      const dy = Math.max(textRect.top - y, 0, y - textRect.bottom);
      return floor + (1 - floor) * smoothstep(0, fade, Math.hypot(dx, dy));
    }

    function updateVisibility() {
      if (visible.length !== nodes.length) visible = new Float32Array(nodes.length);
      for (let i = 0; i < nodes.length; i++) visible[i] = visibilityAt(nodes[i].x, nodes[i].y);
    }

    function measure() {
      const box = canvas!.getBoundingClientRect();
      const oldW = width;
      const oldH = height;
      width = box.width;
      height = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);

      const narrow = width < 640;
      const el = avoid.current;
      const pad = narrow ? 8 : 22;
      fade = narrow ? 26 : 70;
      if (el) {
        const r = el.getBoundingClientRect();
        textRect = { left: r.left - box.left - pad, top: r.top - box.top - pad, right: r.right - box.left + pad, bottom: r.bottom - box.top + pad };
      } else {
        textRect = null;
      }

      const oldBounds = bounds;
      bounds = { top: 0, bottom: height };
      floor = narrow ? 0.14 : 0; // narrow: the text covers most of the hero, so behind it the network stays but very faint

      const area = width * height;
      const count = clamp(Math.round(area / (narrow ? 3300 : 5200)), 36, 120);
      if (nodes.length !== count) {
        nodes = makeNodes(count);
      } else if (oldW > 0 && oldH > 0) {
        // Same dots, new size: keep each one at the same relative place.
        const oldSpan = Math.max(1, oldBounds.bottom - oldBounds.top);
        for (const n of nodes) {
          n.x = (n.x / oldW) * width;
          n.y = bounds.top + ((n.y - oldBounds.top) / oldSpan) * (bounds.bottom - bounds.top);
        }
      }
      updateVisibility();
    }

    /** Moves every dot by the time since the last step (capped, so a background tab doesn't teleport them). */
    function step(now: number) {
      const dt = lastStep ? Math.min(0.1, (now - lastStep) / 1000) : 0;
      lastStep = now;
      if (dt === 0) return;
      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); }
        else if (n.x > width) { n.x = width; n.vx = -Math.abs(n.vx); }
        if (n.y < bounds.top) { n.y = bounds.top; n.vy = Math.abs(n.vy); }
        else if (n.y > bounds.bottom) { n.y = bounds.bottom; n.vy = -Math.abs(n.vy); }
      }
      updateVisibility();
    }

    function render(now: number) {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      ctx!.lineCap = 'round';

      const intro = easeOutCubic(clamp((now - start) / ENTRANCE_MS, 0, 1));
      if (intro <= 0) return;

      // colour × opacity level -> one path each (lines and dots kept apart)
      const lines = new Map<number, Path2D>();
      const dots = new Map<number, Path2D>();
      const count = nodes.length;

      for (let i = 0; i < count; i++) {
        const a = nodes[i];
        const va = visible[i];
        if (va <= 0.02) continue;
        for (let j = i + 1; j < count; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          if (dx > LINK || dx < -LINK) continue;
          const dy = a.y - b.y;
          if (dy > LINK || dy < -LINK) continue;
          const d = Math.hypot(dx, dy);
          if (d >= LINK) continue;
          // A line can cross the text even when both of its dots are clear of it, so check its middle too.
          const vis = Math.min(va, visible[j], visibilityAt((a.x + b.x) / 2, (a.y + b.y) / 2));
          const strength = (1 - d / LINK) * 0.7 * vis * intro;
          if (strength < 0.05) continue;
          const level = Math.min(ALPHA_LEVELS - 1, Math.floor(strength * ALPHA_LEVELS * 1.4));
          const key = a.color * ALPHA_LEVELS + level + (floor > 0 && vis < 0.5 ? FAINT : 0);
          let path = lines.get(key);
          if (!path) {
            path = new Path2D();
            lines.set(key, path);
          }
          path.moveTo(a.x, a.y);
          path.lineTo(b.x, b.y);
        }

        const strength = 0.95 * va * intro;
        if (strength < 0.05) continue;
        const level = Math.min(ALPHA_LEVELS - 1, Math.floor(strength * ALPHA_LEVELS));
        const key = a.color * ALPHA_LEVELS + level + (floor > 0 && va < 0.5 ? FAINT : 0);
        let path = dots.get(key);
        if (!path) {
          path = new Path2D();
          dots.set(key, path);
        }
        path.moveTo(a.x + a.r, a.y);
        path.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      }

      ctx!.lineWidth = 1.1;
      // Keys at or above FAINT are the parts behind the text (narrow screens): one flat, very low opacity,
      // so the words keep their contrast.
      for (const [key, path] of lines) {
        const faint = key >= FAINT;
        const k = faint ? key - FAINT : key;
        ctx!.globalAlpha = faint ? 0.03 * intro : ((k % ALPHA_LEVELS) + 0.6) / (ALPHA_LEVELS + 0.4);
        ctx!.strokeStyle = palette[Math.floor(k / ALPHA_LEVELS)];
        ctx!.stroke(path);
      }
      for (const [key, path] of dots) {
        const faint = key >= FAINT;
        const k = faint ? key - FAINT : key;
        ctx!.globalAlpha = faint ? 0.045 * intro : ((k % ALPHA_LEVELS) + 0.8) / ALPHA_LEVELS;
        ctx!.fillStyle = palette[Math.floor(k / ALPHA_LEVELS)];
        ctx!.fill(path);
      }
      ctx!.globalAlpha = 1;
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - lastDraw < FRAME_MS - 1) return; // ~30 fps
      lastDraw = now;
      clock = now;

      const t0 = performance.now();
      step(now);
      render(now);
      cost = frames === 0 ? performance.now() - t0 : cost * 0.9 + (performance.now() - t0) * 0.1;
      frames++;
      canvas!.dataset.frames = String(frames);
      if (frames % 20 === 0) canvas!.dataset.cost = cost.toFixed(2);

      // Too slow for this device: keep the current picture and stop spending its battery.
      if (frames > 45 && cost > SLOW_FRAME_MS) {
        gaveUp = true;
        sync();
      }
    }

    /** Runs the loop only when there is something to watch; otherwise holds a still picture. */
    function sync() {
      const shouldRun = !gaveUp && inView && document.visibilityState !== 'hidden';

      if (shouldRun) {
        if (!raf) {
          lastDraw = 0;
          lastStep = 0; // don't let the time spent paused count as movement
          raf = requestAnimationFrame(frame);
        }
        setState('running');
        return;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      render(Math.max(clock, start + ENTRANCE_MS)); // a held picture is always fully faded in
      setState(gaveUp ? 'idle' : 'paused');
    }

    function redraw() {
      measure();
      render(raf ? clock : Math.max(clock, start + ENTRANCE_MS));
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
      render(raf ? clock : Math.max(clock, start + ENTRANCE_MS));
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
