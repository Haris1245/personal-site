"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { HALL_FROM_KEY } from "./hall";
import "./door-hall.css";

// Going in:  idle → focus (camera pushes in, the door texture glitches) → open (door swings) → enter → black → page
// Coming back from a room, the same thing in reverse:
//            arrive (black, camera deep inside the doorway) → pull (lights up, camera pulls back) → shut (door swings closed) → idle
type Phase = "idle" | "focus" | "open" | "enter" | "black" | "arrive" | "pull" | "shut";

const DOORS = [
  { id: "films", href: "/films", label: "Films" },
  { id: "essays", href: "/essays", label: "Essays" },
  { id: "work", href: "/work", label: "Work" },
] as const;

type Door = (typeof DOORS)[number];

// a quick hand-drawn arrow: a loose curve up toward the door, then the two strokes of the head
const ARROW = {
  shaft: "M6 80 C 26 82, 58 74, 78 52 S 98 22, 101 12",
  head: "M88 20 Q 96 15 101 11 Q 103 19 104 27",
};
type Cam = { x: number; y: number; s: number };

// phones show one door at a time and you swipe between them
const NARROW = "(max-width: 720px)";

// which room we just walked back out of (set by that room's back button right before navigating here)
function cameFrom(): Door["id"] | null {
  if (typeof window === "undefined") return null;
  try {
    const id = sessionStorage.getItem(HALL_FROM_KEY);
    return DOORS.some((d) => d.id === id) ? (id as Door["id"]) : null;
  } catch {
    return null;
  }
}

