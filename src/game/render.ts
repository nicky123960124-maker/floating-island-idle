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

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string): void {
  ctx.fillStyle = c
  ctx.fillRect(x | 0, y | 0, w, h)
}

function sky(ctx: CanvasRenderingContext2D, night: boolean, t: number, bands: string[]): void {
  px(ctx, 0, 0, CANVAS_W, 48, night ? '#1b2433' : bands[0])
  px(ctx, 0, 48, CANVAS_W, 36, night ? '#243044' : bands[1])
  px(ctx, 0, 84, CANVAS_W, CANVAS_H - 84, night ? '#2c3a4e' : bands[2])
  const cloud = night ? '#3a4658' : '#fff8ee'
  const shade = night ? '#2e394a' : '#eadcc8'
  const drift = (t * 7) % (CANVAS_W + 36)
  drawCloud(ctx, ((12 + drift) % (CANVAS_W + 28)) - 14, 16, cloud, shade)
  drawCloud(ctx, ((78 + drift * 0.65) % (CANVAS_W + 28)) - 14, 30, cloud, shade)
  drawCloud(ctx, ((138 + drift * 0.45) % (CANVAS_W + 28)) - 14, 12, cloud, shade)
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, a: string, b: string): void {
  px(ctx, x + 6, y, 18, 4, a)
  px(ctx, x + 2, y + 3, 26, 5, a)
  px(ctx, x, y + 6, 30, 4, a)
  px(ctx, x + 4, y + 9, 22, 3, b)
}

function drawCottage(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean): void {
  const wall = night ? '#7a5438' : '#d7a56a'
  const wallD = night ? '#5a3c28' : '#b07a42'
  const roof = night ? '#8a4030' : '#d45a34'
  const roofD = night ? '#6a3024' : '#a83e24'
  px(ctx, x + 4, y + 16, 28, 18, wall)
  px(ctx, x + 4, y + 16, 3, 18, wallD)
  px(ctx, x + 2, y + 12, 32, 6, roof)
  px(ctx, x + 6, y + 8, 24, 5, roof)
  px(ctx, x + 10, y + 4, 16, 5, roofD)
  px(ctx, x + 14, y + 1, 8, 4, roofD)
  px(ctx, x + 26, y + 4, 5, 12, night ? '#8a8478' : '#c8c0b0')
  px(ctx, x + 27, y + 1, 3, 4, night ? '#6a7080' : '#efe6d8')
  px(ctx, x + 14, y + 22, 8, 12, '#6a3e22')
  px(ctx, x + 16, y + 26, 2, 2, '#e0c070')
  px(ctx, x + 7, y + 21, 5, 5, night ? '#e8d080' : '#8ed4f4')
  px(ctx, x + 24, y + 21, 5, 5, night ? '#e8d080' : '#8ed4f4')
  px(ctx, x + 6, y + 20, 7, 1, '#f4e6c8')
  px(ctx, x + 23, y + 20, 7, 1, '#f4e6c8')
  if (lv >= 2) px(ctx, x + 3, y + 32, 30, 2, '#8a5a32')
  if (lv >= 3) {
    px(ctx, x, y + 18, 3, 16, '#4e8a38')
    px(ctx, x + 33, y + 18, 3, 16, '#4e8a38')
  }
}

function drawWindmill(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, night: boolean): void {
  px(ctx, x + 8, y + 14, 14, 24, night ? '#c4a878' : '#f0d8a8')
  px(ctx, x + 8, y + 14, 3, 24, night ? '#8a7050' : '#d2b07a')
  px(ctx, x + 6, y + 12, 18, 4, night ? '#7a5438' : '#c49258')
  px(ctx, x + 12, y + 26, 6, 12, '#6a3e22')
  const cx = x + 15
  const cy = y + 14
  const ang = t * 1.5
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2
    for (let r = 2; r <= 13; r++) {
      const bx = cx + Math.round(Math.cos(a) * r)
      const by = cy + Math.round(Math.sin(a) * r)
      px(ctx, bx, by, 2, 2, i % 2 === 0 ? '#f7edd6' : '#e0c898')
    }
  }
  px(ctx, cx - 1, cy - 1, 4, 4, '#8a5a32')
}

