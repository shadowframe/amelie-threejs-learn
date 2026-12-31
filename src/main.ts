import { Scene, WebGLRenderer } from "three";
import { Amelie } from "./amelie";
import { FollowCamera } from "./follow-camera";
import { InputController } from "./input";
import { SuburbanWorld } from "./suburban-world";
import "./style.css";

const scene = new Scene();
const world = new SuburbanWorld(scene, Amelie.collisionRadius);
const amelie = new Amelie(world);
scene.add(amelie.root);
const camera = new FollowCamera(amelie.root, world, window.innerWidth / window.innerHeight);
const input = new InputController();

const renderer = new WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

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

let previousFrameTime: number | undefined;
renderer.setAnimationLoop((time) => {
  const deltaSeconds = previousFrameTime === undefined
    ? 0
    : Math.min((time - previousFrameTime) / 1000, 0.05);
  previousFrameTime = time;

  const controls = input.sample();
  amelie.update(controls, deltaSeconds);
  camera.update(controls, deltaSeconds);
  renderer.render(scene, camera.view);
});
