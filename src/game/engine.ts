import {
  BOSSES,
  BUILDINGS,
  ITEMS,
  LAYOUT,
  MAX_VILLAGERS,
  MONSTERS,
  QUESTS,
  RECIPES,
  SAVE_VERSION,
  SHOP_ITEMS,
  TECHS,
  VILLAGER_DEFS,
  backpackSize,
  buildingCost,
  cottageCap,
  emptyStats,
  expandCost,
  expToNext,
  recruitCost,
  resourceCap,
  techCost,
} from './data'
import type {
  BuildingId,
  GameState,
  ItemInst,
  Job,
  Monster,
  MonsterKind,
  OfflineSummary,
  Recipe,
  SceneId,
  Slot,
  TechId,
  Villager,
} from './types'

export function nextUid(state: GameState): string {
  state.uid += 1
  return `i${state.uid}`
}

function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n))
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx
  const dy = ay - by
  return Math.hypot(dx, dy)
}

export function createVillager(index: number): Villager {
  const def = VILLAGER_DEFS[index]
  return {
    id: `v${index + 1}`,
    name: def.name,
    look: def.look,
    level: 1,
    exp: 0,
    hp: 36,
    job: 'farm',
    x: 78 + index * 22,
    y: LAYOUT.farmY,
    tx: 78 + index * 22,
    ty: LAYOUT.farmY,
    facing: 1,
    phase: 'walk',
    workT: 0,
    anim: 0,
    bubble: 'heart',
    bubbleT: 2.4,
    weapon: null,
    tool: null,
    armor: null,
    backpack: [],
    resting: false,
  }
}

export function createNewGame(): GameState {
  const state: GameState = {
    wood: 60,
    stone: 40,
    crops: 40,
    coins: 80,
    islandTier: 0,
    lowKey: false,
    lastSave: Date.now(),
    buildings: {
      campfire: 1,
      cottage: 1,
      lumber: 0,
      quarry: 0,
      windmill: 1,
      smith: 0,
      tower: 1,
    },
    tech: {
      woodlore: 0,
      mining: 0,
      harvest: 0,
      combatxp: 0,
      refine: 0,
      backpack: 0,
    },
    villagers: [],
    selectedId: 'v1',
    storage: [],
    monsters: [],
    popups: [],
    particles: [],
    uid: 1,
    spawnT: 1.2,
    tapCd: 0,
    toast: null,
    toastT: 0,
    offline: null,
    tab: 'island',
    islandSub: 'build',
    gearSub: 'pack',
    monsterTier: 1,
    combatLog: ['森林邊緣傳來史萊姆的彈跳聲。'],
    boostWorkT: 0,
    boostAtkT: 0,
    saveVersion: SAVE_VERSION,
    autoStoreOverflow: true,
    stats: emptyStats(),
    claimedQuests: [],
    forestKills: 0,
    balloon: null,
    balloonT: 3.2,
    scene: 'island',
  }
  state.villagers = [createVillager(0)]
  return state
}

export function selectedVillager(state: GameState): Villager {
  return state.villagers.find((v) => v.id === state.selectedId) ?? state.villagers[0]
}

export function findItem(list: ItemInst[], uid: string | null): ItemInst | undefined {
  if (!uid) return undefined
  return list.find((i) => i.uid === uid)
}

export function itemOf(v: Villager, uid: string | null): ItemInst | undefined {
  return findItem(v.backpack, uid)
}

export function villagerStats(state: GameState, v: Villager) {
  const weapon = itemOf(v, v.weapon)
  const tool = itemOf(v, v.tool)
  const armor = itemOf(v, v.armor)
  const w = weapon ? ITEMS[weapon.defId] : undefined
  const t = tool ? ITEMS[tool.defId] : undefined
  const a = armor ? ITEMS[armor.defId] : undefined
  const tower = state.buildings.tower
  const maxHp = 36 + (v.level - 1) * 6 + (a?.hp ?? 0)
  const atk = 3 + (v.level - 1) + (w?.atk ?? 0) + tower + (state.boostAtkT > 0 ? 3 : 0)
  const def = 1 + Math.floor((v.level - 1) / 2) + (a?.def ?? 0)
  const work =
    1 +
    (v.level - 1) * 0.06 +
    (t?.work ?? 0) +
    (v.job === 'chop' ? state.tech.woodlore * 0.05 : 0) +
    (v.job === 'mine' ? state.tech.mining * 0.05 : 0) +
    (v.job === 'farm' ? state.tech.harvest * 0.05 : 0) +
    (state.boostWorkT > 0 ? 0.25 : 0)
  const gather = t?.gather ?? 0
  return { maxHp, atk, def, work, gather }
}

export function sceneOf(v: Villager): SceneId {
  if (v.resting || v.job === 'farm') return 'island'
  if (v.job === 'mine') return 'mine'
  return 'forest'
}

