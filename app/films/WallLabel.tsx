"use client";

import type { Film } from "./films";

// The review as wall text: lettering printed straight onto the wall beside the poster, the way galleries do it.
// Once the camera has stopped, the light on that patch of wall warms up and the text fades in, all at once.

function runtime(min?: number) {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? ` ${m}m` : ""}` : `${m}m`;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i)); // 1, 0.5 or 0
        return (
          <i key={i} className={fill === 1 ? "on" : fill > 0 ? "half" : undefined}>
            ★
          </i>
        );
      })}
    </span>
  );
}

export default function WallLabel({
  film,
  style,
  lamp,
  leaving,
  onClose,
}: {
  film: Film;
  style: React.CSSProperties;
  lamp: React.CSSProperties;
  leaving: boolean;
  onClose: () => void;
}) {
  const meta = [film.director, film.year, runtime(film.runtime)].filter(Boolean).join(" · ");
  const score = `${Math.floor(film.rating)}${film.rating % 1 ? "½" : ""} out of 5`;

  return (
    <>
      <span className={`wall-lamp${leaving ? " is-leaving" : ""}`} style={lamp} aria-hidden="true" />
      <article
        className={`wall-text${leaving ? " is-leaving" : ""}`}
        style={style}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wall-text-title"
      >
        <button type="button" className="wall-text-back" onClick={onClose} aria-label="Back to the wall" autoFocus>
          ←
        </button>
        <h2 id="wall-text-title">{film.title}</h2>
        <p className="wall-text-meta">{meta}</p>
        <p className="wall-text-score">
          <Stars rating={film.rating} />
          <span>{score}</span>
        </p>
        <p className={`wall-text-review${film.review ? "" : " is-empty"}`}>
          {film.review ?? "Haven't written this one up yet."}
        </p>
        {film.seen && <p className="wall-text-foot">{film.seen}</p>}
      </article>
    </>
  );
}
