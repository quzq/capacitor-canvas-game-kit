import type { InputButton, InputState } from './types'

const INPUT_BUTTONS: InputButton[] = ['left', 'right', 'up', 'down', 'a', 'b', 'start']

const DEFAULT_STATE: InputState = {
  left: false,
  right: false,
  up: false,
  down: false,
  a: false,
  b: false,
  start: false,
  aPressed: false,
  bPressed: false,
  startPressed: false,
}

const KEY_MAP: Record<string, InputButton> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyZ: 'a',
  Space: 'a',
  KeyX: 'b',
  ShiftLeft: 'b',
  ShiftRight: 'b',
  Enter: 'start',
}

type RawInputState = Record<InputButton, boolean>

type RawInputSnapshot = {
  down: RawInputState
  pressed: RawInputState
}

type InputSource = {
  update: () => RawInputSnapshot
  destroy?: () => void
}

function createEmptyRawState(): RawInputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    a: false,
    b: false,
    start: false,
  }
}

function createEmptySnapshot(): RawInputSnapshot {
  return {
    down: createEmptyRawState(),
    pressed: createEmptyRawState(),
  }
}

function mergeRawSnapshots(snapshots: RawInputSnapshot[]): RawInputSnapshot {
  const merged = createEmptySnapshot()

  for (const snapshot of snapshots) {
    for (const button of INPUT_BUTTONS) {
      merged.down[button] ||= snapshot.down[button]
      merged.pressed[button] ||= snapshot.pressed[button]
    }
  }

  return merged
}

function toInputState(current: RawInputSnapshot, previous: InputState): InputState {
  return {
    ...current.down,
    aPressed: current.pressed.a || (current.down.a && !previous.a),
    bPressed: current.pressed.b || (current.down.b && !previous.b),
    startPressed: current.pressed.start || (current.down.start && !previous.start),
  }
}

export function createKeyboardInputSource(): InputSource {
  const down = createEmptyRawState()
  const pressed = createEmptyRawState()

  const handleKeyDown = (event: KeyboardEvent) => {
    const button = KEY_MAP[event.code]
    if (!button) return

    event.preventDefault()

    if (!down[button]) {
      pressed[button] = true
    }

    down[button] = true
  }

  const handleKeyUp = (event: KeyboardEvent) => {
    const button = KEY_MAP[event.code]
    if (!button) return

    event.preventDefault()
    down[button] = false
  }

  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)

  return {
    update: () => {
      const snapshot = {
        down: { ...down },
        pressed: { ...pressed },
      }

      for (const button of INPUT_BUTTONS) {
        pressed[button] = false
      }

      return snapshot
    },
    destroy: () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    },
  }
}

export function createVirtualControllerInputSource(elementId: string): InputSource {
  const down = createEmptyRawState()
  const pressed = createEmptyRawState()
  const root = document.getElementById(elementId)

  if (!root) {
    return { update: createEmptySnapshot }
  }

  const setButton = (target: EventTarget | null, isDown: boolean) => {
    const element = target instanceof HTMLElement ? target.closest<HTMLElement>('[data-input-button]') : null
    const button = element?.dataset.inputButton as InputButton | undefined

    if (!button || !INPUT_BUTTONS.includes(button)) return

    if (isDown && !down[button]) {
      pressed[button] = true
    }

    down[button] = isDown
    element.dataset.pressed = String(isDown)
  }

  const handlePointerDown = (event: PointerEvent) => {
    event.preventDefault()
    setButton(event.target, true)
  }

  const handlePointerUp = (event: PointerEvent) => {
    event.preventDefault()
    setButton(event.target, false)
  }

  root.addEventListener('pointerdown', handlePointerDown)
  root.addEventListener('pointerup', handlePointerUp)
  root.addEventListener('pointercancel', handlePointerUp)
  root.addEventListener('pointerleave', handlePointerUp)

  return {
    update: () => {
      const snapshot = {
        down: { ...down },
        pressed: { ...pressed },
      }

      for (const button of INPUT_BUTTONS) {
        pressed[button] = false
      }

      return snapshot
    },
    destroy: () => {
      root.removeEventListener('pointerdown', handlePointerDown)
      root.removeEventListener('pointerup', handlePointerUp)
      root.removeEventListener('pointercancel', handlePointerUp)
      root.removeEventListener('pointerleave', handlePointerUp)
    },
  }
}

export function createGamepadInputSource(): InputSource {
  return {
    update: () => {
      const snapshot = createEmptySnapshot()
      const gamepads = navigator.getGamepads?.() ?? []
      const gamepad = [...gamepads].find((item): item is Gamepad => item !== null)

      if (!gamepad) return snapshot

      const horizontalAxis = gamepad.axes[0] ?? 0
      const verticalAxis = gamepad.axes[1] ?? 0

      snapshot.down.left = horizontalAxis < -0.35 || (gamepad.buttons[14]?.pressed ?? false)
      snapshot.down.right = horizontalAxis > 0.35 || (gamepad.buttons[15]?.pressed ?? false)
      snapshot.down.up = verticalAxis < -0.35 || (gamepad.buttons[12]?.pressed ?? false)
      snapshot.down.down = verticalAxis > 0.35 || (gamepad.buttons[13]?.pressed ?? false)
      snapshot.down.a = gamepad.buttons[0]?.pressed ?? false
      snapshot.down.b = gamepad.buttons[1]?.pressed ?? false
      snapshot.down.start = gamepad.buttons[9]?.pressed ?? false

      return snapshot
    },
  }
}

export type InputManager = {
  update: () => InputState
  destroy: () => void
}

export function createInputManager(sources: InputSource[]): InputManager {
  let previous: InputState = { ...DEFAULT_STATE }

  return {
    update: () => {
      const currentRaw = mergeRawSnapshots(sources.map((source) => source.update()))
      const current = toInputState(currentRaw, previous)
      previous = current
      return current
    },
    destroy: () => {
      for (const source of sources) source.destroy?.()
    },
  }
}
