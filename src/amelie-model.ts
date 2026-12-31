import { AnimationMixer, Box3, LoopOnce, type Group } from "three";
import { createKenneyLoader } from "./kenney-loader";

const colormapUrl = new URL(
  "../assets/kenney_mini-characters/Models/GLB format/Textures/colormap.png",
  import.meta.url,
).href;
const modelUrl = new URL(
  "../assets/kenney_mini-characters/Models/GLB format/character-female-f.glb",
  import.meta.url,
).href;

export type AmelieAnimation = "idle" | "walk" | "sprint" | "jump";

export async function loadAmelieModel(root: Group, jumpDuration: number) {
  const gltf = await createKenneyLoader(colormapUrl).loadAsync(modelUrl);
  const idle = gltf.animations.find((clip) => clip.name === "idle");
  const walk = gltf.animations.find((clip) => clip.name === "walk");
  const sprint = gltf.animations.find((clip) => clip.name === "sprint");
  const jump = gltf.animations.find((clip) => clip.name === "jump");
  if (!idle || !walk || !sprint || !jump) {
    throw new Error("Amelie is missing an idle, walk, sprint, or jump animation clip.");
  }

  const model = gltf.scene;
  model.scale.setScalar(2.2);
  model.position.y -= new Box3().setFromObject(model).min.y;
  root.add(model);

  const mixer = new AnimationMixer(model);
  const actions = {
    idle: mixer.clipAction(idle),
    walk: mixer.clipAction(walk),
    sprint: mixer.clipAction(sprint),
    jump: mixer.clipAction(jump).setLoop(LoopOnce, 1).setDuration(jumpDuration),
  };
  actions.jump.clampWhenFinished = true;
  let active: AmelieAnimation = "idle";
  actions.idle.play();

  return (next: AmelieAnimation, deltaSeconds: number) => {
    if (next !== active) {
      const fadeDuration = next === "jump" || active === "jump"
        ? 0.1
        : next === "sprint" || active === "sprint" ? 0.35 : 0.2;
      actions[next].reset().fadeIn(fadeDuration).play();
      actions[active].fadeOut(fadeDuration);
      active = next;
    }
    mixer.update(deltaSeconds);
  };
}
