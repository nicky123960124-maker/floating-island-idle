import { CANVAS_H, CANVAS_W } from './data'
import { sceneOf } from './engine'
import {
  COTTAGE,
  CROP,
  CRYSTAL_B,
  CRYSTAL_P,
  FLOWER_P,
  FLOWER_W,
  GOBLIN,
  HAT_STRAW,
  MILL,
  ORE_GOLD,
  ORE_IRON,
  PALS,
  ROCK,
  SLIME,
  SPRITE,
  TOWER,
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
    for (let i = 0; i < 56; i++) {
      const x = (i * 47 + 11) % CANVAS_W
      const y = (i * 29 + 7) % 86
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
  puff(ctx, ((drift) % (CANVAS_W + 80)) - 40, 10, 1, night)
  puff(ctx, ((90 + drift * 0.55) % (CANVAS_W + 80)) - 40, 26, 1, night)
  puff(ctx, ((190 + drift * 0.35) % (CANVAS_W + 80)) - 40, 8, 1, night)
  puff(ctx, ((40 + drift * 0.7) % (CANVAS_W + 70)) - 30, 40, 1, night)
  if (skyOnly) return
  puff(ctx, -28, 176, 2, night)
  puff(ctx, 48, 196, 2, night)
  puff(ctx, 150, 188, 2, night)
  puff(ctx, 236, 200, 2, night)
  puff(ctx, -8, 214, 2, night)
  puff(ctx, 120, 216, 2, night)
  puff(ctx, 220, 214, 2, night)
  puff(ctx, 70, 208, 1, night)
  puff(ctx, 250, 188, 1, night)
}

function drawCottage(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  shadow(ctx, x + 48, y + 50, 40)
  blit(ctx, x, y, COTTAGE, night ? PALS.cottageNight : PALS.cottage, false, 2)
  const smoke = Math.floor(t * 2.2) % 6
  px(ctx, x + 84, y - 4 - smoke, 6, 5, night ? '#7a8494' : '#f7f1e8')
  px(ctx, x + 90, y - 12 - smoke, 6, 5, night ? '#646e7c' : '#fffaf4')
  px(ctx, x + 82, y - 18 - smoke, 5, 4, night ? '#525c6a' : '#ffffff')
  if (lv >= 2) px(ctx, x + 24, y + 46, 48, 4, '#7a4e2c')
  if (lv >= 3) {
    px(ctx, x + 18, y + 44, 8, 5, '#e48ad0')
    px(ctx, x + 68, y + 44, 8, 5, '#fff4d8')
  }
}

function drawWindmill(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, night: boolean): void {
  shadow(ctx, x + 28, y + 54, 24)
  const cx = x + 28
  const cy = y + 22
  const ang = t * 1.15
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2
    const nx = Math.cos(a + Math.PI / 2)
    const ny = Math.sin(a + Math.PI / 2)
    for (let r = 6; r <= 34; r++) {
      const bx = cx + Math.cos(a) * r
      const by = cy + Math.sin(a) * r
      const half = r < 12 ? 2 : 4
      for (let k = -half; k <= half; k++) {
        const edge = Math.abs(k) === half
        const cloth = r % 4 === 0 ? '#fff8ea' : '#e6c890'
        px(ctx, bx + nx * k, by + ny * k, 2, 2, edge ? '#5a341c' : cloth)
      }
    }
  }
  blit(ctx, x + 4, y + 24, MILL, night ? PALS.millNight : PALS.mill, false, 2)
  px(ctx, cx - 4, cy - 4, 9, 9, '#24160e')
  px(ctx, cx - 2, cy - 2, 5, 5, '#e0b06a')
}

