"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HALL_FROM_KEY } from "./hall";
import "./hall-back.css";

// A small ← back to the hall, top left. Esc does the same while you're looking at the wall.
// Leaving fades the room to black, then the hall plays its door in reverse: you back out through
// the door you came in by and it swings shut behind you.

const FADE_MS = 650;

export default function HallBack({ room }: { room: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    router.prefetch("/");
  }, [router]);

  // if this page is hidden and later restored (browser back/forward), don't come back already leaving
  useLayoutEffect(() => () => setLeaving(false), []);

  useEffect(() => {
    if (!leaving) return;
    try {
      sessionStorage.setItem(HALL_FROM_KEY, room);
    } catch {}
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : FADE_MS;
    const t = setTimeout(() => router.push("/"), wait);
    return () => clearTimeout(t);
  }, [leaving, room, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // while you're up close to a poster, Esc steps back to the wall instead
      if (e.key !== "Escape" || document.querySelector('.camera:not([data-phase="wall"])')) return;
      setLeaving(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Link
        href="/"
        className="hall-back"
        aria-label="Back to the hall"
        onClick={(e) => {
          e.preventDefault();
          setLeaving(true);
        }}
      >
        ←
      </Link>
      {leaving && <div className="hall-fade" aria-hidden="true" />}
    </>
  );
}
