# amelie

A small Three.js demo: a WASD-controlled cube with a purple front face, rendered with Vite and TypeScript.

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
| `src/main.ts` | Scene, camera, renderer, cube, grid, lights |
| `doc/02_MOVEMENT.md` | WASD turning and walking behavior |
| `src/counter.ts` | Unused Vite template snippet |

## Stack

- [three](https://threejs.org/) — rendering
- [Vite](https://vite.dev/) — dev server and build
- [TypeScript](https://www.typescriptlang.org/) — source language