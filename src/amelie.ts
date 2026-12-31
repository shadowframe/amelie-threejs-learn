import { Group, MathUtils, Vector3 } from "three";
import { loadAmelieModel, type AmelieAnimation } from "./amelie-model";
import type { InputFrame } from "./input";
import type { SuburbanWorld } from "./suburban-world";

const movementSpeed = 3;
const sprintSpeed = 6;
const speedTransitionRate = 8;
const turnSpeed = 2.5;
const jumpHeight = 0.85;
const jumpDuration = 0.65;

export class Amelie {
  static readonly collisionRadius = 0.35;
  readonly root = new Group();
  private readonly world: SuburbanWorld;
  private readonly displacement = new Vector3();
  private currentSpeed = movementSpeed;
  private jumpElapsed: number | undefined;
  private animate?: (animation: AmelieAnimation, deltaSeconds: number) => void;

  constructor(world: SuburbanWorld) {
    this.world = world;
    this.root.name = "Amelie";
    this.root.rotation.y = world.spawnYaw;
  }

  async load() {
    this.animate = await loadAmelieModel(this.root, jumpDuration);
  }

  update(input: InputFrame, deltaSeconds: number) {
    const { forward, turn } = input;
    const turnDirection = forward >= 0 ? -turn : turn;
    const sprinting = forward > 0 && input.sprint;
    this.currentSpeed = MathUtils.damp(
      this.currentSpeed,
      sprinting ? sprintSpeed : movementSpeed,
      speedTransitionRate,
      deltaSeconds,
    );

    const root = this.root;
    root.rotation.y += turnDirection * turnSpeed * deltaSeconds;
    let moving = false;
    if (this.world.ready && forward !== 0 && deltaSeconds > 0) {
      this.displacement
        .set(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y))
        .multiplyScalar(forward * this.currentSpeed * deltaSeconds);
      moving = this.world.movePlayer(root.position, this.displacement);
    }

    this.updateJump(input.jump, deltaSeconds);
    if (this.animate) {
      const animation = this.jumpElapsed !== undefined ? "jump"
        : sprinting && moving ? "sprint"
        : moving || turn !== 0 ? "walk" : "idle";
      this.animate(animation, deltaSeconds);
    }
  }

  private updateJump(jump: boolean, deltaSeconds: number) {
    if (jump && this.animate && this.jumpElapsed === undefined) {
      this.jumpElapsed = 0;
    }
    if (this.jumpElapsed === undefined) return;

    this.jumpElapsed += deltaSeconds;
    if (this.jumpElapsed >= jumpDuration) {
      this.jumpElapsed = undefined;
      this.root.position.y = 0;
    } else {
      const t = this.jumpElapsed / jumpDuration;
      this.root.position.y = 4 * jumpHeight * t * (1 - t);
    }
  }
}
