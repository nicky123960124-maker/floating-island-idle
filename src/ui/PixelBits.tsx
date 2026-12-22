import { useEffect, useRef } from 'react'
import { drawIcon, drawPortrait } from '../game/render'

export function PixelIcon({ icon, size = 16 }: { icon: string; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    ctx.imageSmoothingEnabled = false
    drawIcon(ctx, icon)
  }, [icon])
  return (
    <canvas
      ref={ref}
      className="pixel"
      width={16}
      height={16}
      style={{ width: size, height: size }}
      aria-hidden
    />
  )
}

export function Portrait({ look, size = 36 }: { look: 0 | 1 | 2; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    drawPortrait(ctx, look)
  }, [look])
  return <canvas ref={ref} className="pixel portrait" width={32} height={32} style={{ width: size, height: size }} />
}
