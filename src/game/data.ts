import type {
  BuildingId,
  GameStats,
  ItemDef,
  Job,
  MonsterKind,
  Rarity,
  Recipe,
  ShopItem,
  TechId,
} from './types'

export const SAVE_KEY = 'floating-island-story-v1'
export const MAX_VILLAGERS = 3
export const CANVAS_W = 240
export const CANVAS_H = 420
export const AUDIO_KEY = 'floating-island-audio-v1'
export const SAVE_VERSION = 4

export const LAYOUT = {
  farmY: 256,
  restY: 244,
  mineY: 318,
  forestY: 308,
  monsterY: 300,
}

export const JOBS: { id: Job; name: string; hint: string }[] = [
  { id: 'chop', name: '砍樹', hint: '採集木頭' },
  { id: 'mine', name: '挖礦', hint: '採集石頭' },
  { id: 'farm', name: '種田', hint: '收成農作物' },
  { id: 'fight', name: '打怪', hint: '經驗、素材、星光幣' },
]

export const RARITY_NAME: Record<Rarity, string> = {
  common: '普通',
  fine: '精良',
  rare: '稀有',
  epic: '史詩',
}

export const ITEMS: Record<string, ItemDef> = {
  slime_gel: {
    id: 'slime_gel',
    name: '史萊姆凝膠',
    kind: 'material',
    rarity: 'common',
    icon: 'gel',
    sell: 6,
    desc: '軟Q的綠色凝膠，可鍛造或出售。',
  },
  goblin_fang: {
    id: 'goblin_fang',
    name: '哥布林獠牙',
    kind: 'material',
    rarity: 'fine',
    icon: 'fang',
    sell: 10,
    desc: '雲朵哥布林掉落的小獠牙。',
  },
  stardust_crystal: {
    id: 'stardust_crystal',
    name: '星塵結晶',
    kind: 'material',
    rarity: 'rare',
    icon: 'crystal',
    sell: 16,
    desc: '星塵精靈留下的閃亮結晶。',
  },
  wood_sword: {
    id: 'wood_sword',
    name: '木劍',
    kind: 'weapon',
    rarity: 'common',
    icon: 'sword',
    sell: 12,
    atk: 3,
    desc: '入門武器，提升攻擊力。',
  },
  stone_blade: {
    id: 'stone_blade',
    name: '石刃',
    kind: 'weapon',
    rarity: 'fine',
    icon: 'sword',
    sell: 22,
    atk: 6,
    desc: '更鋒利的石製短刃。',
  },
  gel_saber: {
    id: 'gel_saber',
    name: '凝膠短劍',
    kind: 'weapon',
    rarity: 'rare',
    icon: 'sword',
    sell: 40,
    atk: 10,
    desc: '以史萊姆凝膠淬火的短劍。',
  },
  fang_saber: {
    id: 'fang_saber',
    name: '獠牙長劍',
    kind: 'weapon',
    rarity: 'epic',
    icon: 'sword',
    sell: 70,
    atk: 15,
    desc: '鑲上哥布林獠牙的長劍。',
  },
  star_blade: {
    id: 'star_blade',
    name: '星塵法刃',
    kind: 'weapon',
    rarity: 'epic',
    icon: 'sword',
    sell: 88,
    atk: 18,
    desc: '星塵結晶鍛成的閃耀法刃。',
  },
  wood_axe: {
    id: 'wood_axe',
    name: '木斧',
    kind: 'tool',
    rarity: 'common',
    icon: 'axe',
    sell: 10,
    work: 0.12,
    gather: 1,
    desc: '加快砍樹與採集。',
  },
  stone_pick: {
    id: 'stone_pick',
    name: '石鎬',
    kind: 'tool',
    rarity: 'fine',
    icon: 'pick',
    sell: 18,
    work: 0.18,
    gather: 2,
    desc: '挖礦與採集更有效率。',
  },
  farm_hoe: {
    id: 'farm_hoe',
    name: '精良鋤',
    kind: 'tool',
    rarity: 'rare',
    icon: 'hoe',
    sell: 28,
    work: 0.22,
    gather: 2,
    desc: '適合種田的輕巧鋤頭。',
  },
  star_sickle: {
    id: 'star_sickle',
    name: '星塵鐮',
    kind: 'tool',
    rarity: 'epic',
    icon: 'hoe',
    sell: 64,
    work: 0.32,
    gather: 3,
    desc: '星塵結晶打造的萬能農具。',
  },
  cloth_armor: {
    id: 'cloth_armor',
    name: '布衣',
    kind: 'armor',
    rarity: 'common',
    icon: 'armor',
    sell: 10,
    def: 2,
    hp: 6,
    desc: '輕便防具，提升防禦與體力。',
  },
  wood_armor: {
    id: 'wood_armor',
    name: '木甲',
    kind: 'armor',
    rarity: 'fine',
    icon: 'armor',
    sell: 20,
    def: 4,
    hp: 10,
    desc: '木片編成的護甲。',
  },
  gel_mail: {
    id: 'gel_mail',
    name: '凝膠護甲',
    kind: 'armor',
    rarity: 'rare',
    icon: 'armor',
    sell: 38,
    def: 7,
    hp: 16,
    desc: '凝膠夾層能吸收打擊。',
  },
  star_cloak: {
    id: 'star_cloak',
    name: '星塵斗篷',
    kind: 'armor',
    rarity: 'epic',
    icon: 'armor',
    sell: 76,
    def: 11,
    hp: 24,
    desc: '星光加持的柔軟斗篷。',
  },
}

