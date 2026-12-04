"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Corridor from "./Corridor";
import Poster from "./Poster";
import WallLabel from "./WallLabel";
import { BAYS, CLOSED_GAP, END_GAP, GAP_W, WALL_END, WALL_H, WALL_START, gapAfter } from "./wall";
import type { Film } from "./films";

// One poster per bay of wall. The blank wall between bays is closed up on the wall view and opens
// wide on both sides of a poster you walk up to, pushing its neighbours out of frame.
//
// Opening a review "walks up" to the poster: the whole wall is moved and scaled (like a camera
// push) until the poster sits large on the left, then its review appears as wall text beside it.
const WALK_MS = 1100;
const LABEL_W = 440;
const GAP = 56;
const NARROW = 720;

type Cam = { x: number; y: number; s: number };
type Shot = {
  film: Film;
  index: number;
  open: number;
  cam: Cam;
  label: React.CSSProperties;
  lamp: React.CSSProperties;
  focus: React.CSSProperties; // the sharp area (poster + its wall text); everything else goes soft
};
type Phase = "wall" | "walking" | "there" | "back";

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

// where the camera has to go so the poster's frame lands in the target spot.
// The track scales from its own top-left corner, so a point p on screen ends up at o + (p - o)·s + t.
function frame(rect: DOMRect, track: DOMRect): Pick<Shot, "cam" | "label" | "lamp" | "focus"> {
  // (rect is where the poster will be once the wall beside it has opened)
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const to = (left: number, top: number, s: number): Cam => ({
    x: left - track.left - (rect.left - track.left) * s,
    y: top - track.top - (rect.top - track.top) * s,
    s,
  });

  if (vw < NARROW) {
      // phones: poster centred near the top, wall text on the wall underneath (scrolls if long)
    const s = Math.min((vh * 0.42) / rect.height, (vw * 0.6) / rect.width);
    const left = (vw - rect.width * s) / 2;
    const top = 64;
    const below = top + rect.height * s + 28;
    return {
      cam: to(left, top, s),
      label: { left: 24, right: 24, top: below, bottom: 0 },
      lamp: { left: 0, right: 0, top: below - 40, height: vh * 0.45 },
      focus: { "--fx": `${vw / 2}px`, "--fy": `${vh * 0.5}px`, "--fw": `${vw * 0.75}px`, "--fh": `${vh * 0.62}px` } as React.CSSProperties,
    };
  }

  const s = Math.min((vh * 0.7) / rect.height, (vw - LABEL_W - GAP - 96) / rect.width);
  const w = rect.width * s;
  const left = Math.max(48, (vw - (w + GAP + LABEL_W)) / 2);
  const top = (vh - rect.height * s) / 2;
  return {
    cam: to(left, top, s),
    label: { left: left + w + GAP, top: vh / 2, width: LABEL_W, transform: "translateY(-50%)" },
    lamp: { left: left + w + GAP - 120, top: vh / 2, width: LABEL_W + 240, height: vh * 0.8, transform: "translateY(-55%)" },
    focus: {
      "--fx": `${left + (w + GAP + LABEL_W) / 2}px`,
      "--fy": `${vh / 2}px`,
      "--fw": `${((w + GAP + LABEL_W) / 2) * 1.35}px`,
      "--fh": `${(rect.height * s) / 2 * 1.3}px`,
    } as React.CSSProperties,
  };
}

// the plain wall continuing below a piece, so a zoomed shot on a tall phone screen never runs out of wall
const footOf = (src: string) => src.replace(/\.jpg$/, "-foot.jpg");
function Foot({ src, sizes }: { src: string; sizes: string }) {
  return (
    <div className="wall-foot" aria-hidden="true">
      <Image className="wall-photo" src={footOf(src)} alt="" fill sizes={sizes} />
    </div>
  );
}

// blank wall between two posters (or at either end): closed up to `closed`, or opened to `open` px wide
function Gap({ src, open, closed = CLOSED_GAP, eager }: { src: string; open?: number; closed?: number; eager?: boolean }) {
  return (
    <div className="wall-piece wall-gap" style={{ width: open ? `${open}px` : `calc(100dvh * ${closed / WALL_H})` }}>
      <Image className="wall-photo" src={src} alt="" fill sizes="250vh" priority={eager} />
      <Foot src={src} sizes="250vh" />
    </div>
  );
}

