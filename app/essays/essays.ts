// The manuscripts on the desk. Each one is a typed title page on the desk and opens at /essays/<slug>.
//
// PLACEHOLDERS: these titles, notes and bodies only exist to lay out the desk. Replace them with real essays.
//
// Photos on the desk (all public domain / CC0, from Wikimedia Commons):
//   desk.jpg        "Wood table large" scan of a real table, Poly Haven (CC0), darkened
//   paper.jpg       fibre from "Old Paper texture.jpg" (public domain); input to scripts/make_paper.py
//   sheet-*.webp, card.webp, reading.webp
//                   handled paper made by scripts/make_paper.py from "Crumpled Paper.png" (CC0) + paper.jpg
//   stamp-1935.webp "Stamps of Bulgaria,1935-Balkan Cup.jpg" (public domain)

export type Theme = "freedom" | "merit" | "mobility" | "institutions";

export type Essay = {
  slug: string;
  title: string;
  date: string; // ISO, e.g. "2026-10-02"
  theme: Theme;
  note?: string; // pencilled in the margin of the title page
  body: string[]; // paragraphs
};

const placeholder = [
  "This is a placeholder. The essay itself goes here, one paragraph per entry in the body list.",
  "The reading page is a single sheet of paper on the desk: the title typed at the top, the text set for reading underneath. Nothing moves and nothing is timed, so you can read the whole page the moment it opens.",
];

export const essays: Essay[] = [
  {
    slug: "the-ladder",
    title: "The Ladder and the People Who Pull It Up",
    date: "2026-10-02",
    theme: "mobility",
    note: "start here",
    body: placeholder,
  },
  {
    slug: "merit-is-not-a-dirty-word",
    title: "Merit Is Not a Dirty Word",
    date: "2026-08-19",
    theme: "merit",
    body: placeholder,
  },
  {
    slug: "institutions-are-boring",
    title: "Institutions Are Boring. That's the Point.",
    date: "2026-06-30",
    theme: "institutions",
    note: "needs a rewrite",
    body: placeholder,
  },
  {
    slug: "freedom-on-a-salary",
    title: "Freedom on a Bulgarian Salary",
    date: "2026-05-11",
    theme: "freedom",
    body: placeholder,
  },
];

export const byDate = [...essays].sort((a, b) => b.date.localeCompare(a.date));

const WPM = 230;
export function minutes(e: Essay) {
  const words = e.body.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / WPM));
}

export function typedDate(iso: string) {
  return new Date(iso + "T12:00:00Z")
    .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .toUpperCase();
}