export function addPopup(
  state: GameState,
  x: number,
  y: number,
  text: string,
  kind: GameState['popups'][number]['kind'],
  icon?: string,
  scene: SceneId = 'island',
): void {
  state.popups.push({
    id: `p${state.uid++}`,
    x,
    y,
    text,
    icon,
    kind,
    life: kind === 'level' ? 1.8 : 1.4,
    scene,
  })
}

function logCombat(state: GameState, text: string): void {
  state.combatLog = [text, ...state.combatLog].slice(0, 8)
}

export function burst(state: GameState, x: number, y: number, color: string, n = 8): void {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * (8 + (i % 3) * 4),
      vy: Math.sin(a) * (8 + (i % 3) * 4) - 6,
      life: 0.45 + (i % 3) * 0.08,
      color,
    })
  }
}

function toast(state: GameState, text: string): void {
  state.toast = text
  state.toastT = 2.2
}

function capAdd(state: GameState, key: 'wood' | 'stone' | 'crops', amount: number): number {
  const cap = resourceCap(state.islandTier)
  const before = state[key]
  state[key] = clamp(state[key] + amount, 0, cap)
  return state[key] - before
}

function countMat(v: Villager, storage: ItemInst[], defId: string): number {
  const bag = v.backpack.filter((i) => i.defId === defId).reduce((s, i) => s + i.qty, 0)
  const st = storage.filter((i) => i.defId === defId).reduce((s, i) => s + i.qty, 0)
  return bag + st
}

function takeMat(v: Villager, storage: ItemInst[], defId: string, qty: number): boolean {
  let left = qty
  const consume = (list: ItemInst[]) => {
    for (const it of list) {
      if (left <= 0) break
      if (it.defId !== defId) continue
      const use = Math.min(it.qty, left)
      it.qty -= use
      left -= use
    }
  }
  consume(v.backpack)
  consume(storage)
  v.backpack = v.backpack.filter((i) => i.qty > 0)
  for (let i = storage.length - 1; i >= 0; i--) {
    if (storage[i].qty <= 0) storage.splice(i, 1)
  }
  return left <= 0
}

function addToBag(state: GameState, v: Villager, defId: string, qty: number): void {
  const def = ITEMS[defId]
  if (def.kind === 'material') {
    const exist = v.backpack.find((i) => i.defId === defId)
    if (exist) {
      exist.qty += qty
      return
    }
  }
  const size = backpackSize(state.tech.backpack)
  if (v.backpack.length < size) {
    v.backpack.push({ uid: nextUid(state), defId, qty })
    return
  }
  if (def.kind === 'material' && !state.autoStoreOverflow) {
    toast(state, `${v.name} 背包已滿，素材遺失了`)
    addPopup(state, v.x, v.y - 14, '背包已滿', 'dmg', undefined, sceneOf(v))
    return
  }
  const exist = state.storage.find((i) => i.defId === defId && def.kind === 'material')
  if (exist) exist.qty += qty
  else state.storage.push({ uid: nextUid(state), defId, qty })
  toast(state, `${v.name} 背包已滿，素材已存入島嶼倉庫`)
  addPopup(state, v.x, v.y - 16, '已存倉', 'loot', def.icon, sceneOf(v))
  logCombat(state, `${v.name} 背包已滿，${def.name} 已存入島嶼倉庫`)
}

export function jobTarget(state: GameState, v: Villager): { x: number; y: number } {
  if (v.resting) return { x: 120, y: LAYOUT.restY }
  if (v.job === 'farm') return { x: 58 + v.look * 22, y: LAYOUT.farmY }
  if (v.job === 'mine') return { x: 62 + v.look * 40, y: LAYOUT.mineY }
  if (v.job === 'chop') return { x: 48 + v.look * 24, y: LAYOUT.forestY }
  const m = state.monsters[0]
  if (m) return { x: m.x - 18, y: m.y + 10 }
  return { x: 150, y: LAYOUT.forestY }
}

function spawnBoss(state: GameState): void {
  const info = BOSSES[state.monsterTier]
  const hp = info.hp + state.islandTier * 12
  state.monsters = [{
    id: `b${state.uid++}`,
    kind: info.kind,
    hp,
    maxHp: hp,
    x: 156,
    y: LAYOUT.monsterY,
    anim: 0,
    hitT: 0,
    boss: true,
  }]
  state.forestKills = 0
  toast(state, `${info.name} 出現了！`)
  logCombat(state, `${info.name} 降臨森林！`)
}