export default function FilmWall({ films }: { films: Film[] }) {
  const [shot, setShot] = useState<Shot | null>(null);
  const [phase, setPhase] = useState<Phase>("wall");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const swipe = useRef(0);

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function walkTo(film: Film, poster: HTMLElement) {
    if (phase !== "wall") return;
    const piece = poster.closest(".wall-piece")!;
    const track = poster.closest(".track")!.getBoundingClientRect();
    // open the wall beside the poster wide enough that, once zoomed in, its neighbours are off screen
    // (never wider than the gap image itself, which is shown at its natural scale)
    const open = Math.min(window.innerWidth, (GAP_W / WALL_H) * piece.getBoundingClientRect().height);
    const before = piece.previousElementSibling;
    const shift = before?.classList.contains("wall-gap") ? open - before.getBoundingClientRect().width : 0;
    const r = poster.getBoundingClientRect();
    const index = films.indexOf(film);
    setShot({ film, index, open, ...frame(new DOMRect(r.x + shift, r.y, r.width, r.height), track) });
    setPhase("walking");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase("there"), reduced() ? 0 : WALK_MS);
  }

  const walkBack = useCallback(() => {
    setPhase("back");
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setPhase("wall");
        setShot(null);
      },
      reduced() ? 0 : WALK_MS,
    );
  }, []);

  useEffect(() => {
    if (phase !== "there") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && walkBack();
    // the shot is framed for this window size; if it changes, step back to the wall
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", walkBack);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", walkBack);
    };
  }, [phase, walkBack]);

  // hidden by navigation (and maybe restored later by browser back/forward): come back standing at the wall
  useLayoutEffect(
    () => () => {
      clearTimeout(timer.current);
      setPhase("wall");
      setShot(null);
    },
    [],
  );

  const close = phase === "walking" || phase === "there";
  const cam = close && shot ? shot.cam : { x: 0, y: 0, s: 1 };
  // the gaps on either side of the poster being looked at (gap i sits after film i; -1 is before the first)
  const openGap = (i: number) => (close && shot && (i === shot.index || i === shot.index - 1) ? shot.open : undefined);

  return (
    <>
      <div className="camera" data-phase={phase} inert={phase !== "wall"}>
        <Corridor paused={phase !== "wall"} trackStyle={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` }}>
          {/* a sliver of wall before the first poster; it only opens up when you walk up to that poster */}
          <Gap src={WALL_START} open={openGap(-1)} closed={END_GAP} eager />

          {films.map((film, i) => {
            const b = i % BAYS.length;
            const bay = BAYS[b];
            const last = i === films.length - 1;
            return (
              <Fragment key={film.title}>
                <div className="wall-piece" style={{ aspectRatio: `${bay.w} / ${WALL_H}` }}>
                  <Image className="wall-photo" src={bay.src} alt="" fill sizes="55vh" priority={i < 3} />
                  <Foot src={bay.src} sizes="55vh" />
                  <div
                    className="slot"
                    style={{
                      left: pct(bay.frame.x, bay.w),
                      top: pct(bay.frame.y, WALL_H),
                      width: pct(bay.frame.w, bay.w),
                      height: pct(bay.frame.h, WALL_H),
                    }}
                  >
                    <Poster film={film} onOpen={(el) => walkTo(film, el)} hd={close && shot?.index === i} />
                  </div>
                </div>
                {last ? (
                  <Gap src={WALL_END} open={openGap(i)} closed={END_GAP} />
                ) : (
                  <Gap src={gapAfter(b)} open={openGap(i)} eager={i < 2} />
                )}
              </Fragment>
            );
          })}

        </Corridor>
      </div>

      {shot && phase !== "wall" && (
        <>
          {/* clicking anywhere on the wall steps back */}
          <div
            className="camera-catch"
            data-phase={phase}
            style={shot.focus}
            onClick={walkBack}
            onTouchStart={(e) => (swipe.current = e.touches[0].clientY)}
            onTouchEnd={(e) => {
              // swipe down to step back
              if (e.changedTouches[0].clientY - swipe.current > 60) walkBack();
            }}
            aria-hidden="true"
          />
          {(phase === "there" || phase === "back") && (
            <WallLabel film={shot.film} style={shot.label} lamp={shot.lamp} leaving={phase === "back"} onClose={walkBack} />
          )}
        </>
      )}
    </>
  );
}