function drawTower(ctx: CanvasRenderingContext2D, x: number, y: number, lv: number, night: boolean, t: number): void {
  px(ctx, x + 6, y + 16, 16, 24, night ? '#3d4f86' : '#5b7ec4')
  px(ctx, x + 6, y + 16, 3, 24, night ? '#2c3a66' : '#3f5ea0')
  px(ctx, x + 4, y + 12, 20, 5, night ? '#334878' : '#4a6cb0')
  px(ctx, x + 8, y + 7, 12, 6, night ? '#4a5e98' : '#7394d4')
  px(ctx, x + 11, y + 3, 6, 5, '#f0d060')
  px(ctx, x + 13, y + (Math.sin(t * 4) > 0 ? 0 : 1), 2, 3, '#fff4b0')
  px(ctx, x + 10, y + 26, 8, 14, '#2a2438')
  px(ctx, x + 9, y + 20, 4, 4, night ? '#e8d080' : '#b7e4ff')
  if (lv >= 3) px(ctx, x + 4, y + 38, 20, 2, '#d7a56a')
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  px(ctx, x, y + 8, 16, 4, '#6d6f76')
  px(ctx, x + 2, y + 7, 12, 3, '#8a5a32')
  px(ctx, x + 4, y + 6, 8, 2, '#5a3a22')
  const f = Math.floor(t * 9) % 3
  px(ctx, x + 5, y + 2 - (f === 1 ? 1 : 0), 6, 6, '#f0a030')
  px(ctx, x + 6, y - (f === 2 ? 1 : 0), 4, 5, '#ffe08a')
  px(ctx, x + 4, y + 4, 3, 3, '#e05020')
  px(ctx, x + 9, y + 4, 3, 3, '#e05020')
}