function spawnMonster(state: GameState): void {
  const fighters = state.villagers.filter((v) => v.job === 'fight' && !v.resting).length
  if (fighters <= 0) return
  if (state.monsters.some((m) => m.boss)) return
  if (state.forestKills >= 10) {
    spawnBoss(state)
    return
  }
  if (state.monsters.length >= 1 + Math.min(2, state.islandTier)) return
  const cycle: MonsterKind[] =
    state.monsterTier >= 3 ? ['goblin', 'sprite', 'sprite'] : state.monsterTier === 2 ? ['slime', 'goblin', 'sprite'] : ['slime', 'goblin', 'sprite']
  const kind = cycle[state.uid % cycle.length]
  const info = MONSTERS[kind]
  const hp = info.hp + state.islandTier * 4 + (state.monsterTier - 1) * 8
  state.monsters.push({
    id: `m${state.uid++}`,
    kind,
    hp,
    maxHp: hp,
    x: 148 + Math.random() * 36,
    y: LAYOUT.monsterY + Math.random() * 16,
    anim: 0,
    hitT: 0,
  })
}

function gainExp(state: GameState, v: Villager, amount: number): void {
  const bonus = 1 + state.tech.combatxp * 0.12
  v.exp += Math.round(amount * bonus)
  while (v.exp >= expToNext(v.level)) {
    v.exp -= expToNext(v.level)
    v.level += 1
    const stats = villagerStats(state, v)
    v.hp = stats.maxHp
    addPopup(state, v.x, v.y - 16, 'LV UP!', 'level', undefined, sceneOf(v))
    burst(state, v.x + 6, v.y, '#ffe08a', 12)
    toast(state, `${v.name} 升到 Lv.${v.level}！`)
    logCombat(state, `${v.name} 升到 Lv.${v.level}！`)
  }
}

function killMonster(state: GameState, v: Villager, m: Monster): void {
  if (m.boss) {
    const info = BOSSES[state.monsterTier]
    const coins = (info.coins + state.buildings.tower) * 2
    state.coins += coins
    gainExp(state, v, info.exp + 12)
    state.stats.bosses += 1
    state.stats.monsters += 1
    const drops: { defId: string; qty: number }[] = [
      { defId: 'stardust_crystal', qty: 1 },
      { defId: MONSTERS[m.kind].mat, qty: 1 },
      { defId: state.monsterTier >= 2 ? 'goblin_fang' : 'slime_gel', qty: 1 },
    ]
    for (const drop of drops) addToBag(state, v, drop.defId, drop.qty)
    addPopup(state, v.x, v.y - 18, `+${coins} 星光幣`, 'bonus', 'coin', 'forest')
    addPopup(state, m.x, m.y - 16, '頭目倒下！', 'level', 'crystal', 'forest')
    burst(state, m.x + 8, m.y, '#ffe08a', 18)
    burst(state, m.x + 4, m.y - 6, '#c09cff', 12)
    v.bubble = 'loot'
    v.bubbleT = 1.8
    logCombat(state, `${v.name} 打倒${info.name}，獲得雙倍星光幣與稀有素材`)
    state.monsters = []
    toast(state, `${info.name} 被打倒了！`)
    return
  }
  const info = MONSTERS[m.kind]
  state.coins += info.coins + state.buildings.tower
  gainExp(state, v, info.exp)
  state.stats.monsters += 1
  state.forestKills += 1
  addPopup(state, v.x, v.y - 18, `+${info.exp} EXP`, 'bonus', undefined, 'forest')
  addToBag(state, v, info.mat, 1)
  const mat = ITEMS[info.mat]
  addPopup(state, m.x, m.y - 10, `+1 ${mat.name}`, 'loot', mat.icon, 'forest')
  burst(state, m.x + 4, m.y, '#b6f0a8', 10)
  v.bubble = 'loot'
  v.bubbleT = 1.6
  logCombat(state, `${v.name} 打倒${info.name}，獲得 ${mat.name}`)
  if (Math.random() < 0.12 + state.buildings.smith * 0.04) {
    const drops = ['wood_sword', 'cloth_armor', 'wood_axe']
    const defId = drops[Math.floor(Math.random() * drops.length)]
    addToBag(state, v, defId, 1)
    addPopup(state, m.x + 6, m.y - 18, ITEMS[defId].name, 'loot', ITEMS[defId].icon, 'forest')
  }
  state.monsters = state.monsters.filter((x) => x.id !== m.id)
  if (state.forestKills >= 10) spawnBoss(state)
}

function workYield(state: GameState, v: Villager): void {
  const stats = villagerStats(state, v)
  if (v.job === 'chop') {
    const n = 2 + stats.gather + state.buildings.lumber + state.tech.woodlore + state.islandTier
    const got = capAdd(state, 'wood', n)
    state.stats.wood += got
    addPopup(state, v.x, v.y - 12, `+${got} 木頭`, 'bonus', 'wood', 'forest')
    v.bubble = 'wood'
  } else if (v.job === 'mine') {
    const n = 2 + stats.gather + state.buildings.quarry + state.tech.mining + state.islandTier
    const got = capAdd(state, 'stone', n)
    state.stats.stone += got
    addPopup(state, v.x, v.y - 12, `+${got} 石頭`, 'bonus', 'stone', 'mine')
    v.bubble = 'stone'
  } else if (v.job === 'farm') {
    const n = 2 + stats.gather + state.buildings.windmill + state.tech.harvest + state.islandTier
    const got = capAdd(state, 'crops', n)
    state.stats.crops += got
    addPopup(state, v.x, v.y - 12, `+${got} 農作物`, 'bonus', 'crop', 'island')
    v.bubble = 'crop'
  }
  v.bubbleT = 1.4
}

