import { Scene, WebGLRenderer } from "three";
import { Amelie } from "./amelie";
import { BeeFlyby } from "./bee-flyby";
import { createControlsOverlay } from "./controls-overlay";
import { FollowCamera } from "./follow-camera";
import { InputController } from "./input";
import { TouchControls } from "./touch-controls";
import { SuburbanWorld } from "./suburban-world";
import worldConfig from "./worlds/suburb";
import "./style.css";

const scene = new Scene();
const world = new SuburbanWorld(scene, worldConfig, Amelie.collisionRadius);
const amelie = new Amelie(world);
scene.add(amelie.root);
const camera = new FollowCamera(amelie.root, world, window.innerWidth / window.innerHeight);
const beeFlyby = new BeeFlyby(scene, amelie.root);
const input = new InputController();

const renderer = new WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

let toggleMenu = () => {};
const touchControls = new TouchControls(input, () => toggleMenu());
const controlsMenu = createControlsOverlay(touchControls, (open) => input.setMenuOpen(open));
toggleMenu = controlsMenu.toggle;

window.addEventListener("resize", () => {
  camera.resize(window.innerWidth / window.innerHeight);
  renderer.setSize(window.innerWidth, window.innerHeight);
});

void amelie.load().catch((error: unknown) => {
  console.error("Could not load Amelie and her animations.", error);
});
void world.load().catch((error: unknown) => {
  console.error("Could not load the suburban test block.", error);
});
void beeFlyby.load().catch((error: unknown) => {
  console.error("Could not load the opening bee flyby.", error);
});

let previousFrameTime: number | undefined;
renderer.setAnimationLoop((time) => {
  const deltaSeconds = previousFrameTime === undefined
    ? 0
    : Math.min((time - previousFrameTime) / 1000, 0.05);
  previousFrameTime = time;

  controlsMenu.updateGamepad();
  const controls = input.sample();
  amelie.update(controls, deltaSeconds);
  beeFlyby.update(deltaSeconds);
  camera.update(controls, deltaSeconds);
  renderer.render(scene, camera.view);
});
