import { CANVAS_H, CANVAS_W } from './data'
import { sceneOf } from './engine'
import {
  CROP,
  CRYSTAL_B,
  CRYSTAL_P,
  FLOWER_P,
  FLOWER_W,
  GOBLIN,
  HAT_STRAW,
  ORE_GOLD,
  ORE_IRON,
  PALS,
  ROCK,
  SLIME,
  SPRITE,
  TREE,
  VILLAGER_IDLE,
  VILLAGER_PALS,
  VILLAGER_WALK,
  VILLAGER_WORK,
  blit,
  iconRows,
} from './sprites'
import type { GameState, SceneId, Villager } from './types'

type DrawItem = { y: number; draw: () => void }

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string): void {
  ctx.fillStyle = c
  ctx.fillRect(x | 0, y | 0, w, h)
}

function ellipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string): void {
  for (let y = -ry; y <= ry; y++) {
    const t = 1 - (y * y) / (ry * ry || 1)
    if (t <= 0) continue
    const span = Math.floor(rx * Math.sqrt(t))
    px(ctx, cx - span, cy + y, span * 2 + 1, 1, color)
  }
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  ellipse(ctx, x, y, w, 3, 'rgba(28,18,10,0.32)')
}

function mixRgb(a: number, b: number, t: number): number {
  const ch = (sa: number, sb: number) => Math.round(sa + (sb - sa) * t)
  const r = ch((a >> 16) & 255, (b >> 16) & 255)
  const g = ch((a >> 8) & 255, (b >> 8) & 255)
  const bl = ch(a & 255, b & 255)
  return (r << 16) | (g << 8) | bl
}

let skyCache: { night: boolean; image: ImageData } | null = null

function skyImage(night: boolean): ImageData {
  if (skyCache && skyCache.night === night) return skyCache.image
  const stops = night
    ? [0x0c1422, 0x152033, 0x1c2c42, 0x24364c]
    : [0x7ec4ee, 0xa8d4f4, 0xd2c4f0, 0xf3cdd6, 0xf8e0cc]
  const image = new ImageData(CANVAS_W, CANVAS_H)
  const data = image.data
  for (let y = 0; y < CANVAS_H; y++) {
    const u = y / (CANVAS_H - 1)
    const seg = u * (stops.length - 1)
    const i = Math.min(stops.length - 2, Math.floor(seg))
    const local = seg - i
    for (let x = 0; x < CANVAS_W; x++) {
      const dither = ((x * 3 + y * 5) & 3) === 0 ? Math.min(1, local + 0.22) : local
      const rgb = mixRgb(stops[i], stops[i + 1], dither)
      const o = (y * CANVAS_W + x) * 4
      data[o] = (rgb >> 16) & 255
      data[o + 1] = (rgb >> 8) & 255
      data[o + 2] = rgb & 255
      data[o + 3] = 255
    }
  }
  if (night) {
    for (let i = 0; i < 70; i++) {
      const x = (i * 47 + 11) % CANVAS_W
      const y = (i * 29 + 7) % 150
      const o = (y * CANVAS_W + x) * 4
      const warm = i % 5 === 0
      data[o] = warm ? 244 : 213
      data[o + 1] = warm ? 232 : 222
      data[o + 2] = warm ? 176 : 238
    }
  }
  skyCache = { night, image }
  return image
}

function ditherSky(ctx: CanvasRenderingContext2D, night: boolean): void {
  ctx.putImageData(skyImage(night), 0, 0)
}

function puff(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, night: boolean): void {
  const shade = night ? '#2a384c' : '#e7d4ea'
  const mid = night ? '#3a4a60' : '#f4e6dc'
  const body = night ? '#46586e' : '#fffaf4'
  const light = night ? '#5c6e84' : '#ffffff'
  ellipse(ctx, x + 12 * s, y + 8 * s, 14 * s, 7 * s, shade)
  ellipse(ctx, x + 22 * s, y + 6 * s, 16 * s, 8 * s, mid)
  ellipse(ctx, x + 34 * s, y + 8 * s, 13 * s, 7 * s, body)
  ellipse(ctx, x + 20 * s, y + 3 * s, 10 * s, 5 * s, light)
  ellipse(ctx, x + 30 * s, y + 4 * s, 8 * s, 4 * s, light)
  ellipse(ctx, x + 26 * s, y + 11 * s, 12 * s, 3 * s, shade)
}

function cloudSea(ctx: CanvasRenderingContext2D, night: boolean, t: number, skyOnly: boolean): void {
  const drift = t * 5
  puff(ctx, ((drift) % (CANVAS_W + 70)) - 36, 18, 1, night)
  puff(ctx, ((70 + drift * 0.55) % (CANVAS_W + 70)) - 36, 40, 1, night)
  puff(ctx, ((150 + drift * 0.35) % (CANVAS_W + 70)) - 36, 12, 1, night)
  puff(ctx, ((30 + drift * 0.7) % (CANVAS_W + 60)) - 28, 58, 1, night)
  if (skyOnly) return
  puff(ctx, -30, 338, 2, night)
  puff(ctx, 40, 358, 2, night)
  puff(ctx, 120, 348, 2, night)
  puff(ctx, 180, 366, 2, night)
  puff(ctx, -10, 388, 2, night)
  puff(ctx, 90, 396, 2, night)
  puff(ctx, 170, 390, 2, night)
  puff(ctx, 50, 372, 1, night)
  puff(ctx, 190, 344, 1, night)
}