function tickVillager(state: GameState, v: Villager, dt: number): void {
  const stats = villagerStats(state, v)
  v.hp = clamp(v.hp, 0, stats.maxHp)
  v.anim += dt
  if (v.bubbleT > 0) {
    v.bubbleT -= dt
    if (v.bubbleT <= 0) v.bubble = Math.random() < 0.35 ? 'heart' : null
  } else if (Math.random() < dt * 0.25) {
    v.bubble = v.job === 'fight' ? 'coin' : 'heart'
    v.bubbleT = 1.8
  }

  if (v.job === 'fight' && !v.resting && v.hp < stats.maxHp * 0.22) {
    v.resting = true
    v.x = 120
    v.y = LAYOUT.restY
    logCombat(state, `${v.name} 體力不足，回營火休息`)
  }
  if (v.resting) {
    const heal = (8 + state.buildings.campfire * 3) * dt
    v.hp = clamp(v.hp + heal, 0, stats.maxHp)
    const t = jobTarget(state, v)
    v.tx = t.x
    v.ty = t.y
    if (v.hp >= stats.maxHp * 0.86) {
      v.resting = false
      addPopup(state, v.x, v.y - 12, '休息完畢', 'heal', 'heart', 'island')
      if (v.job === 'fight') {
        v.x = 150
        v.y = LAYOUT.forestY
      }
    }
  } else {
    const t = jobTarget(state, v)
    v.tx = t.x
    v.ty = t.y
  }

  const d = dist(v.x, v.y, v.tx, v.ty)
  if (d > 1.4) {
    v.phase = 'walk'
    const sp = 22 + stats.work * 6
    v.x += ((v.tx - v.x) / d) * sp * dt
    v.y += ((v.ty - v.y) / d) * sp * dt
    v.facing = v.tx >= v.x ? 1 : -1
    return
  }

  if (v.resting) {
    v.phase = 'rest'
    return
  }

  if (v.job === 'fight') {
    v.phase = 'fight'
    const m = state.monsters.find((x) => dist(v.x, v.y, x.x, x.y) < 16) ?? state.monsters[0]
    if (!m) return
    v.workT += dt * stats.work
    if (v.workT >= 0.7) {
      v.workT = 0
      const boss = m.boss ? BOSSES[state.monsterTier] : null
      const dmg = Math.max(1, stats.atk - (boss ? boss.def : MONSTERS[m.kind].def))
      m.hp -= dmg
      m.hitT = 0.18
      addPopup(state, m.x, m.y - 8, `-${dmg}`, 'dmg', undefined, 'forest')
      burst(state, m.x + 4, m.y + 2, '#fff4c8', 4)
      const mdmg = Math.max(1, (boss ? boss.atk : MONSTERS[m.kind].atk) - stats.def)
      v.hp -= mdmg
      if (m.hp <= 0) killMonster(state, v, m)
    }
    return
  }

  v.phase = 'work'
  v.workT += dt * stats.work
  const need = v.job === 'farm' ? 2.4 : 1.8
  if (v.workT >= need) {
    v.workT = 0
    workYield(state, v)
    burst(state, v.x + 5, v.y + 4, '#d8f0a0', 5)
  }
}

export function tick(state: GameState, dt: number): void {
  const clamped = Math.min(dt, 0.1)
  state.tapCd = Math.max(0, state.tapCd - clamped)
  state.boostWorkT = Math.max(0, state.boostWorkT - clamped)
  state.boostAtkT = Math.max(0, state.boostAtkT - clamped)
  if (state.toastT > 0) {
    state.toastT -= clamped
    if (state.toastT <= 0) state.toast = null
  }

  state.spawnT -= clamped
  if (state.spawnT <= 0) {
    spawnMonster(state)
    state.spawnT = 2.4
  }

  if (state.buildings.tower > 0) {
    state.coins += state.buildings.tower * 0.35 * clamped
  }

  tickBalloon(state, clamped)

  for (const m of state.monsters) {
    m.anim += clamped
    m.hitT = Math.max(0, m.hitT - clamped)
    m.x += Math.sin(m.anim * 2) * 4 * clamped
  }

  for (const v of state.villagers) tickVillager(state, v, clamped)

  for (const p of state.popups) {
    p.life -= clamped
    p.y -= 10 * clamped
  }
  state.popups = state.popups.filter((p) => p.life > 0)

  for (const p of state.particles) {
    p.life -= clamped
    p.x += p.vx * clamped
    p.y += p.vy * clamped
    p.vy += 18 * clamped
  }
  state.particles = state.particles.filter((p) => p.life > 0)
}