export const RECIPES: Recipe[] = [
  { id: 'r_wood_sword', resultId: 'wood_sword', wood: 12, stone: 6, mats: [], smithLv: 0 },
  { id: 'r_wood_axe', resultId: 'wood_axe', wood: 10, stone: 4, mats: [], smithLv: 0 },
  { id: 'r_cloth', resultId: 'cloth_armor', wood: 8, stone: 6, mats: [], smithLv: 0 },
  { id: 'r_stone_blade', resultId: 'stone_blade', wood: 10, stone: 16, mats: [], smithLv: 1 },
  { id: 'r_stone_pick', resultId: 'stone_pick', wood: 8, stone: 14, mats: [], smithLv: 1 },
  { id: 'r_wood_armor', resultId: 'wood_armor', wood: 16, stone: 10, mats: [], smithLv: 1 },
  {
    id: 'r_gel_saber',
    resultId: 'gel_saber',
    wood: 14,
    stone: 12,
    mats: [{ defId: 'slime_gel', qty: 3 }],
    smithLv: 1,
  },
  {
    id: 'r_gel_mail',
    resultId: 'gel_mail',
    wood: 12,
    stone: 14,
    mats: [{ defId: 'slime_gel', qty: 4 }],
    smithLv: 1,
  },
  {
    id: 'r_hoe',
    resultId: 'farm_hoe',
    wood: 14,
    stone: 10,
    mats: [{ defId: 'slime_gel', qty: 2 }],
    smithLv: 1,
  },
  {
    id: 'r_fang',
    resultId: 'fang_saber',
    wood: 18,
    stone: 18,
    mats: [{ defId: 'goblin_fang', qty: 3 }],
    smithLv: 2,
  },
  {
    id: 'r_star_blade',
    resultId: 'star_blade',
    wood: 16,
    stone: 20,
    mats: [{ defId: 'stardust_crystal', qty: 3 }],
    smithLv: 2,
  },
  {
    id: 'r_star_sickle',
    resultId: 'star_sickle',
    wood: 18,
    stone: 16,
    mats: [
      { defId: 'stardust_crystal', qty: 2 },
      { defId: 'goblin_fang', qty: 1 },
    ],
    smithLv: 2,
  },
  {
    id: 'r_star_cloak',
    resultId: 'star_cloak',
    wood: 14,
    stone: 18,
    mats: [
      { defId: 'stardust_crystal', qty: 2 },
      { defId: 'slime_gel', qty: 2 },
    ],
    smithLv: 2,
  },
]

