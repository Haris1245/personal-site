// Example films and reviews: swap in your own. `rating` is out of 5 (halves allowed).
// `look` picks the poster layout, and `colors` is [background, text, accent].
// Real posters come from TMDB automatically (see tmdb.ts); `poster` overrides it with your own image.

export type Look = "sun" | "frame" | "stack" | "band" | "letter";

export type Film = {
  title: string;
  year: number;
  director: string;
  rating: number;
  look: Look;
  colors: [string, string, string];
  review?: string;
  poster?: string;
  runtime?: number; // minutes; TMDB fills this in
  seen?: string; // optional line at the foot of the wall label, e.g. "Seen 3 times · Last at Cinema Lumière, 2019"
  tmdbId?: number; // pin the exact TMDB film if the title search picks the wrong one
};

export const films: Film[] = [
  { title: "Aftersun", year: 2022, director: "Charlotte Wells", rating: 5, look: "sun", colors: ["#1d6e8c", "#f3efe4", "#ffb347"], review: "A memory you can't hold still. The last shot wrecked me." },
  { title: "Past Lives", year: 2023, director: "Celine Song", rating: 4.5, look: "frame", colors: ["#e9e2d3", "#2a2622", "#b5452f"], review: "Quiet, patient, and about every life you didn't live." },
  { title: "In the Mood for Love", year: 2000, director: "Wong Kar-wai", rating: 5, look: "stack", colors: ["#7a0f16", "#f4d7a1", "#1a0a0a"], review: "Two people refusing to say it, shot like a dream." },
  { title: "Paris, Texas", year: 1984, director: "Wim Wenders", rating: 4.5, look: "band", colors: ["#c9442a", "#1c2a38", "#2f7d6d"], review: "The peep-show monologue is one of the best scenes ever filmed." },
  { title: "Stalker", year: 1979, director: "Andrei Tarkovsky", rating: 5, look: "letter", colors: ["#3b3a2a", "#d7d3b8", "#9aa25a"], review: "Slow on purpose. You come out the other side changed." },
  { title: "The Worst Person in the World", year: 2021, director: "Joachim Trier", rating: 4.5, look: "stack", colors: ["#f2c84b", "#151515", "#e05a3a"], review: "The most honest film about being lost in your twenties." },
  { title: "Blaga's Lessons", year: 2023, director: "Stephan Komandarev", rating: 4, look: "frame", colors: ["#232629", "#e8e6e1", "#c7a25b"], review: "Bulgarian, brutal and completely gripping." },
  { title: "Drive My Car", year: 2021, director: "Ryusuke Hamaguchi", rating: 4.5, look: "sun", colors: ["#b3261e", "#f6efe6", "#1b1b1b"], review: "Three hours that feel like a long, healing drive." },
  { title: "Portrait of a Lady on Fire", year: 2019, director: "Céline Sciamma", rating: 5, look: "letter", colors: ["#0f2a33", "#f0e6d6", "#e8662f"], review: "Every look in it means something. That ending." },
  { title: "Moonlight", year: 2016, director: "Barry Jenkins", rating: 4.5, look: "band", colors: ["#1b2a6b", "#f2f2f2", "#c43b8a"], review: "Three chapters, one life, no wasted frame." },
  { title: "Perfect Days", year: 2023, director: "Wim Wenders", rating: 4.5, look: "sun", colors: ["#dfe7e3", "#1d3b34", "#7cae9d"], review: "Makes cleaning toilets look like a philosophy of life." },
  { title: "Burning", year: 2018, director: "Lee Chang-dong", rating: 4, look: "stack", colors: ["#1a1310", "#ff7a2f", "#ffd08a"], review: "A mystery that keeps burning long after it ends." },
  { title: "Lost in Translation", year: 2003, director: "Sofia Coppola", rating: 4, look: "frame", colors: ["#f3c6cf", "#2b2b33", "#3a4f8f"], review: "Loneliness in a beautiful city. Still don't know what he whispered." },
  { title: "Mulholland Drive", year: 2001, director: "David Lynch", rating: 4.5, look: "letter", colors: ["#0a0a12", "#d9d4ff", "#3a49ff"], review: "Don't try to solve it. Just let it happen to you." },
  { title: "Columbus", year: 2017, director: "Kogonada", rating: 4, look: "band", colors: ["#e6e1d6", "#2d2d2d", "#6f8f5f"], review: "Architecture as a way of grieving. Gorgeous." },
  { title: "Fallen Angels", year: 1995, director: "Wong Kar-wai", rating: 4.5, look: "stack", colors: ["#0c1b14", "#f0e04a", "#e23d4f"], review: "Neon, motorbikes and loneliness at 2am." },
  { title: "Anatomy of a Fall", year: 2023, director: "Justine Triet", rating: 4, look: "frame", colors: ["#f1efe9", "#111111", "#c22222"], review: "The courtroom drama that's really about a marriage." },
  { title: "Taxi Driver", year: 1976, director: "Martin Scorsese", rating: 4.5, look: "sun", colors: ["#f2c230", "#141414", "#c32b1e"], review: "Still unsettling. New York as a fever." },
];
