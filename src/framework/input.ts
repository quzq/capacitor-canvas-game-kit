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

type InputSource = {
  update: () => RawInputState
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

function mergeRawStates(states: RawInputState[]): RawInputState {
  const merged = createEmptyRawState()

  for (const state of states) {
    for (const button of INPUT_BUTTONS) {
      merged[button] ||= state[button]
    }
  }

  return merged
}

function toInputState(current: RawInputState, previous: InputState): InputState {
  return {
    ...current,
    aPressed: current.a && !previous.a,
    bPressed: current.b && !previous.b,
    startPressed: current.start && !previous.start,
  }
}

export function createKeyboardInputSource(): InputSource {
  const state = createEmptyRawState()

  const setKey = (event: KeyboardEvent, pressed: boolean) => {
    const button = KEY_MAP[event.code]
    if (!button) return

    event.preventDefault()
    state[button] = pressed
  }

  const handleKeyDown = (event: KeyboardEvent) => setKey(event, true)
  const handleKeyUp = (event: KeyboardEvent) => setKey(event, false)

  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)

  return {
    update: () => ({ ...state }),
    destroy: () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    },
  }
}

export function createVirtualControllerInputSource(elementId: string): InputSource {
  const state = createEmptyRawState()
  const root = document.getElementById(elementId)

  if (!root) {
    return { update: createEmptyRawState }
  }

  const setButton = (target: EventTarget | null, pressed: boolean) => {
    const element = target instanceof HTMLElement ? target.closest<HTMLElement>('[data-input-button]') : null
    const button = element?.dataset.inputButton as InputButton | undefined

    if (!button || !INPUT_BUTTONS.includes(button)) return

    state[button] = pressed
    element.dataset.pressed = String(pressed)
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
    update: () => ({ ...state }),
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
      const state = createEmptyRawState()
      const gamepads = navigator.getGamepads?.() ?? []
      const gamepad = [...gamepads].find((item): item is Gamepad => item !== null)

      if (!gamepad) return state

      const horizontalAxis = gamepad.axes[0] ?? 0
      const verticalAxis = gamepad.axes[1] ?? 0

      state.left = horizontalAxis < -0.35 || (gamepad.buttons[14]?.pressed ?? false)
      state.right = horizontalAxis > 0.35 || (gamepad.buttons[15]?.pressed ?? false)
      state.up = verticalAxis < -0.35 || (gamepad.buttons[12]?.pressed ?? false)
      state.down = verticalAxis > 0.35 || (gamepad.buttons[13]?.pressed ?? false)
      state.a = gamepad.buttons[0]?.pressed ?? false
      state.b = gamepad.buttons[1]?.pressed ?? false
      state.start = gamepad.buttons[9]?.pressed ?? false

      return state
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
      const currentRaw = mergeRawStates(sources.map((source) => source.update()))
      const current = toInputState(currentRaw, previous)
      previous = current
      return current
    },
    destroy: () => {
      for (const source of sources) source.destroy?.()
    },
  }
}