function smokePuffs(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, night: boolean): void {
  const smoke = Math.floor(t * 2.2) % 6
  px(ctx, x, y - smoke, 4, 3, night ? '#7a8494' : '#f7f1e8')
  px(ctx, x + 4, y - 5 - smoke, 4, 3, night ? '#646e7c' : '#fffaf4')
  px(ctx, x - 1, y - 9 - smoke, 3, 3, night ? '#525c6a' : '#ffffff')
}

function drawCottage(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  const wall = night ? '#8a6244' : '#e8bc86'
  const wallD = night ? '#5c4030' : '#b88450'
  const roof = night ? '#8a4434' : '#d85c36'
  const roofD = night ? '#5e2c22' : '#9a341c'
  const glass = night ? '#f2d878' : '#9adcf8'
  if (lv <= 1) {
    shadow(ctx, x + 22, y + 40, 20)
    px(ctx, x + 4, y + 18, 36, 22, '#2a1810')
    px(ctx, x + 6, y + 20, 32, 18, wall)
    px(ctx, x + 6, y + 20, 6, 18, wallD)
    for (let row = 0; row < 6; row++) {
      const inset = row * 3
      px(ctx, x + inset, y + 18 - row * 3, 44 - inset * 2, 4, row < 2 ? roofD : roof)
    }
    px(ctx, x + 18, y + 26, 8, 12, '#5a341c')
    px(ctx, x + 9, y + 24, 6, 6, glass)
    px(ctx, x + 29, y + 24, 6, 6, glass)
    return
  }
  if (lv === 2) {
    shadow(ctx, x + 28, y + 46, 26)
    px(ctx, x + 2, y + 20, 52, 26, '#2a1810')
    px(ctx, x + 4, y + 22, 48, 22, wall)
    px(ctx, x + 4, y + 22, 8, 22, wallD)
    for (let row = 0; row < 7; row++) {
      const inset = row * 3
      px(ctx, x + inset, y + 20 - row * 3, 56 - inset * 2, 4, row % 2 ? roof : roofD)
      px(ctx, x + 2 + inset, y + 20 - row * 3, 6, 2, night ? '#b46850' : '#f08a58')
    }
    px(ctx, x + 40, y + 4, 7, 16, '#8d877c')
    smokePuffs(ctx, x + 42, y + 2, t, night)
    px(ctx, x + 22, y + 30, 10, 14, '#5a341c')
    px(ctx, x + 8, y + 28, 8, 8, glass)
    px(ctx, x + 38, y + 28, 8, 8, glass)
    px(ctx, x + 6, y + 42, 44, 3, '#8a5a32')
    return
  }
  shadow(ctx, x + 30, y + 58, 28)
  px(ctx, x + 4, y + 28, 52, 30, '#2a1810')
  px(ctx, x + 6, y + 30, 48, 26, wall)
  px(ctx, x + 8, y + 12, 44, 18, wall)
  px(ctx, x + 8, y + 12, 7, 18, wallD)
  for (let row = 0; row < 7; row++) {
    const inset = row * 3
    px(ctx, x + 2 + inset, y + 12 - row * 3, 52 - inset * 2, 4, row % 2 ? roof : roofD)
  }
  px(ctx, x + 40, y - 2, 7, 14, '#8d877c')
  smokePuffs(ctx, x + 42, y - 4, t, night)
  px(ctx, x + 22, y + 40, 10, 16, '#5a341c')
  px(ctx, x + 10, y + 34, 8, 8, glass)
  px(ctx, x + 38, y + 34, 8, 8, glass)
  px(ctx, x + 12, y + 16, 7, 7, glass)
  px(ctx, x + 34, y + 16, 7, 7, glass)
  px(ctx, x + 8, y + 52, 12, 4, '#6a3c22')
  px(ctx, x + 10, y + 50, 3, 3, '#e48ad0')
  px(ctx, x + 15, y + 50, 3, 3, '#fff4d8')
  px(ctx, x + 36, y + 52, 12, 4, '#6a3c22')
  px(ctx, x + 38, y + 50, 3, 3, '#e48ad0')
  px(ctx, x + 43, y + 50, 3, 3, '#f0d878')
}

function drawWindmill(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, t: number, night: boolean): void {
  const tall = lv >= 4 ? 46 : lv >= 2 ? 38 : 30
  const blade = lv >= 4 ? 30 : lv >= 2 ? 26 : 20
  shadow(ctx, x + 18, y + tall + 18, 16)
  if (lv >= 4) {
    px(ctx, x + 6, y + tall + 4, 26, 10, '#6a6258')
    px(ctx, x + 8, y + tall + 6, 22, 6, '#8a8478')
  }
  px(ctx, x + 8, y + 16, 22, tall, '#24160e')
  px(ctx, x + 10, y + 18, 18, tall - 4, night ? '#d2b888' : '#f4dfb4')
  px(ctx, x + 10, y + 18, 5, tall - 4, night ? '#a88858' : '#d2b07a')
  px(ctx, x + 15, y + tall + 2, 8, 12, '#5a341c')
  px(ctx, x + 13, y + 24, 5, 5, night ? '#f0d878' : '#8fd8f6')
  const cx = x + 19
  const cy = y + 16
  const ang = t * 1.15
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2
    const nx = Math.cos(a + Math.PI / 2)
    const ny = Math.sin(a + Math.PI / 2)
    for (let r = 4; r <= blade; r++) {
      const bx = cx + Math.cos(a) * r
      const by = cy + Math.sin(a) * r
      const half = r < 8 ? 1 : lv >= 2 ? 3 : 2
      for (let k = -half; k <= half; k++) {
        px(ctx, bx + nx * k, by + ny * k, 2, 2, Math.abs(k) === half ? '#5a341c' : r % 3 === 0 ? '#fff8ea' : '#e6c890')
      }
    }
  }
  px(ctx, cx - 3, cy - 3, 7, 7, '#24160e')
  px(ctx, cx - 2, cy - 2, 5, 5, '#e0b06a')
}

