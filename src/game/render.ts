import { CANVAS_H, CANVAS_W } from './data'
import { sceneOf } from './engine'
import {
  CROP,
  FLOWER_P,
  FLOWER_W,
  GOBLIN,
  HAT_STRAW,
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
    const t = 1 - (y * y) / (ry * ry)
    if (t <= 0) continue
    const span = Math.floor(rx * Math.sqrt(t))
    px(ctx, cx - span, cy + y, span * 2 + 1, 1, color)
  }
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  ellipse(ctx, x, y, w, 2, 'rgba(30,20,12,0.28)')
}

function sky(ctx: CanvasRenderingContext2D, night: boolean, t: number): void {
  if (night) {
    px(ctx, 0, 0, CANVAS_W, 36, '#141c2a')
    px(ctx, 0, 36, CANVAS_W, 28, '#1c2838')
    px(ctx, 0, 64, CANVAS_W, 28, '#243244')
    px(ctx, 0, 92, CANVAS_W, CANVAS_H - 92, '#2a384c')
    for (let i = 0; i < 28; i++) {
      const sx = (i * 37 + 11) % CANVAS_W
      const sy = (i * 19 + 7) % 70
      px(ctx, sx, sy, 1, 1, i % 4 === 0 ? '#f4e8b0' : '#c8d4e8')
    }
  } else {
    px(ctx, 0, 0, CANVAS_W, 28, '#7ec8f2')
    px(ctx, 0, 28, CANVAS_W, 22, '#9ad4f4')
    px(ctx, 0, 50, CANVAS_W, 22, '#c4b8ee')
    px(ctx, 0, 72, CANVAS_W, 24, '#efc4d4')
    px(ctx, 0, 96, CANVAS_W, CANVAS_H - 96, '#f3d0dc')
  }
  const driftA = (t * 8) % (CANVAS_W + 50)
  const driftB = (t * 5) % (CANVAS_W + 50)
  const driftC = (t * 3.2) % (CANVAS_W + 50)
  drawCloud(ctx, ((8 + driftA) % (CANVAS_W + 40)) - 20, 14, night)
  drawCloud(ctx, ((90 + driftB) % (CANVAS_W + 40)) - 20, 28, night)
  drawCloud(ctx, ((170 + driftC) % (CANVAS_W + 40)) - 20, 10, night)
  drawCloud(ctx, ((40 + driftB * 0.7) % (CANVAS_W + 40)) - 20, 40, night)
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, night: boolean): void {
  const a = night ? '#3a4658' : '#fff8f0'
  const b = night ? '#2c3848' : '#f0e0d0'
  const c = night ? '#4a5668' : '#ffffff'
  px(ctx, x + 8, y, 22, 5, a)
  px(ctx, x + 3, y + 4, 34, 6, a)
  px(ctx, x, y + 8, 40, 5, a)
  px(ctx, x + 6, y + 12, 28, 3, b)
  px(ctx, x + 12, y + 2, 8, 3, c)
}

