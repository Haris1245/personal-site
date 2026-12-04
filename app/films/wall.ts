// The wall is built from pieces cut out of one photo (public/films/wall.jpg) by scripts/cut_wall.py:
// a "bay" per frame, plus stretches of blank wall that hang between the bays.
// Between posters the blank wall is shown closed up (just its middle, CLOSED_GAP wide) so the wall
// looks like the original photo; it opens to full width beside a poster you walk up to.
// Each piece also has a "-foot.jpg": plain wall continuing below it, for tall phone screens.
// All sizes are in pixels of the 1600px-tall source images.

export const WALL_H = 1600;
export const GAP_W = 4000;
export const CLOSED_GAP = 120; // the ceiling divider in gap-1 is exactly this wide

type Bay = { src: string; w: number; frame: { x: number; y: number; w: number; h: number } };

// frame = the inside of the black frame in that bay, where the poster goes
export const BAYS: Bay[] = [
  { src: "/films/bay-1.jpg", w: 624, frame: { x: 81, y: 582, w: 472, h: 676 } },
  { src: "/films/bay-2.jpg", w: 852, frame: { x: 136, y: 582, w: 472, h: 682 } },
  { src: "/films/bay-3.jpg", w: 660, frame: { x: 79, y: 582, w: 472, h: 676 } },
];

// gap-N joins bay N to the next bay (gap-3 wraps from bay 3 back to bay 1)
export const gapAfter = (bay: number) => `/films/gap-${bay + 1}.jpg`;
export const WALL_START = "/films/wall-start.jpg";
export const WALL_END = "/films/wall-end.jpg";

// the wall before the first and after the last poster, when closed up
export const END_GAP = 60;