function drawTower(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  if (lv <= 1) {
    shadow(ctx, x + 12, y + 42, 12)
    px(ctx, x + 6, y + 16, 14, 26, '#1c1830')
    px(ctx, x + 8, y + 18, 10, 22, night ? '#3d4f86' : '#5d82c8')
    px(ctx, x + 9, y + 8, 8, 10, '#f0d060')
    px(ctx, x + 11, y + 4, 4, 6, Math.sin(t * 4) > 0 ? '#fff8c8' : '#ffe08a')
    return
  }
  const h = lv >= 4 ? 52 : 42
  shadow(ctx, x + 16, y + h + 8, 16)
  px(ctx, x + 4, y + 18, 26, h - 10, '#1c1830')
  px(ctx, x + 6, y + 20, 22, h - 14, night ? '#3d4f86' : '#5d82c8')
  px(ctx, x + 6, y + 20, 5, h - 14, night ? '#2c3a66' : '#3d5ea4')
  for (let i = 0; i < 4; i++) px(ctx, x + 8, y + 26 + i * 6, 16, 1, night ? '#2a3860' : '#4a6cb0')
  px(ctx, x + 2, y + 12, 30, 8, night ? '#334878' : '#4c70b4')
  px(ctx, x + 8, y + 4, 16, 10, night ? '#4a5e98' : '#7394d4')
  px(ctx, x + 12, y - 2, 8, 8, '#f0d060')
  const pulse = Math.sin(t * 4) > 0
  px(ctx, x + 14, y + (pulse ? -6 : -5), 4, 5, pulse ? '#fff6c0' : '#ffe08a')
  px(ctx, x + 10, y + 28, 5, 6, night ? '#f0d878' : '#c5ecff')
  px(ctx, x + 20, y + 28, 5, 6, night ? '#f0d878' : '#c5ecff')
  px(ctx, x + 12, y + h - 8, 8, 12, '#3a2a48')
  if (lv >= 4) {
    const a = t * 2
    px(ctx, x + 16 + Math.cos(a) * 16, y + 8 + Math.sin(a) * 6, 3, 3, '#fff6c0')
    px(ctx, x + 16 + Math.cos(a + 2) * 16, y + 8 + Math.sin(a + 2) * 6, 2, 2, '#ffe08a')
    px(ctx, x + 16 + Math.cos(a + 4) * 14, y + 10 + Math.sin(a + 4) * 5, 2, 2, '#fffbe0')
  }
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, t: number): void {
  shadow(ctx, x + 12, y + 16, lv >= 4 ? 16 : 12)
  const ring = lv >= 2 ? 13 : 10
  ellipse(ctx, x + 12, y + 14, ring, 5, '#6d675c')
  ellipse(ctx, x + 12, y + 13, ring - 3, 4, '#8d8474')
  px(ctx, x + 6, y + 10, 12, 3, '#6a3e22')
  const f = Math.floor(t * 10) % 3
  const tall = lv >= 4 ? 12 : lv >= 2 ? 9 : 7
  px(ctx, x + 7, y + 12 - tall - (f === 1 ? 1 : 0), lv >= 4 ? 12 : 9, tall, '#f0a030')
  px(ctx, x + 9, y + 8 - tall - (f === 2 ? 1 : 0), 5, tall - 2, '#ffe08a')
  if (lv >= 2) {
    px(ctx, x + 16, y + 8, 8, 6, '#6a5344')
    px(ctx, x + 17, y + 7, 6, 2, '#8a8478')
  }
  if (lv >= 4) {
    px(ctx, x - 2, y + 4, 3, 10, '#6a4528')
    px(ctx, x - 3, y + 2, 5, 4, '#ffe08a')
    px(ctx, x + 26, y + 4, 3, 10, '#6a4528')
    px(ctx, x + 25, y + 2, 5, 4, '#ffe08a')
  }
}

