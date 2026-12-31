import type { TouchControls } from "./touch-controls";

export function createControlsOverlay(
  touchControls: TouchControls,
  setMenuOpen: (open: boolean) => void,
) {
  const panel = document.createElement("aside");
  panel.className = "controls-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Menü und Steuerungsübersicht");
  panel.innerHTML = `
    <header class="controls-panel__header">
      <h2>Menü &amp; Steuerung</h2>
      <button class="controls-panel__close" type="button" aria-label="Menü schließen">Schließen</button>
    </header>
    <section>
      <h3>Tastatur</h3>
      <dl>
        <div><dt><kbd>W</kbd> / <kbd>S</kbd></dt><dd>Vorwärts / rückwärts</dd></div>
        <div><dt><kbd>A</kbd> / <kbd>D</kbd></dt><dd>Links / rechts drehen</dd></div>
        <div><dt><kbd>Shift</kbd> + <kbd>W</kbd></dt><dd>Sprinten</dd></div>
        <div><dt><kbd>Leertaste</kbd></dt><dd>Springen</dd></div>
        <div><dt><kbd>M</kbd> / <kbd>?</kbd></dt><dd>Menü öffnen / schließen</dd></div>
      </dl>
    </section>
    <section>
      <h3>Maus</h3>
      <p>Keine Maussteuerung belegt.</p>
    </section>
    <section>
      <h3>Joystick / Gamepad</h3>
      <dl>
        <div><dt>Linker Stick</dt><dd>Gehen und lenken</dd></div>
        <div><dt><kbd>X</kbd></dt><dd>Springen</dd></div>
        <div><dt><kbd>A</kbd> + vorwärts</dt><dd>Sprinten</dd></div>
        <div><dt>Rechter Stick</dt><dd>Kamera drehen und neigen</dd></div>
        <div><dt><kbd>R3</kbd></dt><dd>Kamera zentrieren</dd></div>
        <div><dt>Menü / Start (≡)</dt><dd>Menü öffnen / schließen</dd></div>
      </dl>
      <p class="controls-panel__note">Im Menü: Steuerkreuz oder linker Stick zum Navigieren, <kbd>A</kbd> zum Auswählen, <kbd>B</kbd> zum Schließen. Tastenbezeichnungen nach Xbox-Standard.</p>
    </section>
    <section>
      <h3>Touch</h3>
      <p>Bewegungsstick links, rechts wischen für die Kamera; Sprint- und Sprungtaste rechts.</p>
      <button class="controls-panel__touch-toggle" type="button"></button>
    </section>
    <p class="controls-panel__hint">Mit <kbd>M</kbd>, <kbd>?</kbd> oder der Menü-/Starttaste am Gamepad ein- und ausblenden.</p>
  `;

  const closeButton = panel.querySelector<HTMLButtonElement>(".controls-panel__close");
  const touchToggle = panel.querySelector<HTMLButtonElement>(".controls-panel__touch-toggle");
  const updateTouchLabel = () => {
    if (touchToggle) {
      touchToggle.textContent = touchControls.visible
        ? "Touchsteuerung ausblenden"
        : "Touchsteuerung anzeigen";
      touchToggle.setAttribute("aria-pressed", String(touchControls.visible));
    }
  };
  const hideMenu = () => {
    panel.hidden = true;
    setMenuOpen(false);
  };
  const toggleMenu = () => {
    panel.hidden = !panel.hidden;
    setMenuOpen(!panel.hidden);
    if (!panel.hidden) {
      updateTouchLabel();
      closeButton?.focus();
    }
  };

  closeButton?.addEventListener("click", hideMenu);
  touchToggle?.addEventListener("click", () => {
    touchControls.setVisible(!touchControls.visible);
    updateTouchLabel();
  });
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.key.toLowerCase() === "m" || event.key === "?") {
      event.preventDefault();
      toggleMenu();
    }
  });
  document.body.append(panel);

  let wasMenuPressed = false;
  let wasAcceptPressed = false;
  let wasBackPressed = false;
  let wasUpPressed = false;
  let wasDownPressed = false;
  let wasLeftPressed = false;
  let wasRightPressed = false;

  const moveFocus = (direction: number) => {
    const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    if (!buttons.length) return;
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = current < 0 ? 0 : (current + direction + buttons.length) % buttons.length;
    buttons[next].focus();
  };

  const updateGamepad = () => {
    const gamepad = Array.from(navigator.getGamepads?.() ?? [])
      .find((candidate) => candidate?.connected && candidate.mapping === "standard");
    if (!gamepad) {
      wasMenuPressed = false;
      wasAcceptPressed = false;
      wasBackPressed = false;
      wasUpPressed = false;
      wasDownPressed = false;
      wasLeftPressed = false;
      wasRightPressed = false;
      return;
    }

    const pressed = (index: number) => gamepad.buttons[index]?.pressed ?? false;
    const menuPressed = pressed(9);
    const acceptPressed = pressed(0);
    const backPressed = pressed(1);
    const upPressed = pressed(12) || gamepad.axes[1] < -0.65;
    const downPressed = pressed(13) || gamepad.axes[1] > 0.65;
    const leftPressed = pressed(14) || gamepad.axes[0] < -0.65;
    const rightPressed = pressed(15) || gamepad.axes[0] > 0.65;

    if (menuPressed && !wasMenuPressed) toggleMenu();
    if (!panel.hidden) {
      if (upPressed && !wasUpPressed) moveFocus(-1);
      else if (downPressed && !wasDownPressed) moveFocus(1);
      if (leftPressed && !wasLeftPressed) moveFocus(-1);
      else if (rightPressed && !wasRightPressed) moveFocus(1);
      if (acceptPressed && !wasAcceptPressed) {
        const activeButton = panel.querySelector<HTMLButtonElement>("button:focus");
        (activeButton ?? panel.querySelector<HTMLButtonElement>("button:not(:disabled)"))?.click();
      }
      if (backPressed && !wasBackPressed) hideMenu();
    }

    wasMenuPressed = menuPressed;
    wasAcceptPressed = acceptPressed;
    wasBackPressed = backPressed;
    wasUpPressed = upPressed;
    wasDownPressed = downPressed;
    wasLeftPressed = leftPressed;
    wasRightPressed = rightPressed;
  };

  return { toggle: toggleMenu, updateGamepad };
}
