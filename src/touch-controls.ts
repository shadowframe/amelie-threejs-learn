import type { InputController } from "./input";

const stickRadius = 58;

export class TouchControls {
  readonly element = document.createElement("div");
  private readonly menuButton = document.createElement("button");
  private readonly input: InputController;
  private readonly stick: HTMLElement;
  private readonly knob: HTMLElement;
  private stickPointer?: number;
  private cameraPointer?: number;
  private cameraX = 0;
  private cameraY = 0;

  constructor(input: InputController, onMenu: () => void) {
    this.input = input;
    this.element.className = "touch-controls";
    this.element.innerHTML = `
      <div class="touch-controls__stick" role="application" aria-label="Bewegungsstick">
        <div class="touch-controls__knob"></div>
      </div>
      <div class="touch-controls__actions">
        <button class="touch-controls__button touch-controls__sprint" type="button">Sprint</button>
        <button class="touch-controls__button touch-controls__jump" type="button">Springen</button>
      </div>
    `;
    this.stick = this.element.querySelector(".touch-controls__stick")!;
    this.knob = this.element.querySelector(".touch-controls__knob")!;
    this.menuButton.className = "game-menu-button";
    this.menuButton.type = "button";
    this.menuButton.textContent = "Menü (M)";
    this.menuButton.setAttribute("aria-label", "Menü öffnen");
    this.menuButton.addEventListener("click", onMenu);
    document.body.append(this.menuButton);
    this.bindStick();
    this.bindHoldButton(".touch-controls__sprint", true);
    this.bindHoldButton(".touch-controls__jump", false);
    document.body.append(this.element);

    const canvas = document.querySelector("canvas");
    canvas?.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || event.clientX < window.innerWidth * 0.4) return;
      this.cameraPointer = event.pointerId;
      this.cameraX = event.clientX;
      this.cameraY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas?.addEventListener("pointermove", (event) => {
      if (event.pointerId !== this.cameraPointer) return;
      this.input.setTouchCamera(
        Math.max(-1, Math.min(1, (this.cameraX - event.clientX) / 90)),
        Math.max(-1, Math.min(1, (this.cameraY - event.clientY) / 90)),
      );
      this.cameraX = event.clientX;
      this.cameraY = event.clientY;
    });
    const endCamera = (event: PointerEvent) => {
      if (event.pointerId !== this.cameraPointer) return;
      this.cameraPointer = undefined;
      this.input.setTouchCamera(0, 0);
    };
    canvas?.addEventListener("pointerup", endCamera);
    canvas?.addEventListener("pointercancel", endCamera);
    this.setVisible(window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0);
  }

  setVisible(visible: boolean) {
    this.element.hidden = !visible;
    if (!visible) {
      this.input.setTouchMovement(0, 0);
      this.input.setTouchButtons(false, false);
      this.input.setTouchCamera(0, 0);
      this.stickPointer = undefined;
      this.cameraPointer = undefined;
      this.knob.style.transform = "translate(0, 0)";
    }
  }

  get visible() {
    return !this.element.hidden;
  }

  private bindStick() {
    this.stick.addEventListener("pointerdown", (event) => {
      if (this.stickPointer !== undefined) return;
      this.stickPointer = event.pointerId;
      this.stick.setPointerCapture(event.pointerId);
      this.moveStick(event);
      event.preventDefault();
    });
    this.stick.addEventListener("pointermove", (event) => {
      if (event.pointerId === this.stickPointer) this.moveStick(event);
    });
    const release = (event: PointerEvent) => {
      if (event.pointerId !== this.stickPointer) return;
      this.stickPointer = undefined;
      this.input.setTouchMovement(0, 0);
      this.knob.style.transform = "translate(0, 0)";
    };
    this.stick.addEventListener("pointerup", release);
    this.stick.addEventListener("pointercancel", release);
  }

  private moveStick(event: PointerEvent) {
    const bounds = this.stick.getBoundingClientRect();
    let x = event.clientX - (bounds.left + bounds.width / 2);
    let y = event.clientY - (bounds.top + bounds.height / 2);
    const length = Math.hypot(x, y);
    if (length > stickRadius) {
      x *= stickRadius / length;
      y *= stickRadius / length;
    }
    this.knob.style.transform = `translate(${x}px, ${y}px)`;
    this.input.setTouchMovement(-y / stickRadius, x / stickRadius);
    event.preventDefault();
  }

  private bindHoldButton(selector: string, sprint: boolean) {
    const button = this.element.querySelector<HTMLButtonElement>(selector)!;
    const update = (pressed: boolean) => {
      button.classList.toggle("is-pressed", pressed);
      this.input.setTouchButtons(
        sprint ? pressed : this.element.querySelector(".touch-controls__sprint")!.classList.contains("is-pressed"),
        sprint ? this.element.querySelector(".touch-controls__jump")!.classList.contains("is-pressed") : pressed,
      );
    };
    button.addEventListener("pointerdown", (event) => {
      button.setPointerCapture(event.pointerId);
      update(true);
      event.preventDefault();
    });
    button.addEventListener("pointerup", () => update(false));
    button.addEventListener("pointercancel", () => update(false));
    button.addEventListener("lostpointercapture", () => update(false));
  }
}