export function setJob(state: GameState, id: string, job: Job): void {
  const v = state.villagers.find((x) => x.id === id)
  if (!v) return
  v.job = job
  v.resting = false
  v.workT = 0
  const spawn =
    job === 'farm' ? { x: 90, y: LAYOUT.farmY } : job === 'mine' ? { x: 110, y: LAYOUT.mineY } : { x: 80, y: LAYOUT.forestY }
  v.x = spawn.x
  v.y = spawn.y
  toast(state, `${v.name} 改為${job === 'chop' ? '砍樹' : job === 'mine' ? '挖礦' : job === 'farm' ? '種田' : '打怪'}`)
}

export function selectVillager(state: GameState, id: string): void {
  if (state.villagers.some((v) => v.id === id)) state.selectedId = id
}

export function tapIsland(state: GameState, x: number, y: number, scene: SceneId): void {
  if (state.tapCd > 0) return
  state.tapCd = 0.35
  if (scene === 'island' && state.balloon && dist(x, y, state.balloon.x + 14, state.balloon.y + 18) < 24) {
    popBalloon(state)
    return
  }
  const v = state.villagers.find((p) => sceneOf(p) === scene && dist(x, y, p.x, p.y - 8) < 18)
  if (v) {
    const bonus = 1 + Math.floor(v.level / 2)
    if (v.job === 'chop') capAdd(state, 'wood', bonus)
    else if (v.job === 'mine') capAdd(state, 'stone', bonus)
    else if (v.job === 'farm') capAdd(state, 'crops', bonus)
    else state.coins += bonus
    addPopup(state, v.x, v.y - 14, '加油！', 'bonus', 'heart', scene)
    burst(state, v.x + 6, v.y, '#ffe08a', 8)
    return
  }
  if (scene === 'mine') {
    state.stats.stone += capAdd(state, 'stone', 1)
    addPopup(state, x, y, '+1 石頭', 'bonus', 'stone', scene)
    burst(state, x, y, '#c5ccd2', 6)
    return
  }
  if (scene === 'forest') {
    state.stats.wood += capAdd(state, 'wood', 1)
    addPopup(state, x, y, '+1 木頭', 'bonus', 'wood', scene)
    burst(state, x, y, '#c49258', 6)
    return
  }
  state.stats.crops += capAdd(state, 'crops', 1)
  addPopup(state, x, y, '+1 農作物', 'bonus', 'crop', scene)
  burst(state, x, y, '#e8c84a', 6)
}

export function setMonsterTier(state: GameState, tier: 1 | 2 | 3): void {
  state.monsterTier = tier
  state.monsters = []
  toast(state, `怪物強度調整為 ${tier} 階`)
}

export function buyShop(state: GameState, shopId: string): boolean {
  const item = SHOP_ITEMS.find((s) => s.id === shopId)
  if (!item) return false
  if (state.coins < item.coins) {
    toast(state, '星光幣不足')
    return false
  }
  const v = selectedVillager(state)
  if (item.kind === 'boost') {
    state.coins -= item.coins
    if (item.boost === 'work') state.boostWorkT = 60
    if (item.boost === 'atk') state.boostAtkT = 60
    if (item.boost === 'heal') {
      for (const vill of state.villagers) vill.hp = villagerStats(state, vill).maxHp
    }
    toast(state, `使用了 ${item.name}`)
    return true
  }
  if (!item.defId) return false
  state.coins -= item.coins
  addToBag(state, v, item.defId, item.qty ?? 1)
  toast(state, `購入 ${item.name}`)
  return true
}

function canPay(state: GameState, wood: number, stone: number, coins: number): boolean {
  return state.wood >= wood && state.stone >= stone && state.coins >= coins
}

export function upgradeBuilding(state: GameState, id: BuildingId): boolean {
  const meta = BUILDINGS.find((b) => b.id === id)!
  const lv = state.buildings[id]
  if (lv >= meta.max) {
    toast(state, `${meta.name} 已達最高等級`)
    return false
  }
  const cost = buildingCost(id, lv)
  if (!canPay(state, cost.wood, cost.stone, cost.coins)) {
    toast(state, '資源不足')
    return false
  }
  state.wood -= cost.wood
  state.stone -= cost.stone
  state.coins -= cost.coins
  state.buildings[id] = lv + 1
  state.stats.upgrades += 1
  toast(state, `${meta.name} 升到 Lv.${lv + 1}`)
  burst(state, 90, 90, '#ffe08a', 10)
  return true
}

export function upgradeTech(state: GameState, id: TechId): boolean {
  const meta = TECHS.find((t) => t.id === id)!
  const lv = state.tech[id]
  if (lv >= meta.max) {
    toast(state, `${meta.name} 已達最高等級`)
    return false
  }
  const cost = techCost(lv)
  if (state.crops < cost) {
    toast(state, '農作物不足')
    return false
  }
  state.crops -= cost
  state.tech[id] = lv + 1
  toast(state, `${meta.name} 升到 Lv.${lv + 1}`)
  return true
}