function drawLumber(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number): void {
  shadow(ctx, x + 16, y + 22, 14)
  if (lv <= 1) {
    px(ctx, x + 8, y + 12, 10, 8, '#6a4528')
    px(ctx, x + 10, y + 10, 6, 3, '#8a6238')
    px(ctx, x + 2, y + 16, 16, 4, '#c49258')
    px(ctx, x + 4, y + 12, 14, 4, '#8a5a32')
    return
  }
  if (lv <= 3) {
    px(ctx, x, y + 8, 28, 14, '#24160e')
    px(ctx, x + 2, y + 10, 24, 10, '#8a5a32')
    px(ctx, x + 4, y + 4, 20, 6, '#c49258')
    px(ctx, x + 18, y + 6, 8, 2, '#c5ccd2')
    px(ctx, x + 22, y + 4, 2, 8, '#8a9098')
    return
  }
  px(ctx, x - 2, y + 6, 36, 18, '#24160e')
  px(ctx, x, y + 8, 32, 14, '#8a5a32')
  for (let row = 0; row < 4; row++) px(ctx, x - 2 + row * 2, y + 4 - row * 2, 36 - row * 4, 3, row % 2 ? '#c45a38' : '#9a341c')
  px(ctx, x + 22, y + 2, 3, 12, '#8a9098')
  px(ctx, x + 18, y + 6, 12, 2, '#e8eef4')
  px(ctx, x + 4, y + 12, 10, 4, '#c49258')
}

function drawQuarry(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number): void {
  shadow(ctx, x + 14, y + 20, 12)
  blit(ctx, x, y + 8, ROCK, PALS.rock)
  blit(ctx, x + 10, y + 10, ROCK, PALS.rock)
  if (lv <= 1) return
  if (lv <= 3) {
    px(ctx, x + 18, y, 3, 18, '#6a4528')
    px(ctx, x + 10, y, 16, 3, '#8a5a32')
    px(ctx, x + 22, y + 4, 2, 8, '#c9a06a')
    px(ctx, x + 20, y + 12, 6, 5, '#9aa0a8')
    px(ctx, x + 4, y + 14, 8, 6, '#c5cad0')
    return
  }
  px(ctx, x - 2, y + 6, 32, 16, '#5a534c')
  px(ctx, x, y + 8, 28, 12, '#8a8478')
  px(ctx, x + 4, y + 2, 22, 6, '#6a6258')
  px(ctx, x + 20, y - 2, 3, 16, '#6a4528')
  px(ctx, x + 12, y - 2, 14, 3, '#8a5a32')
  px(ctx, x + 6, y + 10, 8, 6, '#c5cad0')
  px(ctx, x + 16, y + 10, 8, 6, '#9aa0a8')
}

function drawSmith(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, t: number): void {
  shadow(ctx, x + 14, y + 20, 12)
  if (lv <= 1) {
    px(ctx, x + 6, y + 12, 16, 6, '#4a4440')
    px(ctx, x + 8, y + 10, 12, 3, '#8a9098')
    px(ctx, x + 12, y + 6, 3, 6, '#6a4528')
    return
  }
  px(ctx, x, y + 8, 30, 14, '#24160e')
  px(ctx, x + 2, y + 10, 26, 10, '#6a5344')
  px(ctx, x + 4, y + 4, 22, 6, '#8a8478')
  px(ctx, x + 10, y + 12, 8, 5, Math.sin(t * 8) > 0 ? '#ffb040' : '#e07020')
  if (lv >= 3) {
    px(ctx, x + 22, y - 2, 6, 12, '#6a6258')
    if (Math.floor(t * 8) % 2 === 0) px(ctx, x + 24, y - 6, 2, 2, '#ffe08a')
    px(ctx, x + 2, y + 6, 2, 10, '#8a5a32')
    px(ctx, x + 1, y + 4, 4, 3, '#c5ccd2')
    px(ctx, x + 6, y + 5, 4, 2, '#e8eef4')
  }
}

