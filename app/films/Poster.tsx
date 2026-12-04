"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Film } from "./films";

// One poster, sized to fill its frame on the wall.
//
// Posters "stream in" like textures in an old console game, the same trick as the doors in the hall:
// when one comes into view it shows as a blocky low-res texture for a moment, then the sharp version
// pops in with a short glitch. Walk up to it (`hd`) and it does it once more at full resolution.

const TMDB_SIZE = /\/t\/p\/w\d+\//;

export default function Poster({
  film,
  onOpen,
  hd = false,
  sizes = "60vh",
}: {
  film: Film;
  onOpen: (el: HTMLElement) => void;
  hd?: boolean;
  sizes?: string;
}) {
  const [bg, fg, ac] = film.colors;
  const words = film.title.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  const director = film.director.toUpperCase();

  const ref = useRef<HTMLButtonElement>(null);
  const [seen, setSeen] = useState(false); // has come into view
  const [loaded, setLoaded] = useState(!film.poster); // designed posters have nothing to load
  const [streamed, setStreamed] = useState(false);
  const [hdLoaded, setHdLoaded] = useState(false);

  const fromTmdb = film.poster && TMDB_SIZE.test(film.poster);
  const lo = fromTmdb ? film.poster!.replace(TMDB_SIZE, "/t/p/w92/") : undefined;
  const full = fromTmdb ? film.poster!.replace(TMDB_SIZE, "/t/p/original/") : undefined;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // once it's both on screen and downloaded, wait a beat (each poster a different beat), then pop it in
  useEffect(() => {
    if (!seen || !loaded || streamed) return;
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 140 + Math.random() * 420;
    const t = setTimeout(() => setStreamed(true), wait);
    return () => clearTimeout(t);
  }, [seen, loaded, streamed]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`${film.title}: open my review`}
      className={`poster look-${film.look}${streamed ? " is-streamed" : ""}${hd && hdLoaded ? " is-hd" : ""}`}
      style={
        {
          "--bg": bg,
          "--fg": fg,
          "--ac": ac,
          // keep the longest word of a stacked title inside the poster
          "--fit": `${Math.min(30, 150 / longest)}cqw`,
        } as React.CSSProperties
      }
    >
      <div className="poster-art" aria-hidden="true">
        {film.poster ? (
          <>
            {lo && <Image className="poster-lo" src={lo} alt="" fill unoptimized />}
            <Image className="poster-hi" src={film.poster} alt="" fill sizes={sizes} onLoad={() => setLoaded(true)} />
            {hd && full && (
              <Image className="poster-hd" src={full} alt="" fill sizes="80vh" onLoad={() => setHdLoaded(true)} />
            )}
          </>
        ) : (
          <div className="poster-hi">
            <p className="p-above">A film by {film.director}</p>
            {film.look === "sun" && <span className="p-sun" />}
            {film.look === "band" && (
              <span className="p-bands">
                <i />
                <i />
                <i />
              </span>
            )}
            {film.look === "letter" && <span className="p-letter">{film.title[0]}</span>}
            <h2 className="p-title">
              {film.look === "stack" ? words.map((w, i) => <span key={i}>{w}</span>) : film.title}
            </h2>
            {/* the condensed credits block at the foot of every real poster */}
            <p className="p-billing">
              <span>
                A {director} film · &ldquo;{film.title.toUpperCase()}&rdquo; · written and directed by {director}
              </span>
              <span>director of photography · edited by · music by · production designer · casting · produced by</span>
              <b>{film.year}</b>
            </p>
          </div>
        )}
      </div>
      <span className="poster-light" aria-hidden="true" />
      <span className="poster-glass" aria-hidden="true" />
    </button>
  );
}