function drawCottage(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  shadow(ctx, x + 22, y + 40, 20)
  const wall = night ? '#8a6040' : '#e0b078'
  const wallD = night ? '#5e402c' : '#b8844c'
  const wallL = night ? '#a87850' : '#f0c890'
  const roof = night ? '#8a4030' : '#d45a34'
  const roofD = night ? '#5e2c22' : '#a03c24'
  const roofL = night ? '#a85840' : '#ee7a4a'
  px(ctx, x + 4, y + 18, 36, 22, '#2a1a12')
  px(ctx, x + 5, y + 19, 34, 20, wall)
  px(ctx, x + 5, y + 19, 6, 20, wallD)
  px(ctx, x + 33, y + 19, 6, 20, wallL)
  px(ctx, x + 2, y + 14, 40, 6, '#2a1a12')
  px(ctx, x + 3, y + 15, 38, 4, roof)
  px(ctx, x + 7, y + 10, 30, 6, roof)
  px(ctx, x + 11, y + 6, 22, 5, roofD)
  px(ctx, x + 16, y + 3, 12, 4, roofD)
  for (let i = 0; i < 5; i++) px(ctx, x + 8 + i * 6, y + 12, 4, 2, roofL)
  px(ctx, x + 30, y + 6, 6, 14, '#8a8478')
  px(ctx, x + 31, y + 5, 4, 3, '#c8c0b0')
  const smoke = Math.floor(t * 3) % 4
  px(ctx, x + 32, y + 1 - smoke, 3, 3, night ? '#6a7080' : '#efe6d8')
  px(ctx, x + 34, y - 3 - smoke, 2, 2, night ? '#5a6070' : '#fff8ee')
  px(ctx, x + 17, y + 26, 10, 13, '#5a341c')
  px(ctx, x + 20, y + 31, 2, 2, '#e0c070')
  px(ctx, x + 8, y + 24, 6, 6, night ? '#f0d878' : '#8ed4f4')
  px(ctx, x + 30, y + 24, 6, 6, night ? '#f0d878' : '#8ed4f4')
  px(ctx, x + 8, y + 24, 6, 1, '#fff6d8')
  px(ctx, x + 30, y + 24, 6, 1, '#fff6d8')
  if (lv >= 2) px(ctx, x + 4, y + 38, 36, 2, '#8a5a32')
  if (lv >= 3) {
    px(ctx, x + 2, y + 22, 3, 16, '#4e8a38')
    px(ctx, x + 39, y + 22, 3, 16, '#4e8a38')
  }
}

function drawWindmill(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, night: boolean): void {
  shadow(ctx, x + 16, y + 42, 14)
  px(ctx, x + 8, y + 16, 16, 26, '#2a1a12')
  px(ctx, x + 9, y + 17, 14, 24, night ? '#d2b888' : '#f3ddb0')
  px(ctx, x + 9, y + 17, 4, 24, night ? '#a88858' : '#d2b07a')
  px(ctx, x + 6, y + 14, 20, 4, '#8a5a32')
  px(ctx, x + 13, y + 28, 6, 13, '#5a341c')
  const cx = x + 16
  const cy = y + 16
  const ang = t * 1.4
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2
    const pxn = Math.cos(a + Math.PI / 2)
    const pyn = Math.sin(a + Math.PI / 2)
    for (let r = 3; r <= 18; r++) {
      const bx = cx + Math.cos(a) * r
      const by = cy + Math.sin(a) * r
      const w = r > 8 ? 2 : 1
      for (let k = -w; k <= w; k++) {
        px(ctx, bx + pxn * k, by + pyn * k, 2, 2, r % 4 === 0 ? '#fff8ea' : '#e6cc98')
      }
      px(ctx, bx, by, 1, 1, '#8a5a32')
    }
  }
  px(ctx, cx - 2, cy - 2, 5, 5, '#2a1a12')
  px(ctx, cx - 1, cy - 1, 3, 3, '#c49258')
}

