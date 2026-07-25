export type LogicalSize = {
  width: number
  height: number
}

export type ScaleMode = 'contain' | 'stretch'

export type InputButton = 'left' | 'right' | 'up' | 'down' | 'a' | 'b' | 'start'

export type InputState = Record<InputButton, boolean> & {
  aPressed: boolean
  bPressed: boolean
  startPressed: boolean
}

export type Game = {
  update: (dt: number, input: InputState) => void
  render: (ctx: CanvasRenderingContext2D) => void
}
