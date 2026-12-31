import { Box3, Matrix4, Ray, Vector3 } from "three";

export interface CityCollision {
  addObstacle(bounds: Box3, blocksCamera?: boolean): void;
  movePlayer(position: Vector3, displacement: Vector3): boolean;
  cameraFraction(target: Vector3, cameraPosition: Vector3): number;
}

// The city is static, with a uniform scale. Test its rotated layout in local space.
export function createCityCollision(
  cityToWorld: Matrix4,
  playerRadius: number,
): CityCollision {
  const worldToCity = cityToWorld.clone().invert();
  const worldScale = cityToWorld.getMaxScaleOnAxis();
  const radius = playerRadius / worldScale;
  const radiusSquared = radius * radius;
  const contactEpsilon = 1e-8;
  const footprints: Box3[] = [];
  const cameraObstacles: Box3[] = [];
  const start = new Vector3();
  const end = new Vector3();
  const ray = new Ray();
  const hit = new Vector3();

  function addObstacle(bounds: Box3, blocksCamera = false) {
    footprints.push(bounds);
    if (blocksCamera) {
      cameraObstacles.push(bounds.clone().expandByScalar(0.2 / worldScale));
    }
  }

  function sweepAxis(goal: number, axis: "x" | "z", across: "x" | "z") {
    const from = start[axis];
    if (goal === from) return from;
    const coordinate = start[across];
    const positive = goal > from;
    for (const box of footprints) {
      const gap = Math.max(box.min[across] - coordinate, coordinate - box.max[across], 0);
      if (gap >= radius - contactEpsilon) continue;

      // The circular footprint rounds off the expanded rectangle's corners.
      const padding = Math.sqrt(radiusSquared - gap * gap);
      if (positive) {
        const boundary = box.min[axis] - padding;
        if (from <= boundary + contactEpsilon) {
          goal = Math.min(goal, Math.max(from, boundary));
        }
      } else {
        const boundary = box.max[axis] + padding;
        if (from >= boundary - contactEpsilon) {
          goal = Math.max(goal, Math.min(from, boundary));
        }
      }
    }
    return goal;
  }

  function movePlayer(position: Vector3, displacement: Vector3) {
    start.copy(position).applyMatrix4(worldToCity);
    end.copy(position).add(displacement).applyMatrix4(worldToCity);
    const x = start.x;
    const z = start.z;
    start.x = sweepAxis(end.x, "x", "z");
    start.z = sweepAxis(end.z, "z", "x");
    if (Math.abs(start.x - x) <= contactEpsilon && Math.abs(start.z - z) <= contactEpsilon) {
      return false;
    }
    start.applyMatrix4(cityToWorld);
    position.x = start.x;
    position.z = start.z;
    return true;
  }

  function cameraFraction(target: Vector3, cameraPosition: Vector3) {
    ray.origin.copy(target).applyMatrix4(worldToCity);
    end.copy(cameraPosition).applyMatrix4(worldToCity);
    ray.direction.subVectors(end, ray.origin);
    const length = ray.direction.length();
    if (length === 0) return 1;
    ray.direction.multiplyScalar(1 / length);

    let closest = length;
    for (const box of cameraObstacles) {
      if (ray.intersectBox(box, hit)) {
        closest = Math.min(closest, ray.origin.distanceTo(hit));
      }
    }
    return closest / length;
  }

  return { addObstacle, movePlayer, cameraFraction };
}