function drawTower(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  shadow(ctx, x + 16, y + 48, 16)
  px(ctx, x + 6, y + 20, 22, 28, '#2a1a12')
  px(ctx, x + 7, y + 21, 20, 26, night ? '#3d4f86' : '#5b7ec4')
  px(ctx, x + 7, y + 21, 5, 26, night ? '#2c3a66' : '#3f5ea0')
  px(ctx, x + 22, y + 21, 5, 26, night ? '#5a6eaa' : '#7a9ad8')
  px(ctx, x + 4, y + 16, 26, 6, '#2a2438')
  px(ctx, x + 5, y + 17, 24, 4, night ? '#334878' : '#4a6cb0')
  px(ctx, x + 8, y + 11, 18, 6, night ? '#4a5e98' : '#7394d4')
  px(ctx, x + 12, y + 6, 10, 6, '#2a1a12')
  px(ctx, x + 13, y + 7, 8, 4, '#f0d060')
  const pulse = Math.sin(t * 4) > 0
  px(ctx, x + 16, y + (pulse ? 1 : 2), 3, 4, pulse ? '#fff4b0' : '#ffe08a')
  px(ctx, x + 14, y + 4, 2, 2, '#fff6d0')
  px(ctx, x + 13, y + 32, 8, 15, '#2a2438')
  px(ctx, x + 15, y + 38, 2, 2, '#e0c070')
  px(ctx, x + 9, y + 25, 4, 5, night ? '#e8d080' : '#b7e4ff')
  px(ctx, x + 21, y + 25, 4, 5, night ? '#e8d080' : '#b7e4ff')
  px(ctx, x + 8, y + 30, 18, 2, '#d7a56a')
  if (lv >= 3) px(ctx, x + 5, y + 46, 24, 2, '#d7a56a')
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  shadow(ctx, x + 8, y + 12, 10)
  px(ctx, x, y + 8, 16, 4, '#5a5c64')
  px(ctx, x + 1, y + 7, 14, 3, '#8a8478')
  px(ctx, x + 3, y + 6, 10, 3, '#6a3e22')
  const f = Math.floor(t * 10) % 3
  px(ctx, x + 5, y + 2 - (f === 1 ? 1 : 0), 6, 6, '#f0a030')
  px(ctx, x + 6, y - (f === 2 ? 1 : 0), 4, 5, '#ffe08a')
  px(ctx, x + 4, y + 4, 3, 3, '#e05020')
  px(ctx, x + 9, y + 4, 3, 3, '#e05020')
  if (f === 0) px(ctx, x + 7, y - 3, 2, 2, '#ffd070')
}