export function recruit(state: GameState): boolean {
  const cap = cottageCap(state.buildings.cottage)
  if (state.villagers.length >= MAX_VILLAGERS || state.villagers.length >= cap) {
    toast(state, cap < MAX_VILLAGERS ? '請先升級小木屋' : '村民已滿 3 人')
    return false
  }
  const cost = recruitCost(state.villagers.length)
  if (state.coins < cost) {
    toast(state, '星光幣不足')
    return false
  }
  state.coins -= cost
  const v = createVillager(state.villagers.length)
  state.villagers.push(v)
  state.selectedId = v.id
  state.stats.recruits += 1
  toast(state, `${v.name} 加入小島！`)
  return true
}

export function expandIsland(state: GameState): boolean {
  if (state.islandTier >= 3) {
    toast(state, '小島已擴到最大')
    return false
  }
  const cost = expandCost(state.islandTier)
  if (!canPay(state, cost.wood, cost.stone, cost.coins)) {
    toast(state, '資源不足')
    return false
  }
  state.wood -= cost.wood
  state.stone -= cost.stone
  state.coins -= cost.coins
  state.islandTier += 1
  toast(state, `小島擴張至第 ${state.islandTier + 1} 階`)
  return true
}

export function recipeCost(state: GameState, recipe: Recipe): { wood: number; stone: number } {
  const cut = 1 - state.tech.refine * 0.06
  return {
    wood: Math.max(1, Math.round(recipe.wood * cut)),
    stone: Math.max(1, Math.round(recipe.stone * cut)),
  }
}

export function craft(state: GameState, recipeId: string): boolean {
  const recipe = RECIPES.find((r) => r.id === recipeId)
  if (!recipe) return false
  if (state.buildings.smith < recipe.smithLv) {
    toast(state, '需要更高級的鐵匠鋪')
    return false
  }
  const v = selectedVillager(state)
  const cost = recipeCost(state, recipe)
  if (state.wood < cost.wood || state.stone < cost.stone) {
    toast(state, '木頭或石頭不足')
    return false
  }
  for (const m of recipe.mats) {
    if (countMat(v, state.storage, m.defId) < m.qty) {
      toast(state, `缺少 ${ITEMS[m.defId].name}`)
      return false
    }
  }
  state.wood -= cost.wood
  state.stone -= cost.stone
  for (const m of recipe.mats) takeMat(v, state.storage, m.defId, m.qty)
  addToBag(state, v, recipe.resultId, 1)
  state.stats.crafted += 1
  toast(state, `鍛造完成：${ITEMS[recipe.resultId].name}`)
  return true
}

export function equipItem(state: GameState, uid: string): boolean {
  const v = selectedVillager(state)
  const item = v.backpack.find((i) => i.uid === uid)
  if (!item) return false
  const def = ITEMS[item.defId]
  if (def.kind === 'material') {
    toast(state, '素材無法裝備')
    return false
  }
  const slot = def.kind as Slot
  const prev = v[slot]
  v[slot] = item.uid
  if (prev && prev !== item.uid) {
    // keep previous in backpack
  }
  const stats = villagerStats(state, v)
  v.hp = Math.min(v.hp, stats.maxHp)
  toast(state, `${v.name} 裝備了 ${def.name}`)
  return true
}

export function unequipSlot(state: GameState, slot: Slot): void {
  const v = selectedVillager(state)
  v[slot] = null
  const stats = villagerStats(state, v)
  v.hp = Math.min(v.hp, stats.maxHp)
}

export function depositItem(state: GameState, uid: string): void {
  const v = selectedVillager(state)
  const idx = v.backpack.findIndex((i) => i.uid === uid)
  if (idx < 0) return
  const item = v.backpack[idx]
  if (v.weapon === uid || v.tool === uid || v.armor === uid) {
    toast(state, '請先卸下裝備')
    return
  }
  v.backpack.splice(idx, 1)
  const def = ITEMS[item.defId]
  if (def.kind === 'material') {
    const exist = state.storage.find((i) => i.defId === item.defId)
    if (exist) exist.qty += item.qty
    else state.storage.push(item)
  } else state.storage.push(item)
  toast(state, `已存入島嶼倉庫：${def.name}`)
}

export function collectResources(state: GameState): void {
  const v = selectedVillager(state)
  const keep: ItemInst[] = []
  for (const item of v.backpack) {
    const equipped = item.uid === v.weapon || item.uid === v.tool || item.uid === v.armor
    if (equipped || ITEMS[item.defId].kind !== 'material') {
      keep.push(item)
      continue
    }
    const exist = state.storage.find((i) => i.defId === item.defId)
    if (exist) exist.qty += item.qty
    else state.storage.push(item)
  }
  v.backpack = keep
  toast(state, '已將素材收入島嶼倉庫')
}

