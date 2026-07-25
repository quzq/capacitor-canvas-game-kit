# Capacitor Canvas Game Kit

A thin Capacitor kit for turning Web Canvas games into mobile apps.

This is not a game engine. It is a small wrapper around ordinary Canvas games.

## Release status

Current version: `v0.1.0`

This first release is intentionally small. It proves the wrapper shape:

- run a browser-first Canvas game,
- normalize input,
- scale a fixed logical Canvas,
- then wrap it with Capacitor for Android/iOS.

## Stack

- TypeScript
- Vite
- HTML Canvas 2D
- Capacitor
- Keyboard input
- Touch virtual controller
- Web Gamepad API

## Goal

Write and test a small Web Canvas game first, then package it as an Android/iOS app with Capacitor.

The game code should not care whether it is running in a browser or inside a Capacitor WebView.

## Default logical resolution

The starter sample uses NES logical resolution:

```txt
256x240
```

That is intentional. The Canvas internal size is fixed, and the display size is handled by the wrapper.

## Setup

```bash
npm install
npm run dev
```

## Android

```bash
npm install
npx cap add android
npm run cap:android
```

## iOS

```bash
npm install
npx cap add ios
npm run cap:ios
```

## Main entry

```ts
createGameApp({
  canvasId: 'game',
  logicalSize: { width: 256, height: 240 },
  scaleMode: 'contain',
  pixelated: true,
  game,
})
```

## Game contract

```ts
export type Game = {
  update: (dt: number, input: InputState) => void
  render: (ctx: CanvasRenderingContext2D) => void
}
```

The game reads `InputState` only. Keyboard, virtual controller, and physical gamepad inputs are normalized by the wrapper.

## Input notes

`InputState` includes continuous button state and latched press events:

```ts
type InputState = {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  a: boolean
  b: boolean
  start: boolean
  aPressed: boolean
  bPressed: boolean
  startPressed: boolean
}
```

Use `a`, `b`, and `start` for held input.
Use `aPressed`, `bPressed`, and `startPressed` for one-shot actions such as jump, attack, menu confirm, or pause.

## Validation sample

The companion browser-first sample game is:

```txt
quzq/sample-2d-game-1
```

It exists to validate the intended workflow: first make a normal Web Canvas game, then move it into this Capacitor wrapper.
