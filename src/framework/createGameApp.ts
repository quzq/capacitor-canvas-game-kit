import { fitCanvasToParent, get2dContext, getCanvas, setLogicalResolution, setPixelated } from './canvas'
import {
  createGamepadInputSource,
  createInputManager,
  createKeyboardInputSource,
  createVirtualControllerInputSource,
  type InputManager,
} from './input'
import { startGameLoop, type GameLoop } from './loop'
import type { Game, LogicalSize, ScaleMode } from './types'

export type GameAppOptions = {
  canvasId?: string
  virtualControllerId?: string
  logicalSize?: LogicalSize
  scaleMode?: ScaleMode
  pixelated?: boolean
  game: Game
}

export type GameApp = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  input: InputManager
  loop: GameLoop
  destroy: () => void
}

export function createGameApp(options: GameAppOptions): GameApp {
  const canvasId = options.canvasId ?? 'game'
  const virtualControllerId = options.virtualControllerId ?? 'virtual-controller'
  const logicalSize = options.logicalSize ?? { width: 256, height: 240 }
  const scaleMode = options.scaleMode ?? 'contain'
  const pixelated = options.pixelated ?? true

  const canvas = getCanvas(canvasId)
  const ctx = get2dContext(canvas)

  setLogicalResolution(canvas, logicalSize)
  setPixelated(canvas, pixelated)
  fitCanvasToParent(canvas, logicalSize, scaleMode)

  const handleResize = () => fitCanvasToParent(canvas, logicalSize, scaleMode)
  window.addEventListener('resize', handleResize)

  const input = createInputManager([
    createKeyboardInputSource(),
    createVirtualControllerInputSource(virtualControllerId),
    createGamepadInputSource(),
  ])

  const loop = startGameLoop((dt) => {
    const inputState = input.update()
    options.game.update(dt, inputState)
    options.game.render(ctx)
  })

  return {
    canvas,
    ctx,
    input,
    loop,
    destroy: () => {
      loop.stop()
      input.destroy()
      window.removeEventListener('resize', handleResize)
    },
  }
}
