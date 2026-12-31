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
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const sideMaterial = new THREE.MeshStandardMaterial({
  color: "#cdd6f4",
  roughness: 0.3,
  metalness: 0.2,
});
const frontMaterial = new THREE.MeshStandardMaterial({
  color: "#cba6f7",
  roughness: 0.3,
  metalness: 0.2,
});
const materials = [
  sideMaterial,
  sideMaterial,
  sideMaterial,
  sideMaterial,
  frontMaterial,
  sideMaterial,
];

const cube = new THREE.Mesh(geometry, materials);
scene.add(cube);

const grid = new THREE.GridHelper(20, 20, "#585b70", "#313244");
grid.position.y = -0.75;
scene.add(grid);

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(3, 5, 2);
scene.add(light);

const pressedKeys = new Set<string>();
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d"].includes(key)) {
    pressedKeys.add(key);
  }
});
window.addEventListener("keyup", (event) => {
  pressedKeys.delete(event.key.toLowerCase());
});
window.addEventListener("blur", () => {
  pressedKeys.clear();
});

const movement = new THREE.Vector3();
const movementSpeed = 3;
const turnSpeed = 2.5;
let previousFrameTime: number | undefined;

renderer.setAnimationLoop((time) => {
  const deltaSeconds =
    previousFrameTime === undefined
      ? 0
      : Math.min((time - previousFrameTime) / 1000, 0.05);
  previousFrameTime = time;

  const forwardInput =
    Number(pressedKeys.has("w")) - Number(pressedKeys.has("s"));
  const turnInput =
    Number(pressedKeys.has("a")) - Number(pressedKeys.has("d"));

  cube.rotation.y += turnInput * turnSpeed * deltaSeconds;
  if (forwardInput !== 0) {
    movement
      .set(Math.sin(cube.rotation.y), 0, Math.cos(cube.rotation.y))
      .multiplyScalar(forwardInput * movementSpeed * deltaSeconds);
    cube.position.add(movement);
  }

  renderer.render(scene, camera);
});
