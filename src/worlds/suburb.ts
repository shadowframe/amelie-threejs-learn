import type { WorldConfig } from "../world-grid";

export default {
  name: "Kenney suburban test block",
  cellSize: 0.8,
  scale: 2.2,
  rotationDegrees: 36.87,
  skyColor: "#b7d2e2",
  groundColor: "#6d855f",

  // . grass   h small house   H large house   t/T small/large tree
  // # path    ^ > v < start and facing direction
  grid: [
    "T...............T",
    ".................",
    ".................",
    "....h.......H....",
    "t...#.......#...t",
    "....#.......#....",
    "....#########....",
    "........^........",
  ],
} satisfies WorldConfig;