export const BUILDINGS: {
  id: BuildingId
  name: string
  desc: string
  max: number
}[] = [
  { id: 'campfire', name: '營火', desc: '打怪村民可在此休息回血', max: 5 },
  { id: 'cottage', name: '小木屋', desc: '提升村民上限（1→2→3）', max: 3 },
  { id: 'lumber', name: '伐木場', desc: '木頭產量加成', max: 5 },
  { id: 'quarry', name: '採石場', desc: '石頭產量加成', max: 5 },
  { id: 'windmill', name: '風車磨坊', desc: '農作物產量加成', max: 5 },
  { id: 'smith', name: '鐵匠鋪', desc: '解鎖更高階鍛造', max: 3 },
  { id: 'tower', name: '星光塔', desc: '被動星光幣與戰鬥加成', max: 5 },
]

export const TECHS: { id: TechId; name: string; desc: string; max: number }[] = [
  { id: 'woodlore', name: '伐木精通', desc: '砍樹產量與效率提升', max: 8 },
  { id: 'mining', name: '採礦效率', desc: '挖礦產量與效率提升', max: 8 },
  { id: 'harvest', name: '豐收耕作', desc: '種田產量與效率提升', max: 8 },
  { id: 'combatxp', name: '戰鬥經驗加成', desc: '打怪獲得更多經驗值', max: 8 },
  { id: 'refine', name: '精煉鍛造', desc: '鍛造消耗降低', max: 5 },
  { id: 'backpack', name: '背包擴充', desc: '每位村民背包格數增加', max: 5 },
]

export const MONSTERS: Record<
  MonsterKind,
  { name: string; hp: number; atk: number; def: number; coins: number; exp: number; mat: string }
> = {
  slime: { name: '史萊姆', hp: 16, atk: 2, def: 0, coins: 4, exp: 10, mat: 'slime_gel' },
  goblin: { name: '雲朵哥布林', hp: 24, atk: 3, def: 1, coins: 7, exp: 16, mat: 'goblin_fang' },
  sprite: { name: '星塵精靈', hp: 30, atk: 4, def: 1, coins: 10, exp: 22, mat: 'stardust_crystal' },
}

export const VILLAGER_DEFS = [
  { name: '阿木', look: 0 as const },
  { name: '小藍', look: 1 as const },
  { name: '小禾', look: 2 as const },
]

export function cottageCap(level: number): number {
  if (level >= 3) return 3
  if (level >= 2) return 2
  return 1
}

export function expToNext(level: number): number {
  return 18 + level * 14
}

export function backpackSize(techLv: number): number {
  return 8 + techLv * 2
}

export function buildingCost(id: BuildingId, level: number): { wood: number; stone: number; coins: number } {
  const n = level + 1
  const table: Record<BuildingId, { wood: number; stone: number; coins: number }> = {
    campfire: { wood: 10, stone: 6, coins: 0 },
    cottage: { wood: 18, stone: 10, coins: 20 },
    lumber: { wood: 16, stone: 8, coins: 0 },
    quarry: { wood: 10, stone: 16, coins: 0 },
    windmill: { wood: 14, stone: 12, coins: 8 },
    smith: { wood: 20, stone: 18, coins: 16 },
    tower: { wood: 12, stone: 20, coins: 24 },
  }
  const b = table[id]
  return {
    wood: Math.round(b.wood * n * 1.15),
    stone: Math.round(b.stone * n * 1.15),
    coins: Math.round(b.coins * n),
  }
}

export function techCost(level: number): number {
  return 12 + level * 10
}

export function recruitCost(count: number): number {
  return count === 1 ? 40 : 90
}

export function expandCost(tier: number): { wood: number; stone: number; coins: number } {
  return {
    wood: 40 + tier * 30,
    stone: 30 + tier * 24,
    coins: 60 + tier * 50,
  }
}

export function resourceCap(tier: number): number {
  return 240 + tier * 120
}

export const BOSSES: Record<
  1 | 2 | 3,
  { name: string; kind: MonsterKind; hp: number; atk: number; def: number; coins: number; exp: number }