function drawIslandBody(ctx: CanvasRenderingContext2D, tier: number, night: boolean, t: number): void {
  const g = tier * 2
  const grass = night ? '#3d7344' : '#5cb446'
  const grassD = night ? '#2c5834' : '#3a8634'
  const grassL = night ? '#4e8a52' : '#86d464'
  const dirt = night ? '#6a4a34' : '#a87448'
  const dirtD = night ? '#523828' : '#7c4e2e'
  const rock = night ? '#5c4c42' : '#8d6a50'
  const rockD = night ? '#3a302a' : '#5a4336'
  const rockL = night ? '#746256' : '#b89070'
  const moss = night ? '#2f6a38' : '#3f8a3c'

  ellipse(ctx, 120, 236, 106 + g, 40, grassD)
  ellipse(ctx, 120, 230, 100 + g, 38, grass)
  ellipse(ctx, 96, 220, 36, 10, grassL)
  ellipse(ctx, 146, 224, 28, 8, grassL)

  ellipse(ctx, 120, 232, 20, 9, '#c49a62')
  ellipse(ctx, 120, 232, 14, 6, '#dbb67c')
  for (let i = 0; i < 12; i++) {
    px(ctx, 48 + i * 5, 226 + Math.round(Math.sin(i * 0.55) * 3), 7, 3, i % 2 ? '#c9a56c' : '#d4b078')
  }
  for (let i = 0; i < 8; i++) px(ctx, 118, 214 + i * 2, 4, 3, '#c9a56c')
  for (let i = 0; i < 10; i++) {
    px(ctx, 126 + i * 5, 224 + Math.round(Math.cos(i * 0.5) * 3), 7, 3, '#c09a60')
  }

  for (let y = 0; y < 78; y++) {
    const taper = Math.floor(y * 1.15)
    const left = 16 - g + taper
    const right = 224 + g - taper
    if (right <= left) continue
    px(ctx, left, 258 + y, right - left, 1, y < 3 ? '#3a281c' : y < 8 ? dirt : y < 14 ? dirtD : y < 28 ? rock : rockD)
    if (y % 6 === 0) px(ctx, left + 6, 258 + y, 8, 1, rockL)
  }
  const facets: [number, number, number, number, string][] = [
    [36, 270, 16, 7, rockL], [64, 278, 14, 7, rock], [150, 272, 16, 7, rockL],
    [180, 280, 14, 6, rock], [52, 292, 14, 6, rockD], [96, 288, 12, 6, rockL],
    [140, 296, 14, 6, rock], [78, 308, 12, 5, rockD], [128, 312, 12, 5, rock],
  ]
  for (const [fx, fy, fw, fh, fc] of facets) {
    px(ctx, fx, fy, fw, fh, fc)
    px(ctx, fx, fy, fw, 1, rockL)
  }
  px(ctx, 34, 262, 3, 16, moss)
  px(ctx, 200, 264, 3, 18, moss)
  px(ctx, 70, 266, 2, 12, '#4e9a40')

  for (let i = 0; i < 24; i++) {
    const gx = 32 + ((i * 17) % 176)
    const gy = 210 + (i % 6) * 5
    px(ctx, gx, gy, 1, 3, grassD)
    px(ctx, gx + 1, gy + 1, 1, 2, grassL)
  }

  const water = night ? '#4d7ea8' : '#5ec0ee'
  const waterD = night ? '#3a6488' : '#348ec8'
  const waterL = night ? '#7eacc8' : '#b6e8fa'
  const foam = night ? '#9ec0d4' : '#f4fbff'
  for (let y = 0; y < 78; y++) {
    const wobble = ((y + Math.floor(t * 10)) % 6) - 2
    px(ctx, 108 + wobble, 258 + y, 6, 1, waterD)
    px(ctx, 114 + wobble, 258 + y, 8, 1, water)
    px(ctx, 122 + wobble, 259 + y, 5, 1, waterL)
    if (y % 5 === 0) px(ctx, 116 + wobble, 258 + y, 2, 2, foam)
  }
  ellipse(ctx, 120, 340, 20, 6, foam)
  ellipse(ctx, 120, 348, 28, 6, night ? '#6a8498' : '#ffffff')

  const bob = Math.sin(t * 1.5) * 2
  px(ctx, 4, 286 + bob, 14, 8, rock)
  px(ctx, 6, 283 + bob, 10, 4, dirt)
  px(ctx, 222, 294 - bob, 14, 8, rock)
  px(ctx, 224, 291 - bob, 10, 4, dirt)
}

function drawBalloon(ctx: CanvasRenderingContext2D, x: number, y: number, night: boolean): void {
  const bag = night ? '#c45a78' : '#e86a8a'
  const bagL = night ? '#e090a8' : '#ffb0c4'
  ellipse(ctx, x + 14, y + 12, 12, 14, '#2a1810')
  ellipse(ctx, x + 14, y + 12, 10, 12, bag)
  ellipse(ctx, x + 11, y + 8, 4, 5, bagL)
  px(ctx, x + 8, y + 22, 12, 2, '#f4e6c8')
  px(ctx, x + 10, y + 24, 2, 8, '#c9a06a')
  px(ctx, x + 16, y + 24, 2, 8, '#c9a06a')
  px(ctx, x + 8, y + 32, 12, 8, '#6a4528')
  px(ctx, x + 9, y + 33, 10, 6, '#c49258')
  px(ctx, x + 12, y + 35, 4, 2, '#ffe08a')
}

function drawVillager(ctx: CanvasRenderingContext2D, v: Villager, t: number): void {
  const pal = { ...VILLAGER_PALS[v.look], a: '#d0d6de', A: '#8a9098' }
  const frame =
    v.phase === 'walk'
      ? Math.floor(t * 6 + v.look) % 2 === 0
        ? VILLAGER_WALK
        : VILLAGER_IDLE
      : v.phase === 'work' || v.phase === 'fight'
        ? Math.floor(t * 8) % 2 === 0
          ? VILLAGER_WORK
          : VILLAGER_IDLE
        : VILLAGER_IDLE
  const bob = v.phase === 'walk' ? Math.floor(t * 8) % 2 : 0
  const x = (v.x | 0) - 9
  const y = (v.y | 0) - 18 - bob
  shadow(ctx, v.x | 0, (v.y | 0) + 1, 9)
  blit(ctx, x, y, frame, pal, v.facing < 0)
  if (v.look === 2) blit(ctx, x, y - 3, HAT_STRAW, pal, v.facing < 0)
  if (v.bubble) {
    px(ctx, x + 3, y - 14, 14, 12, '#24160e')
    px(ctx, x + 4, y - 13, 12, 10, '#fff8ee')
    px(ctx, x + 8, y - 3, 3, 2, '#fff8ee')
    const icon =
      v.bubble === 'heart' ? 'heart' : v.bubble === 'coin' ? 'coin' : v.bubble === 'wood' ? 'wood' : v.bubble === 'stone' ? 'stone' : v.bubble === 'crop' ? 'crop' : 'gel'
    const { rows, pal: ip } = iconRows(icon)
    blit(ctx, x + 5, y - 12, rows, ip)
  }
}

