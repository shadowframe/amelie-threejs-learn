# Three.js Entwicklungsumgebung unter Windows

## Voraussetzungen

- Windows Terminal
- Git Bash / UCRT64
- Node.js und npm
- Neovim mit LazyVim
- Ollama
- Oh My Pi (OMP)
- Optional: OpenAI Codex CLI

## 1. Three.js-Projekt erstellen

Alle Befehle werden in Git Bash ausgeführt.

```bash
mkdir -p ~/Projekte/ThreeJS
cd ~/Projekte/ThreeJS

npm create vite@latest game -- --template vanilla-ts
```

Bei der Abfrage nach Vite DevTools mit Yes bestätigen,
sofern diese Option angeboten wird.

## 2. Abhängigkeiten installieren

```bash
cd game

npm install
npm install three
npm install -D @types/three
npm install -D prettier
npm install -D @playwright/test

npm install lil-gui stats.js
npm install -D @types/stats.js

npx playwright install chromium
```

### Übersicht der Komponenten

| Paket         | Funktion                           |
| ------------- | ---------------------------------- |
| Three.js      | 3D-Rendering                       |
| Vite          | Entwicklungsserver und Live-Reload |
| TypeScript    | Typsicherheit                      |
| @types/three  | Autovervollständigung              |
| Prettier      | Codeformatierung                   |
| Playwright    | Automatisierte Browser-Tests       |
| lil-gui       | Interaktive Parametersteuerung     |
| stats.js      | FPS- und Performance-Anzeige       |
| Vite DevTools | Analyse des Entwicklungsservers    |

## 3. Erste 3D-Szene erstellen

Projekt in Neovim öffnen:

```bash
nvim .
```

Mit Space + e den Dateibaum öffnen.

### Datei: src/main.ts

Den vorhandenen Inhalt vollständig ersetzen:

```typescript
import * as THREE from "three";
import "./style.css";

const scene = new THREE.Scene();
scene.background = new THREE.Color("#1e1e2e");

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);

camera.position.set(3, 2, 4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry(1, 1, 1);

const material = new THREE.MeshStandardMaterial({
  color: "#cba6f7",
  roughness: 0.3,
  metalness: 0.2,
});

const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

const grid = new THREE.GridHelper(20, 20, "#585b70", "#313244");

grid.position.y = -0.75;
scene.add(grid);

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const light = new THREE.DirectionalLight(0xffffff, 3);

light.position.set(3, 5, 2);
scene.add(light);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop(() => {
  cube.rotation.x += 0.005;
  cube.rotation.y += 0.01;

  renderer.render(scene, camera);
});
```

### Datei: src/style.css

```css
body {
  margin: 0;
  overflow: hidden;
  background: #1e1e2e;
}

canvas {
  display: block;
}
```

Die Szene verwendet das Catppuccin-Mocha-Farbschema.

## 4. Entwicklungsserver starten

Einen zweiten Tab in Windows Terminal öffnen.

```bash
cd ~/Projekte/ThreeJS/game
npm run dev
```

Anschließend im Browser öffnen:

http://localhost:5173

Änderungen am Quellcode werden automatisch durch
Vite im Browser aktualisiert.

### Weitere Vite-Befehle

```bash
# Entwicklungsserver starten
npm run dev

# Produktionsversion erstellen
npm run build

# Produktionsversion lokal testen
npm run preview
```

Die fertige Produktionsversion befindet sich
nach dem Build im Verzeichnis dist/.

## 5. KI-Coding-Agenten starten

### Oh My Pi

```bash
cd ~/Projekte/ThreeJS/game
omp
```

### OMP mit Ollama

```bash
ollama launch omp
```

### OpenAI Codex

```bash
cd ~/Projekte/ThreeJS/game
codex
```

### Lokale KI-Modelle

Hardware:

- NVIDIA RTX 4060 Mobile
- 8 GB VRAM
- 32 GB RAM
- Intel CPU

Als Startmodell:

```bash
ollama pull qwen3.5:9b
```

Alternatives Coding-Modell:

```bash
ollama pull qwen2.5-coder:7b
```

GPU- und RAM-Auslastung überprüfen:

```bash
ollama ps
```

Die verfügbaren Modelle anzeigen:

```bash
ollama list
```

## 6. Git-Repository initialisieren

```bash
git init
git add .
git commit -m "Initial Three.js project"
```

### Weitere Git-Befehle

```bash
git status
git diff
git log --oneline
```

