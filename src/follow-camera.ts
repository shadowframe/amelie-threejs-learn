import { MathUtils, PerspectiveCamera, Spherical, Vector3, type Object3D } from "three";
import type { InputFrame } from "./input";
import type { SuburbanWorld } from "./suburban-world";

const targetHeight = 0.8;
const turnSpeed = 2;
const followRate = 7;
const orbitRate = 5;
const recoveryRate = 4;

export class FollowCamera {
  readonly view: PerspectiveCamera;
  private readonly target: Object3D;
  private readonly world: SuburbanWorld;
  private readonly orbit = new Spherical().setFromCartesianCoords(0, 2.5 - targetHeight, 5);
  private readonly defaultPitch = this.orbit.phi;
  private readonly focus: Vector3;
  private readonly anchor = new Vector3();
  private yawOffset = 0;
  private pitchTarget = this.defaultPitch;
  private distanceFraction = 1;

  constructor(target: Object3D, world: SuburbanWorld, aspect: number) {
    this.view = new PerspectiveCamera(60, aspect, 0.1, 1000);
    this.target = target;
    this.world = world;
    this.focus = target.position.clone();
    this.orbit.theta = target.rotation.y + Math.PI;
    this.updatePose(0);
  }

  resize(aspect: number) {
    this.view.aspect = aspect;
    this.view.updateProjectionMatrix();
  }

  update(input: InputFrame, deltaSeconds: number) {
    if (input.recenterCamera) {
      this.yawOffset = 0;
      this.pitchTarget = this.defaultPitch;
    } else if (input.cameraTurn !== 0 || input.cameraTilt !== 0) {
      const orbitStep = turnSpeed * deltaSeconds;
      this.yawOffset -= input.cameraTurn * orbitStep;
      this.pitchTarget = MathUtils.clamp(
        this.pitchTarget - input.cameraTilt * orbitStep,
        0.4,
        Math.PI / 2 - 0.05,
      );
    }
    this.updatePose(deltaSeconds);
  }

  private updatePose(deltaSeconds: number) {
    const { target, focus, orbit, view, anchor } = this;
    focus.lerp(target.position, 1 - Math.exp(-followRate * deltaSeconds));
    const targetYaw = target.rotation.y + Math.PI + this.yawOffset;
    const yawDelta = MathUtils.euclideanModulo(targetYaw - orbit.theta + Math.PI, 2 * Math.PI) - Math.PI;
    orbit.theta += yawDelta * (1 - Math.exp(-orbitRate * deltaSeconds));
    orbit.phi = MathUtils.damp(orbit.phi, this.pitchTarget, orbitRate, deltaSeconds);

    view.position.setFromSpherical(orbit).add(focus);
    view.position.y += targetHeight;
    anchor.copy(target.position);
    anchor.y += targetHeight;
    const clearDistance = this.world.cameraFraction(anchor, view.position);
    this.distanceFraction = Math.min(
      clearDistance,
      MathUtils.damp(this.distanceFraction, clearDistance, recoveryRate, deltaSeconds),
    );
    view.position.lerp(anchor, 1 - this.distanceFraction);
    view.lookAt(focus.x, focus.y + targetHeight, focus.z);
  }
}
