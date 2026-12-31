export interface WorldConfig {
  name: string;
  cellSize: number;
  scale: number;
  rotationDegrees: number;
  skyColor: string;
  groundColor: string;
  grid: readonly string[];
}

const propTiles = {
  h: "houseSmall",
  H: "houseLarge",
  t: "treeSmall",
  T: "treeLarge",
} as const;

const spawnDirections = {
  "^": -Math.PI,
  ">": Math.PI / 2,
  v: 0,
  "<": -Math.PI / 2,
} as const;

type PropKind = (typeof propTiles)[keyof typeof propTiles];
type TileKind = PropKind | "pathVertical" | "pathHorizontal" | "pathJunction";

export interface WorldTile {
  column: number;
  row: number;
  kind: TileKind;
}

export interface WorldGrid {
  width: number;
  height: number;
  spawn: { column: number; row: number; yaw: number };
  tiles: WorldTile[];
}

function pathKind(grid: readonly string[], column: number, row: number): TileKind {
  const horizontal = grid[row][column - 1] === "#" || grid[row][column + 1] === "#";
  const above = grid[row - 1]?.[column];
  const vertical = above === "#" || above === "h" || above === "H" || grid[row + 1]?.[column] === "#";
  if (horizontal && vertical) return "pathJunction";
  return horizontal ? "pathHorizontal" : "pathVertical";
}

export function parseWorldGrid(grid: readonly string[]): WorldGrid {
  const width = grid[0]?.length ?? 0;
  if (width === 0) throw new Error("World grid must not be empty.");

  const tiles: WorldTile[] = [];
  let spawn: WorldGrid["spawn"] | undefined;
  for (const [row, line] of grid.entries()) {
    if (line.length !== width) {
      throw new Error(`World grid row ${row + 1} must have ${width} cells.`);
    }
    for (let column = 0; column < width; column += 1) {
      const symbol = line[column];
      switch (symbol) {
        case ".":
          break;
        case "^": case ">": case "v": case "<":
          if (spawn) throw new Error("World grid must contain exactly one spawn arrow.");
          spawn = { column, row, yaw: spawnDirections[symbol] };
          break;
        case "#":
          tiles.push({ column, row, kind: pathKind(grid, column, row) });
          break;
        case "h": case "H": case "t": case "T":
          tiles.push({ column, row, kind: propTiles[symbol] });
          break;
        default:
          throw new Error(`Unknown world tile ${JSON.stringify(symbol)} at row ${row + 1}, column ${column + 1}.`);
      }
    }
  }
  if (!spawn) throw new Error("World grid must contain a spawn arrow (^, >, v, or <).");
  return { width, height: grid.length, spawn, tiles };
}