Änderungen speichern:

```bash
git add .
git commit -m "Update game"
```

Git-Oberfläche öffnen:

```bash
lazygit
```

## 7. Entwicklungsworkflow

Windows Terminal mit mehreren Tabs verwenden.

### Tab 1: Neovim

```bash
cd ~/Projekte/ThreeJS/game
nvim .
```

### Tab 2: Vite

```bash
cd ~/Projekte/ThreeJS/game
npm run dev
```

### Tab 3: Lokale KI

```bash
cd ~/Projekte/ThreeJS/game
omp
```

### Tab 4: Cloud-KI

```bash
cd ~/Projekte/ThreeJS/game
codex
```

### Browser

http://localhost:5173

### Architektur

```mermaid
flowchart TD
    A[Windows Terminal]
    A --> B[Neovim / LazyVim]
    A --> C[Vite]
    A --> D[OMP]
    A --> E[Codex CLI]

    D --> F[Ollama]
    F --> G[Lokales LLM]

    B --> H[Three.js Projekt]
    D --> H
    E --> H
    C --> H

    C --> I[Browser Live-Vorschau]
    H --> J[Git / GitHub]
    J --> K[GitHub Pages]
```

### LazyVim Tastenkombinationen

Space ist die Leader-Taste.

| Taste        | Funktion                |
| ------------ | ----------------------- |
| Space e      | Dateibaum               |
| Space f f    | Dateien suchen          |
| Space s g    | Projekt durchsuchen     |
| Space g g    | LazyGit                 |
| Space c f    | Code formatieren        |
| Space c a    | Code Actions            |
| gd           | Zur Definition springen |
| gr           | Referenzen anzeigen     |
| K            | API-Dokumentation       |
| Ctrl + /     | Terminal                |
| :Lazy        | Plugin-Verwaltung       |
| :LazyExtras  | Erweiterungen           |
| :Mason       | Language Server         |
| :checkhealth | Systemdiagnose          |

### Empfohlene LazyVim Extras

- lang.typescript
- lang.json
- lang.markdown
- lang.tailwind
- linting.eslint
- formatting.prettier
- dap.core (optional)

### Zusätzliche Language Server

In Neovim:

```vim
:MasonInstall html-lsp css-lsp glsl_analyzer
```

Hinweis: Die Installation eines Language Servers
über Mason bedeutet nicht automatisch, dass dieser
bereits vollständig konfiguriert ist.

## 8. Git Bash Befehlsreferenz

| PowerShell                   | Git Bash      |
| ---------------------------- | ------------- |
| New-Item -ItemType Directory | mkdir -p      |
| Get-ChildItem                | ls -la        |
| Remove-Item                  | rm            |
| Copy-Item                    | cp            |
| Move-Item                    | mv            |
| Get-Content                  | cat / bat     |
| $env:LOCALAPPDATA            | $LOCALAPPDATA |
| Get-Location                 | pwd           |
| Clear-Host                   | clear         |

### Weitere nützliche Befehle

```bash
# Aktuelles Verzeichnis
pwd

# Verzeichnisinhalt
ls -la

# Verzeichnisbaum
tree

# Datei suchen
fd main.ts

# Quellcode durchsuchen
rg "THREE"

# Farbige Dateiausgabe
bat src/main.ts

# Neovim starten
nvim .

# Benutzerverzeichnis
cd ~

# Eine Ebene zurück
cd ..

# Terminal leeren
clear
```

---

## Weiterführende Dokumentation

- Three.js: https://threejs.org/docs/
- Three.js Beispiele: https://threejs.org/examples/
- Vite: https://vite.dev/
- TypeScript: https://www.typescriptlang.org/
- LazyVim: https://www.lazyvim.org/
- Ollama: https://ollama.com/
- Playwright: https://playwright.dev/
- lil-gui: https://lil-gui.georgealways.com/
- Catppuccin: https://catppuccin.com/

## Ziel

Eine vollständige, native Windows-Entwicklungsumgebung
für KI-gestützte 3D-Spieleentwicklung mit:

- Three.js
- TypeScript
- WebGL
- Neovim
- Lokalen Sprachmodellen
- Cloud-Coding-Agenten
- Automatisierten Browser-Tests
- Git-Versionsverwaltung
- GitHub-Pages-Deployment
- Catppuccin-Mocha-Design

Ohne WSL, ohne VS Code und ohne zusätzliche Lizenzkosten
für die grundlegenden Entwicklungswerkzeuge.