function drawMonster(
  ctx: CanvasRenderingContext2D,
  kind: 'slime' | 'goblin' | 'sprite',
  x: number,
  y: number,
  t: number,
  hit: boolean,
  boss: boolean,
): void {
  const bob = Math.floor(t * 5) % 2
  const scale = boss ? 2 : 1
  shadow(ctx, x + 9 * scale, y + 13 * scale, 10 * scale)
  if (boss) {
    ellipse(ctx, x + 16, y + 10, 20, 16, 'rgba(255, 210, 90, 0.28)')
    if (kind === 'goblin' || kind === 'sprite') {
      px(ctx, x + 6, y - 10 - bob, 3, 8, '#f4e6c8')
      px(ctx, x + 23, y - 10 - bob, 3, 8, '#f4e6c8')
      px(ctx, x + 4, y - 14 - bob, 3, 5, '#ffe08a')
      px(ctx, x + 25, y - 14 - bob, 3, 5, '#ffe08a')
    } else {
      px(ctx, x + 10, y - 8 - bob, 12, 4, '#e0b03a')
      px(ctx, x + 12, y - 12 - bob, 3, 5, '#ffe08a')
      px(ctx, x + 18, y - 12 - bob, 3, 5, '#ffe08a')
    }
  }
  if (kind === 'slime') blit(ctx, x, y - bob, SLIME, hit ? { ...PALS.slime, g: '#d8f0a0', G: '#b6e090' } : PALS.slime, false, scale)
  if (kind === 'goblin') blit(ctx, x, y - bob, GOBLIN, hit ? { ...PALS.goblin, w: '#ffffff' } : PALS.goblin, false, scale)
  if (kind === 'sprite') {
    if (Math.floor(t * 6) % 2 === 0) ellipse(ctx, x + 9 * scale, y + 4, 10 * scale, 8 * scale, 'rgba(196,160,255,0.28)')
    blit(ctx, x, y - bob, SPRITE, hit ? { ...PALS.sprite, p: '#efe4ff' } : PALS.sprite, false, scale)
  }
}

function drawPine(ctx: CanvasRenderingContext2D, x: number, y: number, night: boolean, scale = 1): void {
  shadow(ctx, x + 11 * scale, y + 24 * scale, 8 * scale)
  const pal = night
    ? { ...PALS.tree, g: '#2f6a38', G: '#1e4a28', L: '#4e8a48', t: '#5a3a22', T: '#6a4830', o: '#142818' }
    : PALS.tree
  blit(ctx, x, y, TREE, pal, false, scale)
}

function drawGarden(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  px(ctx, cx, cy, 12, 8, '#5a3c22')
  px(ctx, cx + 1, cy + 1, 10, 6, '#7a5230')
  blit(ctx, cx + 1, cy - 5, CROP, PALS.crop)
  px(ctx, cx - 1, cy - 1, 1, 10, '#8a5a32')
  px(ctx, cx + 12, cy - 1, 1, 10, '#8a5a32')
}

export function renderScene(ctx: CanvasRenderingContext2D, state: GameState, scene: SceneId, t: number): void {
  ctx.imageSmoothingEnabled = false
  const night = state.lowKey
  if (scene === 'island') renderIsland(ctx, state, t, night)
  else if (scene === 'mine') renderMine(ctx, state, t, night)
  else renderForest(ctx, state, t, night)
  for (const p of state.particles) px(ctx, p.x, p.y, 2, 2, p.color)
}

function renderIsland(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  ditherSky(ctx, night)
  cloudSea(ctx, night, t, false)
  drawIslandBody(ctx, state.islandTier, night, t)
  if (state.balloon) drawBalloon(ctx, state.balloon.x, state.balloon.y, night)
  const tier = state.islandTier
  const items: DrawItem[] = []
  const addTree = (x: number, y: number) => {
    items.push({ y: y + 25, draw: () => drawPine(ctx, x, y, night) })
  }
  addTree(4, 196)
  addTree(18, 188)
  addTree(206, 192)
  addTree(220, 204)
  if (tier >= 1) addTree(0, 214)
  if (tier >= 2) addTree(224, 216)

  items.push({ y: 228, draw: () => drawCottage(ctx, 22, 176, state.buildings.cottage, night, t) })
  if (state.buildings.windmill > 0) {
    items.push({ y: 220, draw: () => drawWindmill(ctx, 96, 168, state.buildings.windmill, t, night) })
  }
  if (state.buildings.tower > 0) {
    items.push({ y: 222, draw: () => drawTower(ctx, 168, 162, state.buildings.tower, night, t) })
  }
  if (state.buildings.lumber > 0) {
    items.push({ y: 246, draw: () => drawLumber(ctx, 28, 228, state.buildings.lumber) })
  }
  if (state.buildings.smith > 0) {
    items.push({ y: 248, draw: () => drawSmith(ctx, 176, 230, state.buildings.smith, t) })
  }
  if (state.buildings.quarry > 0) {
    items.push({ y: 250, draw: () => drawQuarry(ctx, 188, 236, state.buildings.quarry) })
  }
  items.push({ y: 242, draw: () => drawCampfire(ctx, 108, 220, state.buildings.campfire, t) })

  for (let i = 0; i < 5 + tier; i++) {
    const cx = 40 + i * 14
    items.push({ y: 258, draw: () => drawGarden(ctx, cx, 248) })
  }

  const flowers: [number, number, boolean][] = [
    [48, 220, true], [78, 214, false], [150, 218, true], [196, 224, false], [60, 236, true], [188, 214, true],
  ]
  for (const [fx, fy, pink] of flowers) {
    items.push({ y: fy + 5, draw: () => blit(ctx, fx, fy, pink ? FLOWER_P : FLOWER_W, pink ? PALS.flowerP : PALS.flowerW) })
  }
  for (const v of state.villagers) {
    if (sceneOf(v) === 'island') items.push({ y: v.y, draw: () => drawVillager(ctx, v, t) })
  }
  items.sort((a, b) => a.y - b.y)
  for (const item of items) item.draw()
}

