# Changelog

## v0.1.0

Initial release of Capacitor Canvas Game Kit.

### Added

- Thin Canvas app wrapper for ordinary Web Canvas games.
- Fixed logical resolution support, defaulting to 256x240.
- Pixelated Canvas scaling for retro-style games.
- `createGameApp` entry point.
- `Game` contract with `update(dt, input)` and `render(ctx)`.
- Keyboard input source.
- Touch virtual controller input source.
- Web Gamepad input source.
- Normalized `InputState`.
- Latched `aPressed`, `bPressed`, and `startPressed` events so short taps are not missed between animation frames.
- Capacitor scripts for Android and iOS wrapping.

### Not included

- Game engine features.
- Scene management.
- Sprite management.
- Physics.
- Editor tooling.
- React or other UI frameworks.

### Validation sample

The companion sample game is `quzq/sample-2d-game-1`.
It is intentionally a plain Web Canvas game and is used to verify that ordinary browser-first Canvas games can later be moved into this kit.