function drawIslandBody(ctx: CanvasRenderingContext2D, tier: number, night: boolean, t: number): void {
  const g = tier * 4
  const grass = night ? '#3f7344' : '#62b44a'
  const grassD = night ? '#2f5a36' : '#3f8f38'
  const grassL = night ? '#4d8650' : '#86d464'
  const dirt = night ? '#6a4a34' : '#9a6840'
  const dirtD = night ? '#523828' : '#7a4e2e'
  const rock = night ? '#5a4a40' : '#7a5c48'
  const rockD = night ? '#3e342c' : '#5a4336'
  const rockL = night ? '#6e5a4c' : '#9a7860'

  ellipse(ctx, 130, 108, 108 + g, 28, grassD)
  ellipse(ctx, 130, 104, 102 + g, 26, grass)
  ellipse(ctx, 118, 98, 40, 8, grassL)

  // cliff layers
  px(ctx, 30 - g, 116, 200 + g * 2, 7, dirt)
  px(ctx, 38 - g, 123, 184 + g * 2, 7, dirtD)
  px(ctx, 50 - g, 130, 160 + g * 2, 8, rock)
  px(ctx, 62, 138, 136, 8, rockD)
  px(ctx, 78, 146, 104, 8, rock)
  px(ctx, 96, 154, 68, 7, rockD)
  px(ctx, 112, 161, 36, 6, night ? '#2e2620' : '#4a382c')
  px(ctx, 122, 167, 16, 5, night ? '#261e18' : '#3e2e24')
  px(ctx, 46, 128, 8, 10, rockL)
  px(ctx, 200, 130, 8, 9, rockD)

  for (let i = 0; i < 18; i++) {
    const rx = 40 + ((i * 17) % 170)
    const ry = 126 + (i % 5) * 6
    px(ctx, rx, ry, 3, 2, i % 2 === 0 ? rockL : rockD)
  }
  // moss / vines
  px(ctx, 52, 118, 3, 10, '#3f8a38')
  px(ctx, 54, 126, 2, 8, '#2f6e34')
  px(ctx, 196, 120, 3, 12, '#3f8a38')
  px(ctx, 198, 130, 2, 7, '#2f6e34')

  // dirt paths
  px(ctx, 70, 112, 50, 3, '#c4a06a')
  px(ctx, 118, 110, 4, 16, '#c4a06a')
  px(ctx, 122, 122, 40, 3, '#b89058')
  px(ctx, 160, 108, 28, 3, '#c4a06a')

  // grass tufts
  for (let i = 0; i < 16; i++) {
    const gx = 48 + ((i * 13) % 160)
    const gy = 100 + (i % 4) * 4
    px(ctx, gx, gy, 1, 3, grassD)
    px(ctx, gx + 1, gy + 1, 1, 2, grassL)
  }

  // waterfall
  const water = night ? '#4d7ea8' : '#6ec8f2'
  const waterD = night ? '#3a6488' : '#4aa4d8'
  const foam = night ? '#9ec0d4' : '#eef8ff'
  px(ctx, 122, 116, 16, 42, water)
  px(ctx, 124, 116, 4, 42, waterD)
  px(ctx, 132, 120, 4, 36, '#9ad8f6')
  const drip = Math.floor(t * 12) % 12
  px(ctx, 127, 120 + drip, 3, 3, foam)
  px(ctx, 130, 128 + ((drip + 5) % 12), 2, 3, foam)
  ellipse(ctx, 130, 160, 16, 5, foam)
  ellipse(ctx, 130, 166, 20, 4, night ? '#6a8498' : '#f7fbff')

  // floating rocks
  const bob = Math.sin(t * 1.6) * 1.5
  px(ctx, 14, 132 + bob, 12, 7, rock)
  px(ctx, 16, 130 + bob, 8, 3, dirt)
  px(ctx, 232, 140 - bob, 14, 8, rock)
  px(ctx, 235, 138 - bob, 8, 3, dirt)
  if (tier >= 1) {
    px(ctx, 8, 112 + bob, 14, 8, rock)
    px(ctx, 10, 110 + bob, 8, 3, grass)
  }
  if (tier >= 2) {
    px(ctx, 238, 116 - bob, 14, 8, rock)
    px(ctx, 240, 114 - bob, 8, 3, grass)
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
  shadow(ctx, v.x | 0, (v.y | 0) + 1, 8)
  blit(ctx, x, y, frame, pal, v.facing < 0)
  if (v.look === 2) blit(ctx, x, y - 3, HAT_STRAW, pal, v.facing < 0)
  if (v.bubble) {
    px(ctx, x + 4, y - 13, 13, 11, '#2a1a12')
    px(ctx, x + 5, y - 12, 11, 9, '#fff8ee')
    px(ctx, x + 9, y - 3, 3, 2, '#fff8ee')
    const icon =
      v.bubble === 'heart'
        ? 'heart'
        : v.bubble === 'coin'
          ? 'coin'
          : v.bubble === 'wood'
            ? 'wood'
            : v.bubble === 'stone'
              ? 'stone'
              : v.bubble === 'crop'
                ? 'crop'
                : 'gel'
    const { rows, pal: ip } = iconRows(icon)
    blit(ctx, x + 6, y - 11, rows, ip)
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
  shadow(ctx, x + 8, y + 12, 8)
  if (kind === 'slime') blit(ctx, x, y - bob, SLIME, hit ? { ...PALS.slime, g: '#d8f0a0', G: '#b6e090' } : PALS.slime)
  if (kind === 'goblin') blit(ctx, x, y - bob, GOBLIN, hit ? { ...PALS.goblin, w: '#ffffff' } : PALS.goblin)
  if (kind === 'sprite') blit(ctx, x, y - bob, SPRITE, hit ? { ...PALS.sprite, p: '#efe4ff' } : PALS.sprite)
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
  sky(ctx, night, t)
  drawIslandBody(ctx, state.islandTier, night, t)
  const tier = state.islandTier
  const items: DrawItem[] = []

  const addTree = (x: number, y: number) => {
    items.push({
      y: y + 18,
      draw: () => {
        shadow(ctx, x + 9, y + 18, 8)
        blit(ctx, x, y, TREE, PALS.tree)
      },
    })
  }
  addTree(22 - tier, 78)
  addTree(38, 72)
  addTree(206 + tier, 74)
  addTree(224, 80)
  if (tier >= 1) addTree(10, 86)
  if (tier >= 2) addTree(236, 84)

  items.push({ y: 118, draw: () => drawCottage(ctx, 48, 74, state.buildings.cottage, night, t) })
  if (state.buildings.windmill > 0) items.push({ y: 108, draw: () => drawWindmill(ctx, 108, 62, t, night) })
  if (state.buildings.tower > 0) items.push({ y: 112, draw: () => drawTower(ctx, 168, 56, state.buildings.tower, night, t) })
  if (state.buildings.lumber > 0) {
    items.push({
      y: 112,
      draw: () => {
        shadow(ctx, 40, 112, 8)
        px(ctx, 32, 100, 16, 12, '#2a1a12')
        px(ctx, 33, 101, 14, 10, '#8a5a32')
        px(ctx, 35, 97, 10, 4, '#c49258')
      },
    })
  }
  if (state.buildings.smith > 0) {
    items.push({
      y: 114,
      draw: () => {
        shadow(ctx, 196, 114, 9)
        px(ctx, 186, 100, 18, 14, '#2a1a12')
        px(ctx, 187, 101, 16, 12, '#6a5344')
        px(ctx, 190, 95, 10, 6, '#8a8478')
        px(ctx, 194, 91, 3, 5, '#d8d0c4')
      },
    })
  }
  if (state.buildings.quarry > 0) {
    items.push({ y: 118, draw: () => blit(ctx, 198, 108, ROCK, PALS.rock) })
  }

  items.push({ y: 116, draw: () => drawCampfire(ctx, 122, 104, t) })

  for (let i = 0; i < 5 + tier; i++) {
    const cx = 78 + i * 12
    items.push({
      y: 138,
      draw: () => {
        px(ctx, cx, 132, 10, 6, '#6a4a28')
        blit(ctx, cx + 1, 128, CROP, PALS.crop)
      },
    })
  }
  items.push({ y: 120, draw: () => blit(ctx, 64, 114, FLOWER_P, PALS.flowerP) })
  items.push({ y: 122, draw: () => blit(ctx, 188, 116, FLOWER_W, PALS.flowerW) })
  items.push({ y: 124, draw: () => blit(ctx, 96, 118, FLOWER_P, PALS.flowerP) })
  items.push({ y: 126, draw: () => blit(ctx, 150, 120, FLOWER_W, PALS.flowerW) })

  for (const v of state.villagers) {
    if (sceneOf(v) === 'island') items.push({ y: v.y, draw: () => drawVillager(ctx, v, t) })
  }

  items.sort((a, b) => a.y - b.y)
  for (const item of items) item.draw()
}

function renderMine(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, night ? '#14161c' : '#2e2822')
  px(ctx, 0, 0, CANVAS_W, 34, night ? '#1e222a' : '#3e362e')
  px(ctx, 0, 34, CANVAS_W, 18, night ? '#26221c' : '#4a4036')
  // layered cliff walls
  px(ctx, 0, 52, 28, 136, night ? '#2a241c' : '#5a4a3a')
  px(ctx, 232, 52, 28, 136, night ? '#2a241c' : '#5a4a3a')
  px(ctx, 8, 52, 8, 136, night ? '#3a3228' : '#6e5a46')
  px(ctx, 244, 52, 8, 136, night ? '#221c16' : '#4a3c30')
  px(ctx, 18, 48, 10, 140, '#6a4a28')
  px(ctx, 232, 48, 10, 140, '#6a4a28')
  px(ctx, 18, 56, 224, 8, '#8a6238')
  px(ctx, 18, 84, 224, 6, '#7a5430')
  px(ctx, 36, 96, 188, 70, night ? '#3a342c' : '#6d5c4a')
  px(ctx, 44, 108, 172, 52, night ? '#322c24' : '#7d6b56')
  px(ctx, 40, 158, 180, 5, '#4a3a2a')
  // rails
  px(ctx, 48, 164, 164, 2, '#8a8478')
  px(ctx, 48, 170, 164, 2, '#8a8478')
  for (let i = 0; i < 10; i++) px(ctx, 52 + i * 16, 162, 3, 12, '#5a3a22')
  // cart
  px(ctx, 150, 150, 22, 12, '#6a5344')
  px(ctx, 152, 148, 18, 4, '#8a8478')
  px(ctx, 154, 160, 4, 4, '#2a1a12')
  px(ctx, 166, 160, 4, 4, '#2a1a12')

  const spark = Math.floor(t * 5) % 2
  px(ctx, 58, 116, 18, 10, '#6a7078')
  px(ctx, 62, 118, 5, 3, spark ? '#e8f4ff' : '#c5ccd2')
  px(ctx, 108, 128, 20, 11, '#6a7078')
  px(ctx, 116, 130, 5, 3, '#e8c84a')
  px(ctx, 168, 118, 18, 10, '#6a7078')
  px(ctx, 174, 120, 5, 3, spark ? '#d2b4ff' : '#c5ccd2')
  blit(ctx, 50, 140, ROCK, PALS.rock)
  blit(ctx, 92, 144, ROCK, PALS.rock)
  blit(ctx, 186, 142, ROCK, PALS.rock)

  // lanterns
  const glow = Math.sin(t * 6) > 0
  px(ctx, 40, 64, 6, 8, '#c9a06a')
  px(ctx, 41, 66, 4, 4, glow ? '#ffe08a' : '#f0d060')
  px(ctx, 214, 64, 6, 8, '#c9a06a')
  px(ctx, 215, 66, 4, 4, glow ? '#ffe08a' : '#f0d060')
  px(ctx, 124, 60, 8, 4, '#f0d060')
  px(ctx, 126, 56, 4, 5, '#ffe08a')

  if (state.buildings.quarry > 0) {
    px(ctx, 34, 70, 20, 14, '#6a5344')
    px(ctx, 36, 66, 16, 5, '#8a8478')
  }

  const items: DrawItem[] = []
  for (const v of state.villagers) {
    if (sceneOf(v) === 'mine') items.push({ y: v.y, draw: () => drawVillager(ctx, v, t) })
  }
  items.sort((a, b) => a.y - b.y)
  for (const item of items) item.draw()
}

function renderForest(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  sky(ctx, night, t)
  px(ctx, 0, 100, CANVAS_W, 88, night ? '#2c4632' : '#4f9340')
  px(ctx, 0, 150, CANVAS_W, 38, night ? '#243828' : '#3d7a34')
  ellipse(ctx, 150, 132, 48, 14, night ? '#3a5240' : '#6db552')
  px(ctx, 70, 128, 120, 8, night ? '#5a4a30' : '#b89058')

  const items: DrawItem[] = []
  const addTree = (x: number, y: number) => {
    items.push({
      y: y + 18,
      draw: () => {
        shadow(ctx, x + 9, y + 18, 8)
        blit(ctx, x, y, TREE, PALS.tree)
      },
    })
  }
  addTree(2, 64)
  addTree(18, 56)
  addTree(36, 66)
  addTree(52, 74)
  addTree(188, 58)
  addTree(206, 64)
  addTree(224, 70)
  addTree(240, 78)
  addTree(0, 100)
  addTree(242, 104)
  addTree(8, 124)
  addTree(232, 128)
  addTree(24, 140)
  addTree(216, 142)

  items.push({ y: 140, draw: () => blit(ctx, 58, 128, ROCK, PALS.rock) })
  items.push({ y: 146, draw: () => blit(ctx, 196, 134, ROCK, PALS.rock) })
  items.push({ y: 150, draw: () => blit(ctx, 64, 142, FLOWER_P, PALS.flowerP) })
  items.push({ y: 152, draw: () => blit(ctx, 188, 144, FLOWER_W, PALS.flowerW) })

  for (const m of state.monsters) {
    items.push({
      y: m.y + 10,
      draw: () => {
        drawMonster(ctx, m.kind, m.x | 0, (m.y | 0) - 10, t + m.anim, m.hitT > 0)
        const ratio = Math.max(0, m.hp / m.maxHp)
        px(ctx, (m.x | 0) - 1, (m.y | 0) - 14, 18, 4, '#2a1a12')
        px(ctx, m.x | 0, (m.y | 0) - 13, Math.round(16 * ratio), 2, ratio > 0.35 ? '#6ad06a' : '#e24b5a')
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
