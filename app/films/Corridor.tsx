"use client";

import { useEffect, useRef } from "react";

// Walking along the wall. Native scrolling is replaced by a small "walker" so it can feel like a game camera:
// - every walk ends with a poster centred (one poster per swipe on phones),
// - the mouse wheel glides with momentum; a notched mouse wheel steps one poster per notch,
// - on touch, swiping sideways OR up/down walks (thumbs naturally swipe up),
// - arrow keys step between posters, and the view sways a few px while moving, like footsteps.
// `trackStyle` moves the whole wall on top of that, which is how the camera walks up to a poster.

const EASE = 0.12; // how quickly the view catches up with where you're walking to
const SNAP_AFTER = 170; // ms of trackpad silence before settling on the nearest poster
const SWIPE = 36; // px a swipe has to travel (or be flung) to move on to the next poster
const SWAY = 3; // px of footstep sway at walking speed
const STRIDE = 280; // px walked per footstep

export default function Corridor({
  children,
  trackStyle,
  paused,
}: {
  children: React.ReactNode;
  trackStyle?: React.CSSProperties;
  paused: boolean;
}) {
  const view = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = view.current!;
    const r = rail.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { x: 0, target: 0, walked: 0, sway: 0, raf: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 };

    const max = () => Math.max(0, r.scrollWidth - el.clientWidth);
    const clamp = (v: number) => Math.min(max(), Math.max(0, v));
    // where the view has to be for each poster to sit in the middle
    const stops = () =>
      [...r.querySelectorAll<HTMLElement>(".slot")].map((slot) =>
        clamp(slot.parentElement!.offsetLeft + slot.offsetLeft + slot.offsetWidth / 2 - el.clientWidth / 2),
      );
    const nearest = (v: number, st = stops()) =>
      st.reduce((best, p, i) => (Math.abs(p - v) < Math.abs(st[best] - v) ? i : best), 0);

    const render = () => {
      const y = reduced ? 0 : Math.sin((s.walked / STRIDE) * Math.PI * 2) * s.sway;
      r.style.transform = `translate3d(${-s.x}px, ${y.toFixed(2)}px, 0)`;
    };
    const tick = () => {
      const dx = s.target - s.x;
      const step = reduced ? dx : dx * EASE;
      s.x += step;
      s.walked += Math.abs(step);
      s.sway += (Math.min(1, Math.abs(step) / 10) * SWAY - s.sway) * 0.1;
      render();
      if (Math.abs(dx) < 0.3 && s.sway < 0.05) {
        s.x = s.target;
        s.sway = 0;
        render();
        s.raf = 0;
        return;
      }
      s.raf = requestAnimationFrame(tick);
    };
    const go = (to: number) => {
      s.target = clamp(to);
      if (!s.raf) s.raf = requestAnimationFrame(tick);
    };
    const stepBy = (dir: number) => {
      const st = stops();
      go(st[Math.min(st.length - 1, Math.max(0, nearest(s.target, st) + dir))]);
    };

    // ---- wheel / trackpad
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (pausedRef.current) return;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 40 : 1);
      clearTimeout(s.idle);
      // a notched mouse wheel sends big round deltas: one notch, one poster
      if (Math.abs(d) >= 50 && Number.isInteger(d)) {
        stepBy(Math.sign(d)); // steps from where you're heading, so fast spins keep walking
        return;
      }
      go(s.target + d);
      s.idle = setTimeout(() => go(stops()[nearest(s.target)]), SNAP_AFTER);
    };

    // ---- touch: drag 1:1 along whichever axis you start on, then settle one poster over
    let t0 = { x: 0, y: 0, at: 0, from: 0, index: 0 };
    let axis: "x" | "y" | null = null;
    let velocity = 0;
    let last = { at: 0, pos: 0 };
    let dragged = false;
    const onTouchStart = (e: TouchEvent) => {
      if (pausedRef.current || e.touches.length > 1) return;
      const p = e.touches[0];
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.target = s.x;
      t0 = { x: p.clientX, y: p.clientY, at: e.timeStamp, from: s.x, index: nearest(s.x) };
      last = { at: e.timeStamp, pos: s.x };
      axis = null;
      velocity = 0;
      dragged = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (pausedRef.current || !t0.at) return;
      const p = e.touches[0];
      const dx = p.clientX - t0.x;
      const dy = p.clientY - t0.y;
      if (!axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      e.preventDefault();
      dragged = true;
      const next = clamp(t0.from - (axis === "x" ? dx : dy));
      const dt = Math.max(1, e.timeStamp - last.at);
      velocity = velocity * 0.6 + ((next - last.pos) / dt) * 0.4;
      last = { at: e.timeStamp, pos: next };
      s.walked += Math.abs(next - s.x);
      s.sway += (Math.min(1, Math.abs(next - s.x) / 10) * SWAY - s.sway) * 0.2;
      s.x = s.target = next;
      render();
    };
    const onTouchEnd = () => {
      if (!t0.at) return;
      t0.at = 0;
      if (!dragged) return;
      const st = stops();
      const flung = s.x + velocity * 160 - st[t0.index];
      const dir = flung > SWIPE ? 1 : flung < -SWIPE ? -1 : 0;
      go(st[Math.min(st.length - 1, Math.max(0, t0.index + dir))]);
    };
    // a drag shouldn't count as tapping the poster under your finger
    const onClickCapture = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    };

    // ---- keyboard, focus, resize
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight") stepBy(1);
      else if (e.key === "ArrowLeft") stepBy(-1);
      else return;
      e.preventDefault();
    };
    const onFocus = (e: FocusEvent) => {
      const slot = (e.target as HTMLElement).closest?.(".slot");
      if (!slot) return;
      el.scrollLeft = 0; // the browser tries to scroll focused things into view; the walker does that
      const i = [...r.querySelectorAll(".slot")].indexOf(slot);
      go(stops()[i]);
    };
    const onScroll = () => {
      if (el.scrollLeft) el.scrollLeft = 0;
    };
    const onResize = () => go(stops()[nearest(s.target)]);

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("click", onClickCapture, true);
    el.addEventListener("focusin", onFocus);
    el.addEventListener("scroll", onScroll);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.idle);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("click", onClickCapture, true);
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={view} className="corridor" aria-label="Films I love. Use the arrow keys to walk along the wall.">
      <div className="track" style={trackStyle}>
        <div ref={rail} className="rail">
          {children}
        </div>
      </div>
    </div>
  );
}
