import type { Game, InputState } from './framework/types'

type Player = {
  x: number
  y: number
  size: number
  speed: number
  color: string
}

const LOGICAL_WIDTH = 256
const LOGICAL_HEIGHT = 240

const player: Player = {
  x: 124,
  y: 112,
  size: 8,
  speed: 70,
  color: '#f8e71c',
}

let paused = false

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function updatePlayer(dt: number, input: InputState): void {
  let dx = 0
  let dy = 0

  // Game code only reads InputState.
  // It does not know whether the input came from keyboard, touch, or a physical gamepad.
  if (input.left) dx -= 1
  if (input.right) dx += 1
  if (input.up) dy -= 1
  if (input.down) dy += 1

  const dashMultiplier = input.b ? 1.8 : 1
  const distance = player.speed * dashMultiplier * dt

  player.x = clamp(player.x + dx * distance, 0, LOGICAL_WIDTH - player.size)
  player.y = clamp(player.y + dy * distance, 0, LOGICAL_HEIGHT - player.size)

  if (input.aPressed) {
    player.color = player.color === '#f8e71c' ? '#7ed321' : '#f8e71c'
  }
}

function renderBackground(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#1b1b1b'
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)

  ctx.fillStyle = '#2d2d2d'
  for (let x = 0; x < LOGICAL_WIDTH; x += 16) {
    ctx.fillRect(x, 0, 1, LOGICAL_HEIGHT)
  }
  for (let y = 0; y < LOGICAL_HEIGHT; y += 16) {
    ctx.fillRect(0, y, LOGICAL_WIDTH, 1)
  }
}

function renderHud(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#ffffff'
  ctx.font = '8px monospace'
  ctx.fillText('256x240 CANVAS', 8, 12)
  ctx.fillText('ARROWS/WASD MOVE  Z/A BTN  X/B BTN  ENTER START', 8, 228)

  if (paused) {
    ctx.fillText('PAUSED', 112, 120)
  }
}

export const game: Game = {
  update(dt, input) {
    if (input.startPressed) paused = !paused
    if (paused) return

    updatePlayer(dt, input)
  },

  render(ctx) {
    renderBackground(ctx)

    ctx.fillStyle = player.color
    ctx.fillRect(player.x, player.y, player.size, player.size)

    renderHud(ctx)
  },
}
