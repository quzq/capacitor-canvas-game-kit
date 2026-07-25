import './style.css'
import { createGameApp } from './framework/createGameApp'
import { game } from './game'

createGameApp({
  canvasId: 'game',
  virtualControllerId: 'virtual-controller',
  logicalSize: { width: 256, height: 240 },
  scaleMode: 'contain',
  pixelated: true,
  game,
})