export function sellItem(state: GameState, uid: string, from: 'bag' | 'storage'): void {
  const v = selectedVillager(state)
  const list = from === 'bag' ? v.backpack : state.storage
  const idx = list.findIndex((i) => i.uid === uid)
  if (idx < 0) return
  const item = list[idx]
  if (from === 'bag' && (v.weapon === uid || v.tool === uid || v.armor === uid)) {
    toast(state, '請先卸下裝備')
    return
  }
  const def = ITEMS[item.defId]
  const qty = def.kind === 'material' ? item.qty : 1
  state.coins += def.sell * qty
  if (def.kind === 'material') list.splice(idx, 1)
  else list.splice(idx, 1)
  toast(state, `出售 ${def.name}，獲得 ${def.sell * qty} 星光幣`)
}

export function withdrawItem(state: GameState, uid: string): void {
  const v = selectedVillager(state)
  const idx = state.storage.findIndex((i) => i.uid === uid)
  if (idx < 0) return
  if (v.backpack.length >= backpackSize(state.tech.backpack)) {
    toast(state, '背包已滿')
    return
  }
  const [item] = state.storage.splice(idx, 1)
  v.backpack.push(item)
}

export function applyOffline(state: GameState, now = Date.now()): OfflineSummary | null {
  const elapsed = Math.max(0, (now - state.lastSave) / 1000)
  if (elapsed < 20) return null
  const seconds = Math.min(elapsed, 8 * 3600)
  const summary: OfflineSummary = {
    seconds,
    wood: 0,
    stone: 0,
    crops: 0,
    coins: 0,
    exp: 0,
    mats: [],
  }
  const matCount: Record<string, number> = {}
  for (const v of state.villagers) {
    const stats = villagerStats(state, v)
    const cycles = Math.floor((seconds / (v.job === 'farm' ? 2.6 : 2.0)) * stats.work)
    if (v.job === 'chop') {
      const n = cycles * (2 + stats.gather + state.buildings.lumber + state.tech.woodlore)
      const got = capAdd(state, 'wood', n)
      summary.wood += got
      state.stats.wood += got
    } else if (v.job === 'mine') {
      const n = cycles * (2 + stats.gather + state.buildings.quarry + state.tech.mining)
      const got = capAdd(state, 'stone', n)
      summary.stone += got
      state.stats.stone += got
    } else if (v.job === 'farm') {
      const n = cycles * (2 + stats.gather + state.buildings.windmill + state.tech.harvest)
      const got = capAdd(state, 'crops', n)
      summary.crops += got
      state.stats.crops += got
    } else {
      const kills = Math.max(1, Math.floor(cycles * 0.7))
      for (let i = 0; i < kills; i++) {
        const kind: MonsterKind = i % 5 === 0 ? 'sprite' : i % 2 === 0 ? 'goblin' : 'slime'
        const info = MONSTERS[kind]
        state.coins += info.coins
        summary.coins += info.coins
        gainExp(state, v, info.exp)
        summary.exp += info.exp
        addToBag(state, v, info.mat, 1)
        state.stats.monsters += 1
        matCount[info.mat] = (matCount[info.mat] ?? 0) + 1
      }
      v.hp = villagerStats(state, v).maxHp
    }
  }
  const towerCoins = Math.floor(state.buildings.tower * 0.35 * seconds)
  state.coins += towerCoins
  summary.coins += towerCoins
  summary.mats = Object.entries(matCount).map(([id, qty]) => ({ name: ITEMS[id].name, qty }))
  state.offline = summary
  state.lastSave = now
  return summary
}

function tickBalloon(state: GameState, dt: number): void {
  if (state.balloon) {
    state.balloon.x += state.balloon.vx * dt
    state.balloon.bob += dt
    state.balloon.y = 78 + Math.sin(state.balloon.bob * 1.6) * 6
    if (state.balloon.x > 250 || state.balloon.x < -40) {
      state.balloon = null
      state.balloonT = 25 + Math.random() * 20
    }
    return
  }
  state.balloonT -= dt
  if (state.balloonT <= 0) {
    const fromLeft = Math.random() < 0.5
    state.balloon = {
      x: fromLeft ? -28 : 248,
      y: 78,
      vx: fromLeft ? 16 : -16,
      bob: 0,
    }
  }
}

