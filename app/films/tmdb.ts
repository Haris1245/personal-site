import { cacheLife } from "next/cache";

// Looks up a film's real poster and runtime on The Movie Database (TMDB).
// Set TMDB_READ_TOKEN (the "API Read Access Token") or TMDB_API_KEY in .env.local.
// Without either, nothing is returned and the designed poster is used instead.
//
// Pass `tmdbId` (the number in a themoviedb.org/movie/<id> URL) to pin the exact film;
// otherwise it searches by title + year and picks the closest match.

type Movie = { id: number; title: string; original_title: string; release_date?: string; poster_path?: string | null; runtime?: number };

const POSTER_SIZE = "w780"; // the frames are ~30vh wide, so this stays sharp on retina screens

function auth() {
  const token = process.env.TMDB_READ_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) return null;
  return { token, key };
}

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  const a = auth();
  if (!a) return null;
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (!a.token && a.key) url.searchParams.set("api_key", a.key);
  try {
    const res = await fetch(url, {
      headers: a.token ? { Authorization: `Bearer ${a.token}`, accept: "application/json" } : { accept: "application/json" },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

function pick(results: Movie[], title: string, year: number): Movie | undefined {
  const withPoster = results.filter((r) => r.poster_path);
  const yearOf = (r: Movie) => Number(r.release_date?.slice(0, 4));
  const sameTitle = (r: Movie) => norm(r.title) === norm(title) || norm(r.original_title) === norm(title);
  return (
    withPoster.find((r) => sameTitle(r) && Math.abs(yearOf(r) - year) <= 1) ??
    withPoster.find(sameTitle) ??
    withPoster.find((r) => Math.abs(yearOf(r) - year) <= 1) ??
    withPoster[0]
  );
}

export type TmdbFilm = { poster?: string; runtime?: number };

export async function getTmdbFilm(title: string, year: number, tmdbId?: number): Promise<TmdbFilm> {
  "use cache";
  cacheLife("weeks");

  let id = tmdbId;
  if (!id) {
    // search with the year first (precise), then without it (festival vs. release year can differ)
    const byYear = await tmdb<{ results?: Movie[] }>("/search/movie", { query: title, year: String(year) });
    let match = pick(byYear?.results ?? [], title, year);
    if (!match) {
      const any = await tmdb<{ results?: Movie[] }>("/search/movie", { query: title });
      match = pick(any?.results ?? [], title, year);
    }
    id = match?.id;
  }
  if (!id) return {};

  // the details call has the runtime, which search results don't
  const movie = await tmdb<Movie>(`/movie/${id}`);
  return {
    poster: movie?.poster_path ? `https://image.tmdb.org/t/p/${POSTER_SIZE}${movie.poster_path}` : undefined,
    runtime: movie?.runtime || undefined,
  };
}