function renderMine(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  const deep = night ? '#0c0e14' : '#16110e'
  const rock = night ? '#2a2420' : '#3a3028'
  const rockL = night ? '#3a342e' : '#524438'
  const rockD = night ? '#1c1814' : '#261e18'
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, deep)
  for (let y = 0; y < 150; y++) {
    const inset = Math.floor(Math.pow(Math.max(0, 150 - y) / 150, 1.15) * 56)
    px(ctx, inset, y, CANVAS_W - inset * 2, 1, y < 40 ? rockD : rock)
    if (y % 5 === 0) px(ctx, inset + 8, y, 10, 1, rockL)
  }
  for (let i = 0; i < 11; i++) {
    const sx = 16 + i * 20
    const len = 16 + (i % 4) * 5
    px(ctx, sx, 18 + (i % 3) * 4, 4, len, rockL)
    px(ctx, sx + 1, 18 + (i % 3) * 4, 2, len - 2, '#7a6854')
    px(ctx, sx + 1, 18 + (i % 3) * 4 + len, 2, 4, '#c8b8a0')
  }
  for (let y = 140; y < CANVAS_H; y++) {
    px(ctx, 0, y, 28, 1, y % 5 === 0 ? rockL : rock)
    px(ctx, 212, y, 28, 1, y % 6 === 0 ? rockD : '#322820')
  }
  for (let y = 168; y < CANVAS_H; y++) {
    const u = (y - 168) / (CANVAS_H - 168)
    const left = Math.floor(30 - u * 12)
    const right = Math.floor(210 + u * 12)
    px(ctx, left, y, right - left, 1, night ? (y < 280 ? '#3a322c' : '#322a24') : y < 280 ? '#645444' : '#5a4a3a')
  }
  for (let i = 0; i < 36; i++) {
    px(ctx, 40 + ((i * 29) % 160), 190 + ((i * 17) % 200), 8, 3, night ? '#463c34' : i % 2 ? '#74604c' : '#4e4034')
  }

  px(ctx, 22, 128, 10, 250, '#4a301c')
  px(ctx, 24, 130, 4, 246, '#8a5a32')
  px(ctx, 208, 128, 10, 250, '#4a301c')
  px(ctx, 212, 130, 4, 246, '#7a4e2c')
  px(ctx, 22, 136, 196, 9, '#5a3a22')
  px(ctx, 26, 138, 188, 4, '#8a5a32')
  px(ctx, 28, 176, 184, 6, '#6a4528')

  const glow = Math.sin(t * 5) > 0
  for (const lx of [40, 112, 184]) {
    ellipse(ctx, lx + 5, 168, 16, 12, glow ? 'rgba(255,206,80,0.32)' : 'rgba(255,180,60,0.18)')
    px(ctx, lx + 4, 150, 2, 12, '#c9a06a')
    px(ctx, lx, 162, 10, 12, '#5a3a22')
    px(ctx, lx + 2, 165, 6, 6, glow ? '#ffe08a' : '#f0c050')
  }

  const spark = Math.floor(t * 4) % 2
  blit(ctx, 40, 230, ORE_IRON, spark ? { ...PALS.oreIron, S: '#ffffff' } : PALS.oreIron)
  blit(ctx, 78, 248, ORE_GOLD, PALS.oreGold)
  blit(ctx, 150, 226, CRYSTAL_P, spark ? { ...PALS.crystalP, P: '#f4e8ff' } : PALS.crystalP)
  blit(ctx, 176, 246, CRYSTAL_B, PALS.crystalB)
  blit(ctx, 188, 258, CRYSTAL_P, PALS.crystalP)
  blit(ctx, 36, 300, ROCK, PALS.rock)
  blit(ctx, 70, 330, ROCK, PALS.rock)
  blit(ctx, 190, 310, ROCK, PALS.rock)
  px(ctx, 54, 340, 16, 12, '#5a3a22')
  px(ctx, 56, 338, 12, 4, '#c49258')
  px(ctx, 168, 336, 16, 12, '#5a3a22')

  for (let i = 0; i < 12; i++) px(ctx, 36 + i * 14, 368, 5, 10, '#5a3a22')
  px(ctx, 32, 370, 176, 3, '#c5ccd4')
  px(ctx, 32, 378, 176, 3, '#8a9098')
  px(ctx, 128, 350, 30, 16, '#4a382c')
  px(ctx, 130, 346, 26, 6, '#8d949c')
  px(ctx, 134, 348, 6, 3, '#e8c84a')
  px(ctx, 144, 348, 5, 3, '#c09cff')
  px(ctx, 132, 364, 6, 6, '#1a120c')
  px(ctx, 150, 364, 6, 6, '#1a120c')

  if (state.buildings.quarry > 0) {
    px(ctx, 34, 188, 22, 14, '#6a5344')
    px(ctx, 36, 184, 18, 5, '#8a8478')
  }

  const items: DrawItem[] = []
  for (const v of state.villagers) {
    if (sceneOf(v) === 'mine') items.push({ y: v.y, draw: () => drawVillager(ctx, v, t) })
  }
  items.sort((a, b) => a.y - b.y)
  for (const item of items) item.draw()
}

