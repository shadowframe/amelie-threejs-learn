import { AnimationMixer, Group, MathUtils, Vector3, type Object3D, type Scene } from "three";
import { createKenneyLoader } from "./kenney-loader";

const colormapUrl = new URL(
  "../assets/kenney_cube-pets_3.0/Models/GLB format/Textures/colormap.png",
  import.meta.url,
).href;
const beeUrl = new URL(
  "../assets/kenney_cube-pets_3.0/Models/GLB format/animal-bee.glb",
  import.meta.url,
).href;
const flybyDuration = 4.5;

export class BeeFlyby {
  private readonly scene: Scene;
  private readonly start: Vector3;
  private readonly right = new Vector3();
  private readonly forward = new Vector3();
  private bee?: Object3D;
  private mixer?: AnimationMixer;
  private elapsed = 0;

  constructor(scene: Scene, target: Object3D) {
    this.scene = scene;
    this.start = target.position.clone();
    this.forward.set(Math.sin(target.rotation.y), 0, Math.cos(target.rotation.y));
    this.right.set(Math.cos(target.rotation.y), 0, -Math.sin(target.rotation.y));
  }

  async load() {
    const gltf = await createKenneyLoader(colormapUrl).loadAsync(beeUrl);
    const bee = new Group();
    bee.add(gltf.scene);
    bee.scale.setScalar(0.7);
    this.scene.add(bee);
    this.bee = bee;

    this.mixer = new AnimationMixer(bee);
    const hover = gltf.animations.find((clip) => clip.name === "hover");
    if (hover) this.mixer.clipAction(hover).play();
    this.updatePose();
  }

  update(deltaSeconds: number) {
    if (!this.bee) return;
    this.elapsed = Math.min(this.elapsed + deltaSeconds, flybyDuration);
    this.mixer?.update(deltaSeconds);
    this.updatePose();
    if (this.elapsed >= flybyDuration) this.scene.remove(this.bee);
  }

  private updatePose() {
    if (!this.bee) return;
    const t = this.elapsed / flybyDuration;
    const lateral = MathUtils.lerp(-4, 4, t);
    const forward = 2.5 + Math.sin(t * Math.PI) * 0.7;
    this.bee.position.copy(this.start)
      .addScaledVector(this.right, lateral)
      .addScaledVector(this.forward, forward);
    this.bee.position.y += 2.1 + Math.sin(t * Math.PI * 4) * 0.12;
    this.bee.rotation.y = Math.atan2(this.right.x, this.right.z);
  }
}