export default function DoorHall() {
  const router = useRouter();
  const [from] = useState(cameFrom);
  const [phase, setPhase] = useState<Phase>(from ? "arrive" : "idle");
  const [active, setActive] = useState<Door["id"] | null>(from);
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, s: 1 });
  // phones: the door in front of you. The middle one by default, which is where the scene sits before any JS runs
  const [index, setIndex] = useState(from ? DOORS.findIndex((d) => d.id === from) : 1);
  const [swiped, setSwiped] = useState(false);
  const timers = useRef<number[]>([]);
  const doorRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  // the camera move that puts a door's frame in the middle of the screen, from where the scene is now
  const aimAt = (el: HTMLElement, now: Cam, s: number): Cam => {
    const f = el.querySelector<HTMLElement>(".dh-frame")!.getBoundingClientRect();
    return {
      x: now.x + (window.innerWidth / 2 - (f.left + f.width / 2)) / now.s,
      y: now.y + (window.innerHeight / 2 - (f.top + f.height / 2)) / now.s,
      s,
    };
  };

  useEffect(() => {
    DOORS.forEach((d) => router.prefetch(d.href));
  }, [router]);

  // hidden by navigation (and maybe restored later by browser back/forward): if we left through a door,
  // don't come back to a black screen with that door hanging open
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useLayoutEffect(() => {
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      t.length = 0;
      if (["focus", "open", "enter", "black"].includes(phaseRef.current)) {
        setPhase("idle");
        setActive(null);
        setCam({ x: 0, y: 0, s: 1 });
      }
    };
  }, []);

  // coming back: start black and deep inside the doorway, then pull back out and shut the door behind us
  useLayoutEffect(() => {
    if (!from) return;
    try {
      sessionStorage.removeItem(HALL_FROM_KEY);
    } catch {}
    const rest: Cam = { x: 0, y: 0, s: 1 };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      later(50, () => setPhase("idle"));
      return;
    }
    // measured before anything moved; the screen is black (phase "arrive") until the camera is in the doorway
    const door = doorRefs.current[DOORS.findIndex((d) => d.id === from)]!;
    const inside = aimAt(door, rest, 8);
    const frame = requestAnimationFrame(() => {
      setCam(inside);
      // two more frames so the jump lands before the pull-back transition starts
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setPhase("pull");
          setCam({ ...inside, s: 1.35 });
          later(1150, () => {
            setPhase("shut");
            setCam(rest);
          });
          later(2100, () => {
            setPhase("idle");
            setActive(null);
          });
        }),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [from]);

  function enter(door: Door, el: HTMLElement) {
    if (phase !== "idle") return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(door.id);
      setPhase("black");
      later(350, () => router.push(door.href));
      return;
    }

    // Aim the camera at the middle of the chosen doorway.
    const aim = aimAt(el, cam, 1.35);
    setActive(door.id);
    setCam(aim);
    setPhase("focus"); // camera pushes in, the door texture glitches and streams back in
    later(700, () => setPhase("open")); // door swings out toward you
    later(1750, () => {
      setPhase("enter"); // camera walks through the dark doorway
      setCam({ ...aim, s: 8 });
    });
    later(2350, () => setPhase("black"));
    later(2700, () => router.push(door.href));
  }

  // phones: swipe sideways to walk to the next door
  function go(i: number) {
    const next = Math.max(0, Math.min(DOORS.length - 1, i));
    if (next === index) return;
    setIndex(next);
    setSwiped(true);
  }

  return (
    <main
      className="dh"
      data-phase={phase}
      onTouchStart={(e) => {
        if (phase === "idle") touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const t = touch.current;
        touch.current = null;
        if (!t || phase !== "idle" || !matchMedia(NARROW).matches) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const dy = e.changedTouches[0].clientY - t.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="dh-stage">
        <div
          className="dh-scene"
          // --idx: on phones the scene slides (in CSS) so that door is centred
          style={{ "--cx": `${cam.x}px`, "--cy": `${cam.y}px`, "--cs": cam.s, "--idx": index } as React.CSSProperties}
        >
          {DOORS.map((d, i) => (
            <button
              key={d.id}
              ref={(el) => {
                doorRefs.current[i] = el;
              }}
              type="button"
              className={`dh-door${active === d.id ? " is-active" : ""}${i === index ? " is-current" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
              aria-label={`Open the ${d.label} door`}
              onClick={(e) => {
                // phones: tapping a door that isn't the one in front of you walks over to it first
                if (matchMedia(NARROW).matches && i !== index) return go(i);
                enter(d, e.currentTarget);
              }}
            >
              <span className="dh-frame" aria-hidden="true">
                <span className="dh-inside" />
                <span className="dh-leaf">
                  <span className="dh-face">
                    <Image
                      className="dh-photo"
                      src="/doors/door.jpg"
                      alt=""
                      fill
                      sizes="(max-width: 720px) 60vw, 230px"
                      priority
                    />
                    <span className="dh-lo dh-lo--1" />
                    <span className="dh-lo dh-lo--2" />
                    <span className="dh-tear" />
                  </span>
                  {/* the inside of the door, seen once it swings past 90° */}
                  <span className="dh-back">
                    <Image className="dh-photo" src="/doors/door.jpg" alt="" fill sizes="(max-width: 720px) 60vw, 230px" />
                    <span className="dh-lo dh-lo--1" />
                    <span className="dh-lo dh-lo--2" />
                  </span>
                </span>
              </span>
              {/* a faint pencil note on the wall pointing at the door (phones, where you see one door at a time) */}
              <span className={`dh-note dh-note--${i}`} aria-hidden="true">
                <span className="dh-note-word">{d.label.toLowerCase()}</span>
                <svg viewBox="0 0 120 90">
                  <path className="dh-pencil" d={ARROW.shaft} pathLength={1} />
                  <path className="dh-pencil dh-pencil--head" d={ARROW.head} pathLength={1} />
                </svg>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* phones: where you are along the hall */}
      <div className="dh-pager" aria-hidden="true">
        <span className="dh-dots">
          {DOORS.map((d, i) => (
            <i key={d.id} className={i === index ? "on" : undefined} />
          ))}
        </span>
        <span className={`dh-hint${swiped ? " is-gone" : ""}`}>◀ swipe ▶</span>
      </div>

      <div className="dh-blackout" aria-hidden="true" />

      {/* graphite: breaks the pencil lines up slightly, like pencil dragged over wall paint */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="dh-pencil-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
          <feColorMatrix in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" result="speckle" />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" result="grained" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="8" result="wobble" />
          <feDisplacementMap in="grained" in2="wobble" scale="2" />
        </filter>
      </svg>
    </main>
  );
}