function popBalloon(state: GameState): void {
  const b = state.balloon
  if (!b) return
  state.balloon = null
  state.balloonT = 25 + Math.random() * 20
  state.stats.balloons += 1
  burst(state, b.x + 14, b.y + 16, '#ffe08a', 16)
  burst(state, b.x + 10, b.y + 10, '#f0a0d0', 10)
  const roll = Math.random()
  if (roll < 0.34) {
    const coins = 12 + Math.floor(Math.random() * 16)
    state.coins += coins
    addPopup(state, b.x, b.y, `+${coins} 星光幣`, 'bonus', 'coin', 'island')
    toast(state, `氣球寶箱：星光幣 +${coins}`)
  } else if (roll < 0.72) {
    const wood = capAdd(state, 'wood', 8 + Math.floor(Math.random() * 10))
    const stone = capAdd(state, 'stone', 6 + Math.floor(Math.random() * 8))
    const crops = capAdd(state, 'crops', 6 + Math.floor(Math.random() * 8))
    state.stats.wood += wood
    state.stats.stone += stone
    state.stats.crops += crops
    addPopup(state, b.x, b.y, '資源補給', 'loot', 'wood', 'island')
    toast(state, `氣球寶箱：木頭 +${wood}、石頭 +${stone}、農作物 +${crops}`)
  } else {
    if (Math.random() < 0.5) state.boostWorkT = Math.max(state.boostWorkT, 30)
    else state.boostAtkT = Math.max(state.boostAtkT, 30)
    addPopup(state, b.x, b.y, '30秒加成', 'bonus', 'heart', 'island')
    toast(state, '氣球寶箱：獲得 30 秒工作或攻擊加成')
  }
}

export function productionRates(state: GameState): { wood: number; stone: number; crops: number; coins: number } {
  const cap = resourceCap(state.islandTier)
  let wood = 0
  let stone = 0
  let crops = 0
  let coins = state.buildings.tower * 0.35
  for (const v of state.villagers) {
    if (v.resting) continue
    const stats = villagerStats(state, v)
    if (v.job === 'chop') {
      const n = 2 + stats.gather + state.buildings.lumber + state.tech.woodlore + state.islandTier
      wood += (n * stats.work) / 1.8
    } else if (v.job === 'mine') {
      const n = 2 + stats.gather + state.buildings.quarry + state.tech.mining + state.islandTier
      stone += (n * stats.work) / 1.8
    } else if (v.job === 'farm') {
      const n = 2 + stats.gather + state.buildings.windmill + state.tech.harvest + state.islandTier
      crops += (n * stats.work) / 2.4
    } else if (v.job === 'fight') {
      const boss = state.monsters.find((m) => m.boss)
      const info = boss ? BOSSES[state.monsterTier] : MONSTERS[state.monsterTier >= 3 ? 'sprite' : state.monsterTier === 2 ? 'goblin' : 'slime']
      const hp = boss ? boss.maxHp : info.hp + state.islandTier * 4 + (state.monsterTier - 1) * 8
      const def = boss ? BOSSES[state.monsterTier].def : info.def
      const reward = boss ? BOSSES[state.monsterTier].coins * 2 : info.coins
      const dmg = Math.max(1, stats.atk - def)
      const hits = Math.ceil(hp / dmg)
      const seconds = hits * (0.7 / Math.max(0.2, stats.work))
      coins += (reward + state.buildings.tower) / Math.max(1.2, seconds)
    }
  }
  if (state.wood >= cap) wood = 0
  if (state.stone >= cap) stone = 0
  if (state.crops >= cap) crops = 0
  return { wood, stone, crops, coins }
}

export function questReady(state: GameState): boolean {
  return QUESTS.some((q) => !state.claimedQuests.includes(q.id) && state.stats[q.stat] >= q.goal)
}

export function claimQuest(state: GameState, id: string): boolean {
  const quest = QUESTS.find((q) => q.id === id)
  if (!quest) return false
  if (state.claimedQuests.includes(id)) {
    toast(state, '這個任務已經領過了')
    return false
  }
  if (state.stats[quest.stat] < quest.goal) {
    toast(state, '任務尚未完成')
    return false
  }
  state.claimedQuests.push(id)
  state.coins += quest.coins
  if (quest.mats) {
    for (const mat of quest.mats) {
      const exist = state.storage.find((i) => i.defId === mat.defId)
      if (exist) exist.qty += mat.qty
      else state.storage.push({ uid: nextUid(state), defId: mat.defId, qty: mat.qty })
    }
  }
  toast(state, `領取任務獎勵：星光幣 +${quest.coins}`)
  return true
}

export function setAutoStore(state: GameState, on: boolean): void {
  state.autoStoreOverflow = on
  toast(state, on ? '背包滿時會自動存倉' : '背包滿時素材將不再自動存倉')
}

export function storeAllMaterials(state: GameState): void {
  collectResources(state)
}

export function bossProgress(state: GameState): { kills: number; active: boolean; name: string; hp: number; maxHp: number } {
  const boss = state.monsters.find((m) => m.boss)
  const info = BOSSES[state.monsterTier]
  return {
    kills: Math.min(10, state.forestKills),
    active: Boolean(boss),
    name: info.name,
    hp: boss?.hp ?? 0,
    maxHp: boss?.maxHp ?? 1,
  }
}

export function formatAway(seconds: number): string {
  const s = Math.floor(seconds)
  if (s < 60) return `${s} 秒`
  if (s < 3600) return `${Math.floor(s / 60)} 分鐘`
  return `${Math.floor(s / 3600)} 小時 ${Math.floor((s % 3600) / 60)} 分`
}