function drawTower(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  shadow(ctx, x + 32, y + 58, 26)
  blit(ctx, x, y, TOWER, night ? PALS.towerNight : PALS.tower, false, 2)
  const pulse = Math.sin(t * 4) > 0
  if (pulse) {
    px(ctx, x + 26, y - 2, 10, 3, '#fff6c0')
    px(ctx, x + 30, y - 6, 3, 3, '#fffbe0')
    px(ctx, x + 20, y + 4, 3, 3, '#fff6c0')
    px(ctx, x + 40, y + 4, 3, 3, '#fff6c0')
  }
  if (lv >= 2) px(ctx, x + 14, y + 54, 36, 3, '#c9a06a')
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  shadow(ctx, x + 12, y + 18, 14)
  ellipse(ctx, x + 12, y + 16, 14, 6, '#5e584e')
  ellipse(ctx, x + 12, y + 15, 11, 5, '#8a8070')
  const stones = [
    [0, 14], [5, 18], [12, 20], [19, 18], [23, 14], [19, 11], [12, 10], [5, 11],
  ]
  for (const [sx, sy] of stones) {
    px(ctx, x + sx, y + sy, 4, 3, '#9a9284')
    px(ctx, x + sx + 1, y + sy, 2, 1, '#c8c0b0')
  }
  px(ctx, x + 6, y + 12, 12, 3, '#6a3e22')
  px(ctx, x + 8, y + 10, 10, 3, '#8a5430')
  const f = Math.floor(t * 10) % 3
  px(ctx, x + 7, y + 4 - (f === 1 ? 1 : 0), 10, 9, '#f0a030')
  px(ctx, x + 9, y + 1 - (f === 2 ? 1 : 0), 6, 8, '#ffe08a')
  px(ctx, x + 6, y + 7, 3, 5, '#e05020')
  px(ctx, x + 15, y + 7, 3, 5, '#e05020')
  if (f !== 1) px(ctx, x + 11, y - 2, 2, 3, '#ffd070')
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

  ellipse(ctx, 160, 128, 140 + g, 36, grassD)
  ellipse(ctx, 160, 122, 134 + g, 34, grass)
  ellipse(ctx, 132, 112, 52, 12, grassL)
  ellipse(ctx, 196, 116, 40, 10, grassL)

  // dirt plaza and winding paths, kept on the grass
  ellipse(ctx, 160, 124, 24, 11, '#c49a62')
  ellipse(ctx, 160, 124, 18, 8, '#dbb67c')
  for (let i = 0; i < 16; i++) {
    const px0 = 72 + i * 5
    const py0 = 118 + Math.round(Math.sin(i * 0.55) * 3)
    px(ctx, px0, py0, 8, 4, i % 2 ? '#c9a56c' : '#d4b078')
  }
  for (let i = 0; i < 10; i++) {
    px(ctx, 156, 108 + i * 2, 5, 3, '#c9a56c')
  }
  for (let i = 0; i < 12; i++) {
    const px0 = 168 + i * 5
    const py0 = 116 + Math.round(Math.cos(i * 0.5) * 3)
    px(ctx, px0, py0, 8, 4, '#c09a60')
  }

  // rocky underside: dark rim, then irregular stone facets
  for (let y = 0; y < 64; y++) {
    const taper = Math.floor(y * 1.62)
    const left = 24 - g + taper
    const right = 296 + g - taper
    if (right <= left) continue
    px(ctx, left, 148 + y, right - left, 1, y < 3 ? '#3a281c' : y < 10 ? dirt : rockD)
  }
  for (let y = 0; y < 58; y++) {
    const taper = Math.floor(y * 1.62)
    const left = 28 - g + taper
    const right = 292 + g - taper
    if (right - left < 8) continue
    const tone = y < 8 ? dirt : y < 18 ? dirtD : ((y / 6) | 0) % 2 === 0 ? rock : rockD
    px(ctx, left, 150 + y, right - left, 1, tone)
  }
  const facets: [number, number, number, number, string][] = [
    [48, 158, 18, 8, rockL], [78, 166, 14, 7, rock], [112, 160, 16, 9, rockL],
    [188, 162, 18, 8, rock], [224, 158, 16, 8, rockL], [250, 168, 12, 7, rock],
    [64, 178, 16, 8, rockD], [100, 184, 14, 7, rock], [140, 176, 12, 6, rockL],
    [196, 182, 16, 8, rockD], [230, 176, 14, 7, rock], [86, 194, 12, 6, rockL],
    [150, 192, 14, 7, rock], [200, 196, 12, 6, rockD], [120, 204, 10, 5, rockD],
    [176, 206, 10, 5, rock],
  ]
  for (const [fx, fy, fw, fh, fc] of facets) {
    px(ctx, fx, fy, fw, fh, fc)
    px(ctx, fx, fy, fw, 1, rockL)
    px(ctx, fx, fy + fh - 1, fw, 1, '#3a2a20')
  }
  for (let i = 0; i < 22; i++) {
    const rx = 52 + ((i * 29) % 210)
    const ry = 164 + (i % 6) * 6
    px(ctx, rx, ry, 2, 1, '#3a2a20')
  }
  px(ctx, 48, 150, 3, 18, moss)
  px(ctx, 50, 166, 2, 12, '#2f6e34')
  px(ctx, 46, 158, 2, 8, '#4e9a40')
  px(ctx, 262, 152, 3, 20, moss)
  px(ctx, 264, 170, 2, 12, '#2f6e34')
  px(ctx, 90, 154, 2, 14, '#4e9a40')
  px(ctx, 220, 156, 2, 12, moss)

  for (let i = 0; i < 28; i++) {
    const gx = 46 + ((i * 19) % 228)
    const gy = 104 + (i % 6) * 5
    px(ctx, gx, gy, 1, 3, grassD)
    px(ctx, gx + 1, gy + 1, 1, 2, grassL)
  }

  const water = night ? '#4d7ea8' : '#5ec0ee'
  const waterD = night ? '#3a6488' : '#348ec8'
  const waterL = night ? '#7eacc8' : '#b6e8fa'
  const foam = night ? '#9ec0d4' : '#f4fbff'
  for (let y = 0; y < 58; y++) {
    const wobble = ((y + Math.floor(t * 10)) % 6) - 2
    px(ctx, 150 + wobble, 148 + y, 7, 1, waterD)
    px(ctx, 157 + wobble, 148 + y, 9, 1, water)
    px(ctx, 166 + wobble, 149 + y, 6, 1, waterL)
    px(ctx, 172 + wobble, 150 + y, 5, 1, water)
    if (y % 5 === 0) px(ctx, 160 + wobble, 148 + y, 2, 2, foam)
  }
  const drip = Math.floor(t * 16) % 16
  px(ctx, 158, 152 + drip, 3, 5, foam)
  px(ctx, 168, 156 + ((drip + 7) % 16), 3, 4, foam)
  ellipse(ctx, 164, 206, 22, 7, foam)
  ellipse(ctx, 164, 214, 30, 6, night ? '#6a8498' : '#ffffff')
  ellipse(ctx, 148, 210, 14, 5, night ? '#8aa0b0' : '#e8f6ff')
  ellipse(ctx, 180, 212, 12, 4, night ? '#7a94a8' : '#f7fdff')

  const bob = Math.sin(t * 1.5) * 2
  px(ctx, 8, 166 + bob, 16, 9, rock)
  px(ctx, 11, 163 + bob, 10, 4, dirt)
  px(ctx, 294, 174 - bob, 16, 9, rock)
  px(ctx, 297, 171 - bob, 10, 4, dirt)
  if (tier >= 1) {
    px(ctx, 4, 138 + bob, 16, 9, rock)
    px(ctx, 6, 135 + bob, 10, 4, grass)
  }
  if (tier >= 2) {
    px(ctx, 300, 142 - bob, 16, 9, rock)
    px(ctx, 303, 139 - bob, 10, 4, grass)
  }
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
): void {
  const bob = Math.floor(t * 5) % 2
  shadow(ctx, x + 9, y + 13, 10)
  if (kind === 'slime') blit(ctx, x, y - bob, SLIME, hit ? { ...PALS.slime, g: '#d8f0a0', G: '#b6e090' } : PALS.slime)
  if (kind === 'goblin') blit(ctx, x, y - bob, GOBLIN, hit ? { ...PALS.goblin, w: '#ffffff' } : PALS.goblin)
  if (kind === 'sprite') {
    const glow = Math.floor(t * 6) % 2 === 0
    if (glow) ellipse(ctx, x + 9, y + 4, 10, 8, 'rgba(196,160,255,0.28)')
    blit(ctx, x, y - bob, SPRITE, hit ? { ...PALS.sprite, p: '#efe4ff' } : PALS.sprite)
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
  px(ctx, cx, cy, 13, 9, '#5a3c22')
  px(ctx, cx + 1, cy + 1, 11, 7, '#7a5230')
  px(ctx, cx + 1, cy + 2, 11, 1, '#8a6238')
  px(ctx, cx + 1, cy + 5, 11, 1, '#6a4428')
  blit(ctx, cx + 2, cy - 5, CROP, PALS.crop)
  px(ctx, cx + 3, cy - 7, 1, 3, '#6aaa3a')
  px(ctx, cx + 6, cy - 8, 1, 4, '#e8c84a')
  px(ctx, cx + 9, cy - 7, 1, 3, '#6aaa3a')
  px(ctx, cx - 1, cy - 1, 1, 11, '#8a5a32')
  px(ctx, cx + 13, cy - 1, 1, 11, '#8a5a32')
  px(ctx, cx - 1, cy - 1, 15, 1, '#a06a3a')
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
  const tier = state.islandTier
  const items: DrawItem[] = []

  const addTree = (x: number, y: number) => {
    items.push({ y: y + 25, draw: () => drawPine(ctx, x, y, night) })
  }
  addTree(2, 96)
  addTree(286, 98)
  addTree(8, 112)
  addTree(292, 114)
  if (tier >= 1) addTree(0, 120)
  if (tier >= 2) addTree(300, 118)

  items.push({ y: 138, draw: () => drawCottage(ctx, 28, 78, state.buildings.cottage, night, t) })
  if (state.buildings.windmill > 0) items.push({ y: 124, draw: () => drawWindmill(ctx, 124, 58, t, night) })
  if (state.buildings.tower > 0) items.push({ y: 128, draw: () => drawTower(ctx, 214, 58, state.buildings.tower, night, t) })
  if (state.buildings.lumber > 0) {
    items.push({
      y: 138,
      draw: () => {
        shadow(ctx, 50, 140, 12)
        px(ctx, 36, 124, 26, 16, '#24160e')
        px(ctx, 38, 126, 22, 12, '#8a5a32')
        px(ctx, 40, 120, 16, 7, '#c49258')
        px(ctx, 42, 128, 8, 3, '#6a4228')
      },
    })
  }
  if (state.buildings.smith > 0) {
    items.push({
      y: 140,
      draw: () => {
        shadow(ctx, 252, 142, 12)
        px(ctx, 236, 124, 28, 18, '#24160e')
        px(ctx, 238, 126, 24, 14, '#6a5344')
        px(ctx, 242, 118, 14, 9, '#8a8478')
        px(ctx, 246, 114, 6, 5, '#c45a38')
      },
    })
  }
  if (state.buildings.quarry > 0) items.push({ y: 142, draw: () => blit(ctx, 250, 128, ROCK, PALS.rock) })

  items.push({ y: 134, draw: () => drawCampfire(ctx, 148, 112, t) })

  for (let i = 0; i < 5 + tier; i++) {
    const cx = 64 + i * 15
    items.push({ y: 146, draw: () => drawGarden(ctx, cx, 136) })
  }
  pxFence(ctx)

  const flowers: [number, number, boolean][] = [
    [58, 124, true], [92, 118, false], [118, 128, true], [198, 122, false],
    [236, 128, true], [78, 112, false], [248, 118, true], [108, 108, false],
    [180, 130, true], [40, 120, false],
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

function pxFence(ctx: CanvasRenderingContext2D): void {
  px(ctx, 60, 134, 1, 12, '#8a5a32')
  px(ctx, 142, 134, 1, 12, '#8a5a32')
}

function renderMine(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  const deep = night ? '#0c0e14' : '#16110e'
  const rock = night ? '#2a2420' : '#3a3028'
  const rockL = night ? '#3a342e' : '#524438'
  const rockD = night ? '#1c1814' : '#261e18'
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, deep)

  // cave mouth and textured ceiling
  for (let y = 0; y < 92; y++) {
    const inset = Math.floor(Math.pow(Math.max(0, 92 - y) / 92, 1.2) * 78)
    px(ctx, 0, y, CANVAS_W, 1, deep)
    px(ctx, inset, y, CANVAS_W - inset * 2, 1, y < 28 ? rockD : rock)
    if (y % 4 === 0) {
      px(ctx, inset + 8 + (y % 11), y, 10, 1, rockL)
      px(ctx, CANVAS_W - inset - 24, y, 8, 1, rockD)
    }
  }
  for (let i = 0; i < 13; i++) {
    const sx = 22 + i * 22
    const top = 6 + (i % 4) * 3
    const len = 12 + (i % 5) * 4
    px(ctx, sx, top, 4, len, rockL)
    px(ctx, sx + 1, top, 2, len - 1, '#6a5848')
    px(ctx, sx + 1, top + len, 2, 4, '#8a7460')
    px(ctx, sx, top + len + 3, 4, 2, '#c8b8a0')
  }

  // side walls
  for (let y = 78; y < CANVAS_H; y++) {
    const jag = (y * 3) % 7
    px(ctx, 0, y, 36 + (jag % 3), 1, y % 5 === 0 ? rockL : rock)
    px(ctx, 284 - (jag % 3), y, 36 + (jag % 3), 1, y % 6 === 0 ? rockD : '#322820')
  }
  for (let i = 0; i < 36; i++) {
    px(ctx, 4 + (i * 9) % 28, 86 + (i * 13) % 140, 7, 4, i % 2 ? rockL : rockD)
    px(ctx, 286 + (i * 7) % 26, 90 + (i * 11) % 136, 7, 4, i % 2 ? '#4a3c30' : rockD)
  }

  // perspective stone floor
  for (let y = 118; y < CANVAS_H; y++) {
    const u = (y - 118) / (CANVAS_H - 118)
    const left = Math.floor(40 - u * 18)
    const right = Math.floor(280 + u * 18)
    const tone = night ? (y < 170 ? '#3a322c' : '#322a24') : y < 170 ? '#645444' : '#5a4a3a'
    px(ctx, left, y, right - left, 1, tone)
  }
  for (let i = 0; i < 46; i++) {
    const sx = 52 + ((i * 37) % 210)
    const sy = 132 + ((i * 19) % 96)
    px(ctx, sx, sy, 8, 3, night ? (i % 2 ? '#463c34' : '#2c2620') : i % 2 ? '#74604c' : '#4e4034')
    if (i % 4 === 0) px(ctx, sx + 2, sy + 2, 3, 1, night ? '#241e1a' : '#3a3028')
  }
  for (let i = 0; i < 28; i++) {
    px(ctx, 56 + (i * 19) % 200, 140 + (i * 11) % 80, 6, 2, i % 2 ? '#74604c' : '#4a3c30')
  }

  // timber supports, slightly angled
  px(ctx, 28, 70, 10, 150, '#4a301c')
  px(ctx, 30, 72, 4, 146, '#8a5a32')
  px(ctx, 282, 70, 10, 150, '#4a301c')
  px(ctx, 286, 72, 4, 146, '#7a4e2c')
  px(ctx, 28, 78, 264, 9, '#5a3a22')
  px(ctx, 32, 80, 256, 4, '#8a5a32')
  px(ctx, 36, 112, 248, 6, '#6a4528')
  px(ctx, 58, 78, 7, 40, '#5a3a22')
  px(ctx, 254, 78, 7, 40, '#5a3a22')
  px(ctx, 38, 88, 24, 3, '#7a4e2c')
  px(ctx, 258, 88, 24, 3, '#7a4e2c')

  const glow = Math.sin(t * 5) > 0
  for (const lx of [50, 152, 254]) {
    ellipse(ctx, lx + 5, 102, 18, 13, glow ? 'rgba(255,206,80,0.32)' : 'rgba(255,180,60,0.18)')
    px(ctx, lx + 4, 86, 2, 10, '#c9a06a')
    px(ctx, lx, 96, 10, 12, '#5a3a22')
    px(ctx, lx + 1, 97, 8, 10, '#8a5a32')
    px(ctx, lx + 2, 99, 6, 6, glow ? '#ffe08a' : '#f0c050')
    px(ctx, lx + 3, 100, 3, 3, '#fff8d0')
  }

  const spark = Math.floor(t * 4) % 2
  blit(ctx, 52, 146, ORE_IRON, spark ? { ...PALS.oreIron, S: '#ffffff' } : PALS.oreIron)
  blit(ctx, 64, 152, ORE_IRON, PALS.oreIron)
  blit(ctx, 118, 154, ORE_GOLD, PALS.oreGold)
  blit(ctx, 130, 160, ORE_GOLD, PALS.oreGold)
  blit(ctx, 186, 142, CRYSTAL_P, spark ? { ...PALS.crystalP, P: '#f4e8ff' } : PALS.crystalP)
  blit(ctx, 198, 150, CRYSTAL_P, PALS.crystalP)
  blit(ctx, 228, 156, CRYSTAL_B, PALS.crystalB)
  blit(ctx, 240, 162, CRYSTAL_B, PALS.crystalB)
  px(ctx, 50, 158, 22, 4, '#3a342e')
  px(ctx, 184, 156, 24, 4, '#2e2840')
  px(ctx, 226, 168, 22, 4, '#243848')

  blit(ctx, 48, 176, ROCK, PALS.rock)
  blit(ctx, 92, 184, ROCK, PALS.rock)
  blit(ctx, 252, 178, ROCK, PALS.rock)
  px(ctx, 72, 188, 18, 14, '#5a3a22')
  px(ctx, 74, 186, 14, 5, '#c49258')
  px(ctx, 76, 192, 10, 2, '#8a5a32')
  px(ctx, 78, 196, 6, 2, '#6a4528')
  px(ctx, 214, 186, 16, 12, '#5a3a22')
  px(ctx, 216, 184, 12, 4, '#8a5a32')
  px(ctx, 108, 192, 8, 5, '#6a6258')
  px(ctx, 116, 194, 6, 4, '#8a8074')

  for (let i = 0; i < 15; i++) {
    const rx = 44 + i * 16
    const ry = 204 + Math.floor(i * 0.2)
    px(ctx, rx, ry, 6, 10, '#5a3a22')
    px(ctx, rx + 1, ry, 4, 2, '#7a4e2c')
  }
  px(ctx, 42, 206, 236, 3, '#c5ccd4')
  px(ctx, 42, 214, 236, 3, '#8a9098')
  px(ctx, 168, 186, 34, 18, '#4a382c')
  px(ctx, 170, 188, 30, 14, '#6a5344')
  px(ctx, 172, 182, 26, 7, '#8d949c')
  px(ctx, 174, 183, 22, 3, '#c5ccd2')
  px(ctx, 176, 184, 6, 3, '#e8eef4')
  px(ctx, 186, 184, 6, 3, '#e8c84a')
  px(ctx, 194, 185, 4, 3, '#c09cff')
  px(ctx, 172, 202, 7, 7, '#1a120c')
  px(ctx, 194, 202, 7, 7, '#1a120c')
  px(ctx, 174, 204, 3, 3, '#8a9098')
  px(ctx, 196, 204, 3, 3, '#8a9098')

  if (state.buildings.quarry > 0) {
    px(ctx, 42, 96, 24, 16, '#6a5344')
    px(ctx, 44, 92, 20, 6, '#8a8478')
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

  // distant hills and grounded treeline — sky band stays clear
  const hill = night ? '#243830' : '#6a9a78'
  const hillD = night ? '#1c2e28' : '#547e64'
  ellipse(ctx, 70, 104, 96, 24, hillD)
  ellipse(ctx, 190, 108, 120, 26, hill)
  ellipse(ctx, 300, 102, 78, 20, hillD)
  ellipse(ctx, 150, 112, 80, 14, night ? '#2a4034' : '#7aaa84')

  const distant = [4, 18, 34, 50, 66, 84, 200, 216, 234, 252, 270, 288, 306]
  for (const dx of distant) {
    const base = 98 + (dx % 6)
    px(ctx, dx + 7, base - 16, 4, 16, night ? '#1a2c24' : '#2a5234')
    ellipse(ctx, dx + 9, base - 20, 10, 11, night ? '#22362c' : '#356440')
    ellipse(ctx, dx + 9, base - 28, 7, 8, night ? '#2a4034' : '#4a7850')
    ellipse(ctx, dx + 8, base - 32, 4, 5, night ? '#345040' : '#5a8a5c')
  }

  // mossy clearing
  px(ctx, 0, 114, CANVAS_W, 126, night ? '#274830' : '#4c8c3a')
  px(ctx, 0, 164, CANVAS_W, 76, night ? '#223e2a' : '#3d7832')
  for (let i = 0; i < 70; i++) {
    const gx = (i * 29) % CANVAS_W
    const gy = 120 + (i * 17) % 108
    px(ctx, gx, gy, 1, 4, night ? '#34583a' : '#6aaa48')
    px(ctx, gx + 1, gy + 2, 1, 2, night ? '#3e6844' : '#86c45c')
    if (i % 3 === 0) px(ctx, gx + 8, gy + 6, 7, 3, night ? '#3a5a40' : '#78b854')
    if (i % 7 === 0) ellipse(ctx, gx + 14, gy + 10, 8, 3, night ? '#2e4a34' : '#5a9a42')
  }
  ellipse(ctx, 168, 170, 74, 18, night ? '#345640' : '#68b050')

  // curved dirt battle trail
  for (let i = 0; i < 20; i++) {
    const tx = 70 + i * 9
    const ty = 166 + Math.round(Math.sin(i * 0.42) * 7)
    px(ctx, tx, ty, 13, 8, night ? '#5a4a30' : '#c4a06a')
    px(ctx, tx + 2, ty + 2, 7, 3, night ? '#6a5840' : '#dbb67c')
    if (i % 3 === 0) px(ctx, tx + 4, ty + 5, 3, 1, night ? '#4a3c28' : '#a88450')
  }

  const items: DrawItem[] = []
  const addTree = (x: number, groundY: number, scale = 1) => {
    const top = Math.max(116, groundY - 25 * scale)
    items.push({ y: groundY, draw: () => drawPine(ctx, x, top, night, scale) })
  }
  addTree(-4, 150, 2)
  addTree(18, 142, 1)
  addTree(36, 158, 2)
  addTree(-6, 196, 2)
  addTree(22, 214, 1)
  addTree(2, 232, 2)
  addTree(268, 146, 2)
  addTree(292, 156, 1)
  addTree(300, 140, 1)
  addTree(274, 198, 2)
  addTree(296, 218, 2)
  addTree(258, 232, 1)
  addTree(52, 206, 1)
  addTree(244, 208, 1)

  items.push({ y: 176, draw: () => blit(ctx, 68, 164, ROCK, PALS.rock) })
  items.push({ y: 184, draw: () => blit(ctx, 238, 172, ROCK, PALS.rock) })
  items.push({
    y: 192,
    draw: () => {
      shadow(ctx, 60, 192, 8)
      px(ctx, 52, 182, 12, 10, '#6a4528')
      px(ctx, 54, 180, 8, 4, '#8a6238')
      px(ctx, 56, 184, 4, 2, '#c4a06a')
    },
  })
  items.push({
    y: 206,
    draw: () => {
      px(ctx, 214, 198, 11, 8, '#5a3c22')
      px(ctx, 216, 196, 7, 3, '#8a6238')
    },
  })
  items.push({ y: 198, draw: () => blit(ctx, 90, 190, FLOWER_P, PALS.flowerP) })
  items.push({ y: 202, draw: () => blit(ctx, 222, 194, FLOWER_W, PALS.flowerW) })
  items.push({ y: 212, draw: () => blit(ctx, 148, 204, FLOWER_P, PALS.flowerP) })
  items.push({ y: 188, draw: () => blit(ctx, 118, 180, FLOWER_W, PALS.flowerW) })

  for (const m of state.monsters) {
    items.push({
      y: m.y + 12,
      draw: () => {
        drawMonster(ctx, m.kind, m.x | 0, (m.y | 0) - 10, t + m.anim, m.hitT > 0)
        const ratio = Math.max(0, m.hp / m.maxHp)
        px(ctx, (m.x | 0) - 1, (m.y | 0) - 16, 18, 4, '#24160e')
        px(ctx, m.x | 0, (m.y | 0) - 15, Math.round(16 * ratio), 2, ratio > 0.35 ? '#6ad06a' : '#e24b5a')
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
