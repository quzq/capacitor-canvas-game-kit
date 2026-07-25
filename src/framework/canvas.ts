import type { LogicalSize, ScaleMode } from './types'

export function getCanvas(canvasId: string): HTMLCanvasElement {
  const element = document.getElementById(canvasId)

  if (!(element instanceof HTMLCanvasElement)) {
    throw new Error(`Canvas element not found: #${canvasId}`)
  }

  return element
}

export function get2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('CanvasRenderingContext2D is not available')
  }

  return ctx
}

export function setLogicalResolution(canvas: HTMLCanvasElement, logicalSize: LogicalSize): void {
  canvas.width = logicalSize.width
  canvas.height = logicalSize.height
}

export function setPixelated(canvas: HTMLCanvasElement, pixelated: boolean): void {
  canvas.style.imageRendering = pixelated ? 'pixelated' : 'auto'
}

export function fitCanvasToParent(
  canvas: HTMLCanvasElement,
  logicalSize: LogicalSize,
  scaleMode: ScaleMode,
): void {
  const parent = canvas.parentElement ?? document.body
  const parentRect = parent.getBoundingClientRect()

  if (scaleMode === 'stretch') {
    canvas.style.width = `${Math.floor(parentRect.width)}px`
    canvas.style.height = `${Math.floor(parentRect.height)}px`
    return
  }

  const scale = Math.max(
    1,
    Math.floor(Math.min(parentRect.width / logicalSize.width, parentRect.height / logicalSize.height)),
  )

  canvas.style.width = `${logicalSize.width * scale}px`
  canvas.style.height = `${logicalSize.height * scale}px`
}
