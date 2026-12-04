import type { Metadata } from "next";
import Link from "next/link";
import { Reenie_Beanie } from "next/font/google";
import { byDate, minutes, typedDate } from "./essays";
import HallBack from "../components/HallBack";
import InkFilters from "./InkFilters";
import Fresh from "../components/Fresh";
import "../components/door-hall.css";
import "./study.css";

export const metadata: Metadata = { title: "Essays · Haris" };

// the same scratchy pencil as the notes beside the doors in the hall
const pencil = Reenie_Beanie({ weight: "400", subsets: ["latin"], variable: "--font-pencil" });

// Each manuscript sits a little crooked, the way paper lands when you drop it on a desk.
const TILT = [-1.6, 1.1, -0.6, 1.8, -1.2, 0.7];
// sheet-1..4.webp: handled typing paper (folds, faint creases, a dog-ear), made by scripts/make_paper.py
const SHEETS = 4;

// Behind the walnut door: a real wooden desk, seen from above. Every essay is a typed title page
// lying on it; the only other thing on the desk is a 1935 Bulgarian stamp.
export default function EssaysPage() {
  return (
    <main className={`study ${pencil.variable}`}>
      <Fresh>
        <HallBack room="essays" />
        <div className="desk">
          <InkFilters />
          <div className="desk-surface">
            <div className="desk-inner">
              <header className="card">
                <img className="obj obj-stamp" src="/essays/stamp-1935.webp" alt="" aria-hidden="true" />
                <h1>Essays</h1>
                <p>On freedom, merit, social mobility and the institutions that make them possible.</p>
              </header>

              <ol className="pile">
                {byDate.map((e, i) => (
                  <li
                    key={e.slug}
                    style={
                      {
                        "--tilt": `${TILT[i % TILT.length]}deg`,
                        "--sheet": `url("/essays/sheet-${(i % SHEETS) + 1}.webp")`,
                      } as React.CSSProperties
                    }
                  >
                    <Link href={`/essays/${e.slug}`} className="sheet manuscript">
                      <span className={`ink-stamp ink-${e.theme}`}>{e.theme}</span>
                      <h2>{e.title}</h2>
                      <p className="typed-meta">
                        {typedDate(e.date)} · {minutes(e)} MIN
                      </p>
                      <p className="typed-by">by Haris</p>
                      {e.note && <span className="pencil-note">{e.note}</span>}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Fresh>
    </main>
  );
}
