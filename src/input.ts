import { MathUtils } from "three";

export type InputFrame = Readonly<{
  forward: number;
  turn: number;
  sprint: boolean;
  jump: boolean;
  cameraTurn: number;
  cameraTilt: number;
  recenterCamera: boolean;
}>;

const stickDeadZone = 0.15;
const maxMovingSteerDeadZone = 0.55;
// Button indices in the standard Gamepad mapping (Xbox labels).
const gamepadAButton = 0;
const gamepadXButton = 2;
const rightStickButton = 11;

function applyStickDeadZone(value: number, deadZone = stickDeadZone) {
  const magnitude = Math.abs(value);
  return magnitude > deadZone
    ? Math.sign(value) * (magnitude - deadZone) / (1 - deadZone)
    : 0;
}

function readMovementGamepad() {
  if (!document.hasFocus()) return;
  const gamepads = navigator.getGamepads?.();
  if (!gamepads) return;

  for (const gamepad of gamepads) {
    if (gamepad?.connected && gamepad.axes.length >= 2) return gamepad;
  }
}

export class InputController {
  private readonly pressedKeys = new Set<string>();
  private readonly frame = {
    forward: 0,
    turn: 0,
    sprint: false,
    jump: false,
    cameraTurn: 0,
    cameraTilt: 0,
    recenterCamera: false,
  };
  private wasJumpPressed = false;
  private wasRecenterPressed = false;
  private touchForward = 0;
  private touchTurn = 0;
  private touchSprint = false;
  private touchJump = false;
  private touchCameraTurn = 0;
  private touchCameraTilt = 0;
  private menuOpen = false;

  constructor() {
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "shift"].includes(key)) {
        this.pressedKeys.add(key);
      }
      if (event.code === "Space") {
        event.preventDefault();
        this.pressedKeys.add("space");
      }
    });
    window.addEventListener("keyup", (event) => {
      this.pressedKeys.delete(event.key.toLowerCase());
      if (event.code === "Space") this.pressedKeys.delete("space");
    });
    window.addEventListener("blur", () => {
      this.pressedKeys.clear();
      this.setTouchMovement(0, 0);
      this.setTouchButtons(false, false);
      this.setTouchCamera(0, 0);
    });
  }

  setTouchMovement(forward: number, turn: number) {
    this.touchForward = forward;
    this.touchTurn = turn;
  }

  setTouchButtons(sprint: boolean, jump: boolean) {
    this.touchSprint = sprint;
    this.touchJump = jump;
  }

  setTouchCamera(turn: number, tilt: number) {
    this.touchCameraTurn = turn;
    this.touchCameraTilt = tilt;
  }

  setMenuOpen(open: boolean) {
    this.menuOpen = open;
  }

  /** The returned frame is reused on the next sample. */
  sample(): InputFrame {
    const frame = this.frame;
    if (this.menuOpen) {
      frame.forward = 0;
      frame.turn = 0;
      frame.sprint = false;
      frame.jump = false;
      frame.cameraTurn = 0;
      frame.cameraTilt = 0;
      frame.recenterCamera = false;
      this.wasJumpPressed = false;
      this.wasRecenterPressed = false;
      return frame;
    }

    const gamepad = readMovementGamepad();
    const standardGamepad = gamepad?.mapping === "standard" ? gamepad : undefined;
    const forwardAxis = applyStickDeadZone(-(gamepad?.axes[1] ?? 0));
    // Preserve more walking speed on diagonals and ignore small sideways drift.
    const stickForward = forwardAxis * (2 - Math.abs(forwardAxis));
    const steerDeadZone = MathUtils.lerp(
      stickDeadZone,
      maxMovingSteerDeadZone,
      Math.abs(stickForward),
    );
    const stickTurn = applyStickDeadZone(gamepad?.axes[0] ?? 0, steerDeadZone);
    const keys = this.pressedKeys;
    frame.forward = MathUtils.clamp(
      Number(keys.has("w")) - Number(keys.has("s")) + stickForward + this.touchForward,
      -1,
      1,
    );
    frame.turn = MathUtils.clamp(
      Number(keys.has("d")) - Number(keys.has("a")) + stickTurn + this.touchTurn,
      -1,
      1,
    );
    frame.sprint = keys.has("shift") || this.touchSprint ||
      (standardGamepad?.buttons[gamepadAButton]?.pressed ?? false);

    const jumpPressed = keys.has("space") || this.touchJump ||
      (standardGamepad?.buttons[gamepadXButton]?.pressed ?? false);
    frame.jump = jumpPressed && !this.wasJumpPressed;
    this.wasJumpPressed = jumpPressed;

    const recenterPressed = standardGamepad?.buttons[rightStickButton]?.pressed ?? false;
    frame.recenterCamera = recenterPressed && !this.wasRecenterPressed;
    this.wasRecenterPressed = recenterPressed;
    frame.cameraTurn = recenterPressed
      ? 0
      : MathUtils.clamp(
        applyStickDeadZone(standardGamepad?.axes[2] ?? 0) + this.touchCameraTurn,
        -1,
        1,
      );
    frame.cameraTilt = recenterPressed
      ? 0
      : MathUtils.clamp(
        applyStickDeadZone(standardGamepad?.axes[3] ?? 0) + this.touchCameraTilt,
        -1,
        1,
      );
    return frame;
  }
}
