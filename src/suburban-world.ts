import {
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector3,
  type Object3D,
  type Scene,
} from "three";
import { createCityCollision, type CityCollision } from "./city-collision";
import { createKenneyLoader } from "./kenney-loader";

const colormapUrl = new URL(
  "../assets/kenney_city-kit-suburban_20/Models/GLB format/Textures/colormap.png",
  import.meta.url,
).href;
const assets = {
  houseSmall: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/building-type-a.glb",
    import.meta.url,
  ).href,
  houseLarge: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/building-type-t.glb",
    import.meta.url,
  ).href,
  pathLong: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/path-long.glb",
    import.meta.url,
  ).href,
  pathShort: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/path-short.glb",
    import.meta.url,
  ).href,
  treeSmall: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/tree-small.glb",
    import.meta.url,
  ).href,
  treeLarge: new URL(
    "../assets/kenney_city-kit-suburban_20/Models/GLB format/tree-large.glb",
    import.meta.url,
  ).href,
};

const cityYaw = Math.atan2(3, 4);
const cityScale = 2.2;
const houseScale = 4;
const pathScale = 4;
const treeScale = 4;
const houseFrontZ = -5.3;

export class SuburbanWorld {
  readonly spawnYaw = cityYaw - Math.PI;
  private readonly block = new Group();
  private readonly collision: CityCollision;
  private loaded = false;

  constructor(scene: Scene, playerRadius: number) {
    scene.background = new Color("#b7d2e2");
    const ground = new Mesh(
      new PlaneGeometry(100, 100),
      new MeshStandardMaterial({ color: "#6d855f", roughness: 1 }),
    );
    ground.name = "Suburban grass";
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    scene.add(ground);
    scene.add(new AmbientLight(0xffffff, 1.5));
    const light = new DirectionalLight(0xffffff, 3);
    light.position.set(3, 5, 2);
    scene.add(light);

    this.block.name = "Kenney suburban test block";
    this.block.scale.setScalar(cityScale);
    this.block.rotation.y = cityYaw;
    scene.add(this.block);
    this.block.updateMatrixWorld();
    this.collision = createCityCollision(this.block.matrixWorld, playerRadius);
  }

  get ready() {
    return this.loaded;
  }

  movePlayer(position: Vector3, displacement: Vector3) {
    return this.collision.movePlayer(position, displacement);
  }

  cameraFraction(target: Vector3, cameraPosition: Vector3) {
    return this.collision.cameraFraction(target, cameraPosition);
  }

  async load() {
    const loader = createKenneyLoader(colormapUrl);
    const [houseSmall, houseLarge, pathLong, pathShort, treeSmall, treeLarge] =
      await Promise.all([
        loader.loadAsync(assets.houseSmall),
        loader.loadAsync(assets.houseLarge),
        loader.loadAsync(assets.pathLong),
        loader.loadAsync(assets.pathShort),
        loader.loadAsync(assets.treeSmall),
        loader.loadAsync(assets.treeLarge),
      ]);

    this.addHouse(houseSmall.scene, -3.1);
    this.addHouse(houseLarge.scene, 3.1);
    for (const x of [-3.1, 3.1]) {
      this.addModel(pathShort.scene, x, houseFrontZ + 0.4, pathScale);
      for (const offset of [1.6, 3.2, 4.8]) {
        this.addModel(pathLong.scene, x, houseFrontZ + offset, pathScale);
      }
    }
    for (let segment = 0; segment < 4; segment += 1) {
      this.addModel(
        pathLong.scene,
        -2.4 + segment * 1.6,
        houseFrontZ + 5.6,
        pathScale,
        Math.PI / 2,
      );
    }

    this.addTree(treeLarge.scene, -6.2, -7.7);
    this.addTree(treeLarge.scene, 6.2, -7.7);
    this.addTree(treeSmall.scene, -6.2, -4.8);
    this.addTree(treeSmall.scene, 6.2, -4.8);
    this.loaded = true;
  }

  private addModel(source: Object3D, x: number, z: number, scale: number, yaw = 0) {
    const instance = source.clone(true);
    instance.position.set(x, 0, z);
    instance.rotation.y = yaw;
    instance.scale.setScalar(scale);
    this.block.add(instance);
  }

  private addHouse(source: Object3D, x: number) {
    const instance = source.clone(true);
    instance.scale.setScalar(houseScale);
    const bounds = new Box3().setFromObject(instance);
    instance.position.set(x, 0, houseFrontZ - bounds.max.z);
    this.collision.addObstacle(bounds.translate(instance.position), true);
    this.block.add(instance);
  }

  private addTree(source: Object3D, x: number, z: number) {
    this.addModel(source, x, z, treeScale);
    // Both Kenney trees have the same trunk base, about 0.054 units wide.
    const halfTrunk = 0.027 * treeScale;
    this.collision.addObstacle(
      new Box3(
        new Vector3(x - halfTrunk, 0, z - halfTrunk),
        new Vector3(x + halfTrunk, 0, z + halfTrunk),
      ),
    );
  }
}
