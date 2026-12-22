export type Job = 'chop' | 'mine' | 'farm' | 'fight'
export type Slot = 'weapon' | 'tool' | 'armor'
export type Rarity = 'common' | 'fine' | 'rare' | 'epic'
export type ItemKind = 'material' | 'weapon' | 'tool' | 'armor'
export type BuildingId =
  | 'campfire'
  | 'cottage'
  | 'lumber'
  | 'quarry'
  | 'windmill'
  | 'smith'
  | 'tower'
export type TechId =
  | 'woodlore'
  | 'mining'
  | 'harvest'
  | 'combatxp'
  | 'refine'
  | 'backpack'
export type MonsterKind = 'slime' | 'goblin' | 'sprite'
export type TabId = 'island' | 'mine' | 'forest' | 'gear' | 'shop' | 'quests'
export type PopupId = 'build' | 'gear' | 'quests' | 'shop'
export type IslandSub = 'build' | 'tech' | 'expand'
export type GearSub = 'pack' | 'forge'
export type SceneId = 'island' | 'mine' | 'forest'

export interface ItemDef {
  id: string
  name: string
  kind: ItemKind
  rarity: Rarity
  icon: string
  sell: number
  atk?: number
  def?: number
  hp?: number
  work?: number
  gather?: number
  desc: string
}

export interface ItemInst {
  uid: string
  defId: string
  qty: number
}

export interface Recipe {
  id: string
  resultId: string
  wood: number
  stone: number
  mats: { defId: string; qty: number }[]
  smithLv: number
}

export interface Villager {
  id: string
  name: string
  look: 0 | 1 | 2
  level: number
  exp: number
  hp: number
  job: Job
  x: number
  y: number
  tx: number
  ty: number
  facing: 1 | -1
  phase: 'walk' | 'work' | 'rest' | 'fight'
  workT: number
  anim: number
  bubble: 'heart' | 'coin' | 'wood' | 'stone' | 'crop' | 'loot' | null
  bubbleT: number
  weapon: string | null
  tool: string | null
  armor: string | null
  backpack: ItemInst[]
  resting: boolean
}

export interface Monster {
  id: string
  kind: MonsterKind
  hp: number
  maxHp: number
  x: number
  y: number
  anim: number
  hitT: number
  boss?: boolean
}

export interface Balloon {
  x: number
  y: number
  vx: number
  bob: number
}

export interface GameStats {
  wood: number
  stone: number
  crops: number
  monsters: number
  bosses: number
  crafted: number
  upgrades: number
  balloons: number
  recruits: number
}

export interface Popup {
  id: string
  x: number
  y: number
  text: string
  icon?: string
  kind: 'loot' | 'level' | 'bonus' | 'heal' | 'dmg'
  life: number
  scene: SceneId
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

export interface OfflineSummary {
  seconds: number
  wood: number
  stone: number
  crops: number
  coins: number
  exp: number
  mats: { name: string; qty: number }[]
}

export interface GameState {
  wood: number
  stone: number
  crops: number
  coins: number
  islandTier: number
  lowKey: boolean
  lastSave: number
  buildings: Record<BuildingId, number>
  tech: Record<TechId, number>
  villagers: Villager[]
  selectedId: string
  storage: ItemInst[]
  monsters: Monster[]
  popups: Popup[]
  particles: Particle[]
  uid: number
  spawnT: number
  tapCd: number
  toast: string | null
  toastT: number
  offline: OfflineSummary | null
  tab: TabId
  islandSub: IslandSub
  gearSub: GearSub
  monsterTier: 1 | 2 | 3
  combatLog: string[]
  boostWorkT: number
  boostAtkT: number
  saveVersion: number
  autoStoreOverflow: boolean
  stats: GameStats
  claimedQuests: string[]
  forestKills: number
  balloon: Balloon | null
  balloonT: number
  scene: SceneId
}

export interface ShopItem {
  id: string
  name: string
  desc: string
  coins: number
  kind: 'gear' | 'mat' | 'boost'
  defId?: string
  qty?: number
  boost?: 'work' | 'atk' | 'heal'
}
