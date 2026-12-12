export type InputDeviceKind = "keyboard" | "xbox" | "ps5" | "touch";

export interface InputSnapshot {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward = -1 or +1 normalized: up = -1 in screen space)
  run: boolean;
  aim: boolean;
  shootJustPressed: boolean;
  interactJustPressed: boolean;
  inventoryJustPressed: boolean;
  flashlightJustPressed: boolean;
  mapJustPressed: boolean;
  cycleWeaponJustPressed: boolean;
  pauseJustPressed: boolean;
  device: InputDeviceKind;
}

export function detectGamepadKind(gp: Gamepad): "xbox" | "ps5" {
  const id = gp.id.toLowerCase();
  if (id.includes("dualsense") || id.includes("dualshock") || id.includes("sony") || id.includes("054c") || id.includes("playstation")) {
    return "ps5";
  }
  return "xbox";
}

export function triggerGamepadRumble(weak: number, strong: number, durationMs: number, enabled = true): void {
  if (!enabled || typeof navigator === "undefined" || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  for (const gp of pads) {
    if (!gp) continue;
    const actuator = (gp as Gamepad & {
      vibrationActuator?: {
        playEffect?: (type: string, params: Record<string, number>) => Promise<void>;
      };
    }).vibrationActuator;
    if (actuator?.playEffect) {
      actuator
        .playEffect("dual-rumble", {
          startDelay: 0,
          duration: durationMs,
          weakMagnitude: weak,
          strongMagnitude: strong,
        })
        .catch(() => {});
      break;
    }
  }
}

export function getPromptGlyph(action: "interact" | "aim" | "shoot" | "inventory" | "flashlight", device: InputDeviceKind): string {
  const map: Record<InputDeviceKind, Record<typeof action, string>> = {
    keyboard: { interact: "E", aim: "Q / RMB", shoot: "F / LMB", inventory: "I", flashlight: "L" },
    xbox: { interact: "A", aim: "LT", shoot: "RT", inventory: "Y", flashlight: "X" },
    ps5: { interact: "✕", aim: "L2", shoot: "R2", inventory: "△", flashlight: "□" },
    touch: { interact: "Ação", aim: "Mirar", shoot: "Atirar", inventory: "Bolsa", flashlight: "Luz" },
  };
  return map[device][action];
}

export class UnifiedInputManager {
  private keys = new Set<string>();
  private prevKeys = new Set<string>();
  private mouseButtons = new Set<number>();
  private prevMouseButtons = new Set<number>();
  private prevPadButtons: boolean[] = [];

  // Virtual touch state (updated by mobile HUD)
  public touchMoveX = 0;
  public touchMoveY = 0;
  public touchAim = false;
  public touchRun = false;
  private touchQueue = {
    shoot: false,
    interact: false,
    inventory: false,
    flashlight: false,
    map: false,
    cycleWeapon: false,
    pause: false,
  };

  public lastDevice: InputDeviceKind = "keyboard";

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);
    this.lastDevice = "keyboard";
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent) => {
    this.mouseButtons.add(e.button);
  };

  private onMouseUp = (e: MouseEvent) => {
    this.mouseButtons.delete(e.button);
  };

  private onBlur = () => {
    this.keys.clear();
    this.mouseButtons.clear();
  };

  public attach(target: HTMLElement | Window = window): void {
    window.addEventListener("keydown", this.onKeyDown, { passive: false });
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    target.addEventListener("mousedown", this.onMouseDown as EventListener);
    window.addEventListener("mouseup", this.onMouseUp);
  }

  public detach(target: HTMLElement | Window = window): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    target.removeEventListener("mousedown", this.onMouseDown as EventListener);
    window.removeEventListener("mouseup", this.onMouseUp);
  }

  public triggerTouchAction(action: keyof UnifiedInputManager["touchQueue"]): void {
    this.touchQueue[action] = true;
    this.lastDevice = "touch";
  }

  public poll(): InputSnapshot {
    let moveX = 0;
    let moveY = 0;

    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) moveX -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) moveX += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) moveY -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) moveY += 1;

    let run = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.touchRun;
    let aim = this.keys.has("KeyQ") || this.mouseButtons.has(2) || this.touchAim;

    const justKey = (code: string) => this.keys.has(code) && !this.prevKeys.has(code);
    const justMouse = (btn: number) => this.mouseButtons.has(btn) && !this.prevMouseButtons.has(btn);

    const isLocked = typeof document !== "undefined" && Boolean(document.pointerLockElement);
    let shootJustPressed = justKey("KeyF") || ((aim || isLocked) && justMouse(0)) || this.touchQueue.shoot;
    let interactJustPressed = justKey("KeyE") || justKey("Space") || justKey("Enter") || this.touchQueue.interact;
    let inventoryJustPressed = justKey("KeyI") || justKey("Tab") || this.touchQueue.inventory;
    let flashlightJustPressed = justKey("KeyL") || this.touchQueue.flashlight;
    let mapJustPressed = justKey("KeyM") || this.touchQueue.map;
    let cycleWeaponJustPressed =
      justKey("KeyR") || justKey("Digit1") || justKey("Digit2") || justKey("Digit3") || this.touchQueue.cycleWeapon;
    let pauseJustPressed = justKey("Escape") || this.touchQueue.pause;

    // Touch stick
    if (Math.abs(this.touchMoveX) > 0.1 || Math.abs(this.touchMoveY) > 0.1) {
      moveX = this.touchMoveX;
      moveY = this.touchMoveY;
      this.lastDevice = "touch";
    }

    // Standard Gamepad API (Xbox & PS5 DualSense)
    if (typeof navigator !== "undefined" && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      const gp = pads.find((p) => p && p.connected);
      if (gp) {
        const deadzone = 0.2;
        const ax = Math.abs(gp.axes[0] ?? 0) > deadzone ? gp.axes[0] : 0;
        const ay = Math.abs(gp.axes[1] ?? 0) > deadzone ? gp.axes[1] : 0;
        const dpadX = (gp.buttons[15]?.pressed ? 1 : 0) - (gp.buttons[14]?.pressed ? 1 : 0);
        const dpadY = (gp.buttons[13]?.pressed ? 1 : 0) - (gp.buttons[12]?.pressed ? 1 : 0);

        if (ax !== 0 || ay !== 0 || dpadX !== 0 || dpadY !== 0) {
          moveX = ax !== 0 ? ax : dpadX;
          moveY = ay !== 0 ? ay : dpadY;
          this.lastDevice = detectGamepadKind(gp);
        }

        const btnPressed = (i: number) => Boolean(gp.buttons[i]?.pressed || (gp.buttons[i]?.value ?? 0) > 0.45);
        const btnJust = (i: number) => btnPressed(i) && !this.prevPadButtons[i];

        if (btnPressed(1) || btnPressed(4)) run = true; // B/Circle or LB/L1
        if (btnPressed(6)) {
          aim = true; // LT/L2
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(7)) {
          shootJustPressed = true; // RT/R2
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(0)) {
          interactJustPressed = true; // A/Cross
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(3)) {
          inventoryJustPressed = true; // Y/Triangle
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(2)) {
          flashlightJustPressed = true; // X/Square
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(5)) {
          cycleWeaponJustPressed = true; // RB/R1
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(8)) {
          mapJustPressed = true; // Back/Share/Touchpad
          this.lastDevice = detectGamepadKind(gp);
        }
        if (btnJust(9)) {
          pauseJustPressed = true; // Menu/Options
          this.lastDevice = detectGamepadKind(gp);
        }

        this.prevPadButtons = gp.buttons.map((_, idx) => btnPressed(idx));
      }
    }

    // Snapshot previous frame states
    this.prevKeys = new Set(this.keys);
    this.prevMouseButtons = new Set(this.mouseButtons);
    this.touchQueue = {
      shoot: false,
      interact: false,
      inventory: false,
      flashlight: false,
      map: false,
      cycleWeapon: false,
      pause: false,
    };

    return {
      moveX,
      moveY,
      run,
      aim,
      shootJustPressed,
      interactJustPressed,
      inventoryJustPressed,
      flashlightJustPressed,
      mapJustPressed,
      cycleWeaponJustPressed,
      pauseJustPressed,
      device: this.lastDevice,
    };
  }
}

