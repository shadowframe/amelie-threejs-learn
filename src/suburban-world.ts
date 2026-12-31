import {
  AmbientLight,
  Box3,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector3,
  type Object3D,
  type Scene,
} from "three";
import { createCityCollision, type CityCollision } from "./city-collision";
import { createKenneyLoader } from "./kenney-loader";
import { parseWorldGrid, type WorldConfig, type WorldGrid, type WorldTile } from "./world-grid";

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
  path: new URL(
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

const houseScale = 4;
const treeScale = 4;
const pathModelWidth = 0.2;
const pathModelHeight = 0.01;
type ModelAsset = keyof typeof assets;

const modelForTile = {
  houseSmall: "houseSmall",
  houseLarge: "houseLarge",
  treeSmall: "treeSmall",
  treeLarge: "treeLarge",
  pathVertical: "path",
  pathHorizontal: "path",
} as const satisfies Record<Exclude<WorldTile["kind"], "pathJunction">, ModelAsset>;

export class SuburbanWorld {
  readonly spawnYaw: number;
  private readonly block = new Group();
  private readonly collision: CityCollision;
  private readonly layout: WorldGrid;
  private readonly cellSize: number;
  private loaded = false;

  constructor(scene: Scene, config: WorldConfig, playerRadius: number) {
    if (
      !Number.isFinite(config.cellSize) || config.cellSize <= 0 ||
      !Number.isFinite(config.scale) || config.scale <= 0
    ) {
      throw new Error("World cell size and scale must be positive finite numbers.");
    }
    const layout = parseWorldGrid(config.grid);
    const cityYaw = MathUtils.degToRad(config.rotationDegrees);
    this.layout = layout;
    this.cellSize = config.cellSize;
    this.spawnYaw = cityYaw + layout.spawn.yaw;

    const halfGrid = Math.max(
      layout.spawn.column,
      layout.width - 1 - layout.spawn.column,
      layout.spawn.row,
      layout.height - 1 - layout.spawn.row,
    );
    const groundSize = Math.max(100, 2 * config.scale * (halfGrid * this.cellSize + 6));
    scene.background = new Color(config.skyColor);
    const ground = new Mesh(
      new PlaneGeometry(groundSize, groundSize),
      new MeshStandardMaterial({ color: config.groundColor, roughness: 1 }),
    );
    ground.name = "Suburban grass";
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    scene.add(ground);
    scene.add(new AmbientLight(0xffffff, 1.5));
    const light = new DirectionalLight(0xffffff, 3);
    light.position.set(3, 5, 2);
    scene.add(light);

    this.block.name = config.name;
    this.block.scale.setScalar(config.scale);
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
    const requests = new Map<ModelAsset, Promise<Object3D>>();
    const { tiles, spawn } = this.layout;
    for (const { kind } of tiles) {
      if (kind === "pathJunction") continue;
      const asset = modelForTile[kind];
      if (!requests.has(asset)) {
        requests.set(asset, loader.loadAsync(assets[asset]).then((gltf) => gltf.scene));
      }
    }
    const models = new Map(
      await Promise.all(Array.from(requests, async ([asset, source]) => [asset, await source] as const)),
    );

    const pathScale = this.cellSize / pathModelWidth;
    let junction: Mesh | undefined;
    for (const { column, row, kind } of tiles) {
      const x = (column - spawn.column) * this.cellSize;
      const z = (row - spawn.row) * this.cellSize;
      if (kind === "pathJunction") {
        junction ??= this.createJunction(pathScale);
        this.addModel(junction, x, z, 1);
        continue;
      }

      // Every non-junction tile's model was loaded above.
      const source = models.get(modelForTile[kind])!;
      switch (kind) {
        case "houseSmall":
        case "houseLarge":
          this.addHouse(source, x, z + this.cellSize / 2);
          break;
        case "treeSmall":
        case "treeLarge":
          this.addTree(source, x, z);
          break;
        case "pathVertical":
        case "pathHorizontal":
          this.addModel(source, x, z, pathScale, kind === "pathHorizontal" ? Math.PI / 2 : 0);
          break;
      }
    }
    this.loaded = true;
  }

  private createJunction(pathScale: number) {
    const height = pathScale * pathModelHeight;
    return new Mesh(
      new BoxGeometry(this.cellSize, height, this.cellSize).translate(0, height / 2, 0),
      new MeshStandardMaterial({ color: "#787d95" }),
    );
  }

  private addModel(source: Object3D, x: number, z: number, scale: number, yaw = 0) {
    const instance = source.clone(true);
    instance.position.set(x, 0, z);
    instance.rotation.y = yaw;
    instance.scale.setScalar(scale);
    this.block.add(instance);
  }

  private addHouse(source: Object3D, x: number, frontZ: number) {
    const instance = source.clone(true);
    instance.scale.setScalar(houseScale);
    const bounds = new Box3().setFromObject(instance);
    instance.position.set(x, 0, frontZ - bounds.max.z);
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
