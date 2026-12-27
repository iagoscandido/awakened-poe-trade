export function toScreenArea (
  windowOrigin: { x: number, y: number },
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
) {
  return {
    x: windowOrigin.x + rect.left,
    y: windowOrigin.y + rect.top,
    width: rect.width,
    height: rect.height
  }
}