function renderForest(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  ditherSky(ctx, night)
  cloudSea(ctx, night, t, true)

  const hill = night ? '#243830' : '#6a9a78'
  const hillD = night ? '#1c2e28' : '#547e64'
  ellipse(ctx, 50, 168, 70, 28, hillD)
  ellipse(ctx, 140, 172, 90, 30, hill)
  ellipse(ctx, 220, 166, 60, 24, hillD)
  ellipse(ctx, 120, 180, 70, 16, night ? '#2a4034' : '#7aaa84')

  const distant = [4, 18, 34, 50, 66, 150, 166, 184, 202, 220]
  for (const dx of distant) {
    const base = 158 + (dx % 6)
    px(ctx, dx + 6, base - 16, 4, 16, night ? '#1a2c24' : '#2a5234')
    ellipse(ctx, dx + 8, base - 20, 9, 10, night ? '#22362c' : '#356440')
    ellipse(ctx, dx + 8, base - 28, 6, 8, night ? '#2a4034' : '#4a7850')
  }

  px(ctx, 0, 188, CANVAS_W, 232, night ? '#274830' : '#4c8c3a')
  px(ctx, 0, 280, CANVAS_W, 140, night ? '#223e2a' : '#3d7832')
  for (let i = 0; i < 80; i++) {
    const gx = (i * 29) % CANVAS_W
    const gy = 196 + (i * 17) % 200
    px(ctx, gx, gy, 1, 4, night ? '#34583a' : '#6aaa48')
    if (i % 3 === 0) px(ctx, gx + 8, gy + 6, 7, 3, night ? '#3a5a40' : '#78b854')
  }
  ellipse(ctx, 120, 292, 64, 20, night ? '#345640' : '#68b050')

  for (let i = 0; i < 16; i++) {
    const tx = 48 + i * 9
    const ty = 286 + Math.round(Math.sin(i * 0.42) * 8)
    px(ctx, tx, ty, 12, 8, night ? '#5a4a30' : '#c4a06a')
    px(ctx, tx + 2, ty + 2, 6, 3, night ? '#6a5840' : '#dbb67c')
  }

  const items: DrawItem[] = []
  const addTree = (x: number, groundY: number, scale = 1) => {
    const top = Math.max(190, groundY - 25 * scale)
    items.push({ y: groundY, draw: () => drawPine(ctx, x, top, night, scale) })
  }
  addTree(-6, 230, 2)
  addTree(16, 248, 1)
  addTree(-4, 290, 2)
  addTree(18, 340, 2)
  addTree(4, 390, 1)
  addTree(196, 236, 2)
  addTree(214, 260, 1)
  addTree(200, 320, 2)
  addTree(216, 370, 2)
  addTree(188, 400, 1)

  items.push({ y: 300, draw: () => blit(ctx, 52, 288, ROCK, PALS.rock) })
  items.push({ y: 318, draw: () => blit(ctx, 176, 306, ROCK, PALS.rock) })
  items.push({
    y: 330,
    draw: () => {
      px(ctx, 40, 320, 12, 10, '#6a4528')
      px(ctx, 42, 318, 8, 4, '#8a6238')
    },
  })
  items.push({ y: 350, draw: () => blit(ctx, 70, 342, FLOWER_P, PALS.flowerP) })
  items.push({ y: 360, draw: () => blit(ctx, 160, 352, FLOWER_W, PALS.flowerW) })

  for (const m of state.monsters) {
    items.push({
      y: m.y + 12,
      draw: () => {
        drawMonster(ctx, m.kind, m.x | 0, (m.y | 0) - (m.boss ? 22 : 10), t + m.anim, m.hitT > 0, Boolean(m.boss))
        if (!m.boss) {
          const ratio = Math.max(0, m.hp / m.maxHp)
          px(ctx, (m.x | 0) - 1, (m.y | 0) - 16, 18, 4, '#24160e')
          px(ctx, m.x | 0, (m.y | 0) - 15, Math.round(16 * ratio), 2, ratio > 0.35 ? '#6ad06a' : '#e24b5a')
        }
      },
    })
  }
  for (const v of state.villagers) {
    if (sceneOf(v) === 'forest') items.push({ y: v.y, draw: () => drawVillager(ctx, v, t) })
  }
  items.sort((a, b) => a.y - b.y)
  for (const item of items) item.draw()
}

export function drawPortrait(ctx: CanvasRenderingContext2D, look: 0 | 1 | 2): void {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 32, 32)
  const pal = VILLAGER_PALS[look]
  blit(ctx, 7, 10, VILLAGER_IDLE, pal)
  if (look === 2) blit(ctx, 7, 7, HAT_STRAW, pal)
}

export function drawIcon(ctx: CanvasRenderingContext2D, icon: string): void {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 16, 16)
  const { rows, pal } = iconRows(icon)
  const ox = Math.max(0, Math.floor((16 - (rows[0]?.length ?? 0)) / 2))
  const oy = Math.max(0, Math.floor((16 - rows.length) / 2))
  blit(ctx, ox, oy, rows, pal)
}
