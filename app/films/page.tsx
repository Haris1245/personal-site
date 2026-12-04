import type { Metadata } from "next";
import { Anton, Instrument_Serif } from "next/font/google";
import { films } from "./films";
import { getTmdbFilm } from "./tmdb";
import FilmWall from "./FilmWall";
import HallBack from "../components/HallBack";
import Fresh from "../components/Fresh";
import "../components/door-hall.css";
import "./films.css";

export const metadata: Metadata = { title: "Films · Haris" };

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });

export default async function FilmsPage() {
  const withPosters = await Promise.all(
    films.map(async (f) => {
      const tmdb = await getTmdbFilm(f.title, f.year, f.tmdbId);
      return { ...f, poster: f.poster ?? tmdb.poster, runtime: f.runtime ?? tmdb.runtime };
    }),
  );
  const fromTmdb = withPosters.some((f, i) => (f.poster && !films[i].poster) || (f.runtime && !films[i].runtime));

  return (
    <main className={`cinema ${anton.variable} ${serif.variable}`}>
      <Fresh>
        <HallBack room="films" />
        <FilmWall films={withPosters} />
      </Fresh>
      {fromTmdb && (
        <p className="tmdb-credit">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      )}
    </main>
  );
}