function drawIslandBody(ctx: CanvasRenderingContext2D, tier: number, night: boolean, t: number): void {
  const g = tier * 3
  const grass = night ? '#3f7344' : '#62b44a'
  const grassD = night ? '#2f5a36' : '#3f8f38'
  const grassL = night ? '#4d8650' : '#7dcc5c'
  const dirt = night ? '#6a4a34' : '#9a6840'
  const dirtD = night ? '#523828' : '#7a4e2e'
  const rock = night ? '#5a4a40' : '#7a5c48'
  const rockD = night ? '#3e342c' : '#5a4336'

  // grassy top with stepped edges
  px(ctx, 34 - g, 78, 112 + g * 2, 8, grassD)
  px(ctx, 26 - g, 84, 128 + g * 2, 10, grass)
  px(ctx, 20 - g, 92, 140 + g * 2, 16, grass)
  px(ctx, 28 - g, 86, 20, 4, grassL)
  px(ctx, 120 + g, 88, 18, 3, grassL)
  px(ctx, 18 - g, 100, 8, 8, grassD)
  px(ctx, 154 + g, 100, 8, 8, grassD)

  // dirt and rocky underside
  px(ctx, 24 - g, 108, 132 + g * 2, 8, dirt)
  px(ctx, 30 - g, 116, 120 + g * 2, 8, dirtD)
  px(ctx, 40 - g, 124, 100 + g * 2, 8, rock)
  px(ctx, 52, 132, 76, 8, rock)
  px(ctx, 64, 140, 52, 8, rockD)
  px(ctx, 76, 148, 28, 7, rockD)
  px(ctx, 84, 155, 12, 5, night ? '#2e2620' : '#4a382c')

  // cliff highlights
  px(ctx, 36, 118, 3, 10, dirt)
  px(ctx, 140, 120, 3, 8, dirtD)
  px(ctx, 70, 136, 4, 6, rock)
  px(ctx, 108, 138, 3, 5, rockD)

  // waterfall
  const water = night ? '#4d7ea8' : '#6ec8f2'
  const waterD = night ? '#3a6488' : '#4aa4d8'
  const foam = night ? '#9ec0d4' : '#eef8ff'
  px(ctx, 84, 108, 14, 36, water)
  px(ctx, 86, 108, 4, 36, waterD)
  px(ctx, 94, 112, 3, 30, '#9ad8f6')
  const drip = Math.floor(t * 10) % 10
  px(ctx, 88, 114 + drip, 3, 3, foam)
  px(ctx, 82, 144, 18, 6, foam)
  px(ctx, 86, 150, 10, 4, foam)

  // floating rocks
  px(ctx, 12, 126, 10, 6, rock)
  px(ctx, 14, 124, 6, 3, dirt)
  px(ctx, 156, 134, 12, 7, rock)
  px(ctx, 158, 132, 7, 3, dirt)
  if (tier >= 1) {
    px(ctx, 6, 108, 12, 7, rock)
    px(ctx, 8, 106, 7, 3, grass)
  }
  if (tier >= 2) {
    px(ctx, 162, 112, 12, 8, rock)
    px(ctx, 164, 110, 7, 3, grass)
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
  const x = (v.x | 0) - 8
  const y = (v.y | 0) - 18 - bob
  blit(ctx, x, y, frame, pal, v.facing < 0)
  if (v.look === 2) blit(ctx, x, y - 3, HAT_STRAW, pal, v.facing < 0)
  if (v.bubble) {
    px(ctx, x + 4, y - 12, 12, 10, '#fff8ee')
    px(ctx, x + 8, y - 2, 3, 2, '#fff8ee')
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
    blit(ctx, x + 5, y - 11, rows, ip)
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
  if (kind === 'slime') blit(ctx, x, y - bob, SLIME, hit ? { ...PALS.slime, g: '#d8f0a0' } : PALS.slime)
  if (kind === 'goblin') blit(ctx, x, y - bob, GOBLIN, PALS.goblin)
  if (kind === 'sprite') blit(ctx, x, y - bob, SPRITE, PALS.sprite)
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
  sky(ctx, night, t, ['#8fd0f4', '#c9b6ee', '#f3c9d6'])
  drawIslandBody(ctx, state.islandTier, night, t)
  const tier = state.islandTier
  blit(ctx, 18 - tier, 68, TREE, PALS.tree)
  blit(ctx, 30, 64, TREE, PALS.tree)
  blit(ctx, 142 + tier, 66, TREE, PALS.tree)
  blit(ctx, 154, 72, TREE, PALS.tree)
  if (tier >= 1) blit(ctx, 8, 78, TREE, PALS.tree)
  if (tier >= 2) blit(ctx, 160, 76, TREE, PALS.tree)

  drawCottage(ctx, 36, 70, state.buildings.cottage, night)
  if (state.buildings.windmill > 0) drawWindmill(ctx, 74, 58, t, night)
  if (state.buildings.tower > 0) drawTower(ctx, 112, 52, state.buildings.tower, night, t)
  if (state.buildings.lumber > 0) {
    px(ctx, 24, 96, 14, 10, '#8a5a32')
    px(ctx, 26, 93, 10, 4, '#c49258')
    px(ctx, 28, 90, 6, 4, '#a87440')
  }
  if (state.buildings.smith > 0) {
    px(ctx, 128, 96, 16, 12, '#6a5344')
    px(ctx, 130, 91, 12, 6, '#8a8478')
    px(ctx, 134, 87, 3, 5, '#d8d0c4')
  }
  if (state.buildings.quarry > 0) blit(ctx, 136, 104, ROCK, PALS.rock)

  drawCampfire(ctx, 84, 98, t)
  for (let i = 0; i < 4 + tier; i++) blit(ctx, 48 + i * 9, 112, CROP, PALS.crop)
  blit(ctx, 44, 104, FLOWER_P, PALS.flowerP)
  blit(ctx, 122, 106, FLOWER_W, PALS.flowerW)
  blit(ctx, 68, 108, FLOWER_P, PALS.flowerP)
  blit(ctx, 108, 110, FLOWER_W, PALS.flowerW)

  for (const v of state.villagers) {
    if (sceneOf(v) === 'island') drawVillager(ctx, v, t)
  }
}

function renderMine(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, night ? '#17191f' : '#3a322a')
  px(ctx, 0, 0, CANVAS_W, 28, night ? '#22262e' : '#4a4036')
  px(ctx, 0, 156, CANVAS_W, 40, night ? '#2a241c' : '#5a4634')
  px(ctx, 10, 36, 8, 130, '#6a4a28')
  px(ctx, 162, 36, 8, 130, '#6a4a28')
  px(ctx, 10, 42, 160, 7, '#8a6238')
  px(ctx, 10, 70, 160, 5, '#7a5430')
  px(ctx, 22, 78, 136, 78, night ? '#3a342c' : '#6d5c4a')
  px(ctx, 30, 90, 120, 60, night ? '#322c24' : '#7d6b56')
  px(ctx, 24, 148, 132, 4, '#4a3a2a')
  px(ctx, 28, 152, 4, 8, '#6a4a28')
  px(ctx, 148, 152, 4, 8, '#6a4a28')

  const spark = Math.floor(t * 4) % 2
  px(ctx, 42, 100, 14, 8, '#8d949c')
  px(ctx, 46, 102, 4, 3, spark ? '#e8f4ff' : '#c5ccd2')
  px(ctx, 80, 112, 16, 9, '#8d949c')
  px(ctx, 86, 114, 4, 3, '#e8c84a')
  px(ctx, 118, 102, 14, 8, '#8d949c')
  px(ctx, 122, 104, 4, 3, spark ? '#d2b4ff' : '#c5ccd2')
  blit(ctx, 34, 128, ROCK, PALS.rock)
  blit(ctx, 68, 132, ROCK, PALS.rock)
  blit(ctx, 104, 126, ROCK, PALS.rock)
  blit(ctx, 136, 134, ROCK, PALS.rock)
  px(ctx, 86, 50, 8, 3, '#f0d060')
  px(ctx, 88, 46, 4, 5, '#ffe08a')
  px(ctx, 87, 53, 6, 8, '#c9a06a')
  if (state.buildings.quarry > 0) {
    px(ctx, 24, 54, 18, 12, '#6a5344')
    px(ctx, 26, 50, 14, 5, '#8a8478')
  }
  for (const v of state.villagers) {
    if (sceneOf(v) === 'mine') drawVillager(ctx, v, t)
  }
}

function renderForest(ctx: CanvasRenderingContext2D, state: GameState, t: number, night: boolean): void {
  sky(ctx, night, t, ['#7eb8d4', '#a8d0a4', '#6aa85a'])
  px(ctx, 0, 96, CANVAS_W, 100, night ? '#2c4632' : '#4f9340')
  px(ctx, 0, 148, CANVAS_W, 48, night ? '#243828' : '#3d7a34')
  px(ctx, 58, 118, 70, 22, night ? '#3a5240' : '#6db552')
  blit(ctx, 2, 62, TREE, PALS.tree)
  blit(ctx, 16, 56, TREE, PALS.tree)
  blit(ctx, 32, 64, TREE, PALS.tree)
  blit(ctx, 140, 58, TREE, PALS.tree)
  blit(ctx, 154, 64, TREE, PALS.tree)
  blit(ctx, 166, 70, TREE, PALS.tree)
  blit(ctx, 0, 96, TREE, PALS.tree)
  blit(ctx, 164, 100, TREE, PALS.tree)
  blit(ctx, 46, 132, FLOWER_P, PALS.flowerP)
  blit(ctx, 128, 136, FLOWER_W, PALS.flowerW)
  blit(ctx, 70, 140, CROP, PALS.crop)

  for (const m of state.monsters) {
    drawMonster(ctx, m.kind, m.x | 0, (m.y | 0) - 8, t + m.anim, m.hitT > 0)
    const ratio = Math.max(0, m.hp / m.maxHp)
    px(ctx, (m.x | 0) - 1, (m.y | 0) - 12, 16, 4, '#2a1a12')
    px(ctx, m.x | 0, (m.y | 0) - 11, Math.round(14 * ratio), 2, ratio > 0.35 ? '#6ad06a' : '#e24b5a')
  }

  for (const v of state.villagers) {
    if (sceneOf(v) === 'forest') drawVillager(ctx, v, t)
  }

}

export function drawPortrait(ctx: CanvasRenderingContext2D, look: 0 | 1 | 2): void {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 32, 32)
  const pal = VILLAGER_PALS[look]
  blit(ctx, 8, 10, VILLAGER_IDLE, pal)
  if (look === 2) blit(ctx, 8, 7, HAT_STRAW, pal)
}

export function drawIcon(ctx: CanvasRenderingContext2D, icon: string): void {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 16, 16)
  const { rows, pal } = iconRows(icon)
  const ox = Math.max(0, Math.floor((16 - (rows[0]?.length ?? 0)) / 2))
  const oy = Math.max(0, Math.floor((16 - rows.length) / 2))
  blit(ctx, ox, oy, rows, pal)
}
