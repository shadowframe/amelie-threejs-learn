import type { WorldConfig } from "../world-grid";

export default {
  name: "Kenney park",
  cellSize: 0.8,
  scale: 2.2,
  rotationDegrees: 0,
  skyColor: "#b9dbe8",
  groundColor: "#769369",
  grid: [
    "T...........T",
    "......h......",
    "......#......",
    "..t...#...t..",
    "....#####....",
    "....#...#....",
    "....#.^.#....",
  ],
} satisfies WorldConfig;
