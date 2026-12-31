# amelie

A Three.js demo featuring Amelie exploring a Kenney suburban block with keyboard or gamepad controls.

## Run

```bash
npm install
npm run dev
```

Then open the local URL Vite prints in the terminal.

## Build

```bash
npm run build
npm run preview
```

## What's here

| File | Purpose |
| --- | --- |
| `src/main.ts` | Application setup, resize handling, and frame loop |
| `src/input.ts` | Keyboard and gamepad input |
| `src/amelie.ts` | Player movement, sprinting, and jumping |
| `src/amelie-model.ts` | Character model and animation transitions |
| `src/follow-camera.ts` | Camera follow, orbit, and recentering |
| `src/suburban-world.ts` | World setup, asset placement, and obstacle registration |
| `src/city-collision.ts` | Player collision and camera obstruction checks |
| `src/kenney-loader.ts` | Kenney GLB loader with per-pack texture resolution |
| `doc/02_MOVEMENT.md` | Controls and movement behavior |
| `src/counter.ts` | Unused Vite template snippet |

## Stack

- [three](https://threejs.org/) — rendering
- [Vite](https://vite.dev/) — dev server and build
- [TypeScript](https://www.typescriptlang.org/) — source language