> = {
  1: { name: '巨型史萊姆王', kind: 'slime', hp: 90, atk: 4, def: 1, coins: 28, exp: 40 },
  2: { name: '哥布林酋長', kind: 'goblin', hp: 120, atk: 6, def: 2, coins: 40, exp: 56 },
  3: { name: '星界巨靈', kind: 'sprite', hp: 150, atk: 7, def: 2, coins: 56, exp: 72 },
}

export interface QuestDef {
  id: string
  name: string
  desc: string
  stat: keyof GameStats
  goal: number
  coins: number
  mats?: { defId: string; qty: number }[]
}

export const QUESTS: QuestDef[] = [
  { id: 'q_wood', name: '初伐木材', desc: '累計採集木頭', stat: 'wood', goal: 30, coins: 20 },
  { id: 'q_stone', name: '石料入庫', desc: '累計採集石頭', stat: 'stone', goal: 30, coins: 20 },
  { id: 'q_crops', name: '第一籃收成', desc: '累計收成農作物', stat: 'crops', goal: 30, coins: 20 },
  { id: 'q_hunt', name: '森林巡邏', desc: '打倒森林怪物', stat: 'monsters', goal: 5, coins: 30, mats: [{ defId: 'slime_gel', qty: 2 }] },
  { id: 'q_boss', name: '頭目獵人', desc: '打倒森林小頭目', stat: 'bosses', goal: 1, coins: 60, mats: [{ defId: 'stardust_crystal', qty: 1 }] },
  { id: 'q_craft', name: '工匠學徒', desc: '鍛造裝備', stat: 'crafted', goal: 1, coins: 25 },
  { id: 'q_build', name: '島嶼建設', desc: '升級建築', stat: 'upgrades', goal: 3, coins: 30 },
  { id: 'q_balloon', name: '天空禮物', desc: '戳破漂流氣球', stat: 'balloons', goal: 1, coins: 20 },
  { id: 'q_recruit', name: '新夥伴', desc: '招募村民', stat: 'recruits', goal: 1, coins: 40 },
  { id: 'q_hunt2', name: '森林守護', desc: '打倒更多怪物', stat: 'monsters', goal: 20, coins: 50, mats: [{ defId: 'goblin_fang', qty: 2 }] },
]

export function emptyStats(): GameStats {
  return { wood: 0, stone: 0, crops: 0, monsters: 0, bosses: 0, crafted: 0, upgrades: 0, balloons: 0, recruits: 0 }
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'shop_sword', name: '木劍', desc: '普通武器，攻擊 +3', coins: 28, kind: 'gear', defId: 'wood_sword', qty: 1 },
  { id: 'shop_axe', name: '木斧', desc: '普通工具，加快採集', coins: 24, kind: 'gear', defId: 'wood_axe', qty: 1 },
  { id: 'shop_cloth', name: '布衣', desc: '普通防具，防禦與體力', coins: 26, kind: 'gear', defId: 'cloth_armor', qty: 1 },
  { id: 'shop_blade', name: '石刃', desc: '精良武器，攻擊 +6', coins: 52, kind: 'gear', defId: 'stone_blade', qty: 1 },
  { id: 'shop_gel', name: '史萊姆凝膠', desc: '鍛造素材 ×2', coins: 16, kind: 'mat', defId: 'slime_gel', qty: 2 },
  { id: 'shop_fang', name: '哥布林獠牙', desc: '鍛造素材 ×2', coins: 24, kind: 'mat', defId: 'goblin_fang', qty: 2 },
  { id: 'shop_crystal', name: '星塵結晶', desc: '鍛造素材 ×1', coins: 22, kind: 'mat', defId: 'stardust_crystal', qty: 1 },
  { id: 'shop_work', name: '勞動果乾', desc: '60 秒工作效率提升', coins: 20, kind: 'boost', boost: 'work' },
  { id: 'shop_atk', name: '星光糖', desc: '60 秒攻擊力提升', coins: 22, kind: 'boost', boost: 'atk' },
  { id: 'shop_heal', name: '營火藥膏', desc: '立刻治療所有村民', coins: 18, kind: 'boost', boost: 'heal' },
]
