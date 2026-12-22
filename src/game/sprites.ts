export type Palette = Record<string, string>

export function blit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rows: readonly string[],
  pal: Palette,
  flip = false,
  scale = 1,
): void {
  const h = rows.length
  const w = rows[0]?.length ?? 0
  for (let j = 0; j < h; j++) {
    const row = rows[j]
    for (let i = 0; i < w; i++) {
      const ch = flip ? row[w - 1 - i] : row[i]
      if (!ch || ch === '.' || ch === ' ') continue
      const color = pal[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect((x + i * scale) | 0, (y + j * scale) | 0, scale, scale)
    }
  }
}

export const PAL = {
  o: '#2a1a12',
  f: '#f3c7a0',
  d: '#d9a57c',
  e: '#1a120c',
  b: '#e89a8a',
  w: '#fff8ee',
}

export const VILLAGER_PALS: Palette[] = [
  { ...PAL, h: '#6b3e22', H: '#8a5430', c: '#3f8f46', C: '#2f6e34', p: '#4a6a9a', k: '#5a3a22', s: '#c9a06a' },
  { ...PAL, h: '#e6c15a', H: '#f0d78a', c: '#4f86d6', C: '#3564a8', p: '#dfe8f6', k: '#6a4a8a', s: '#c9a06a' },
  { ...PAL, h: '#c9a06a', H: '#e0c08a', c: '#d9a441', C: '#b07a28', p: '#6b8f3a', k: '#7a4a22', s: '#e8d090' },
]

export const VILLAGER_IDLE = [
  '.....hhhhhh.....',
  '....hhHHHHhh....',
  '...hhffffffhh...',
  '...hffeffeffh...',
  '...hffbbbbffh...',
  '....ffffffff....',
  '.....ffffff.....',
  '....cccccccc....',
  '...cCccccccCc...',
  '...fcCccccCcf...',
  '....cccccccc....',
  '.....pp..pp.....',
  '.....pp..pp.....',
  '....kkk..kkk....',
]

export const VILLAGER_WALK = [
  '.....hhhhhh.....',
  '....hhHHHHhh....',
  '...hhffffffhh...',
  '...hffeffeffh...',
  '...hffbbbbffh...',
  '....ffffffff....',
  '.....ffffff.....',
  '....cccccccc....',
  '...cCccccccCc...',
  '...fcCccccCcf...',
  '....cccccccc....',
  '....pp....pp....',
  '...pp......pp...',
  '..kkk......kkk..',
]

export const VILLAGER_WORK = [
  '.....hhhhhh.....',
  '....hhHHHHhh....',
  '...hhffffffhh...',
  '...hffeffeffh...',
  '...hffbbbbffh...',
  '....ffffffff.aa.',
  '.....ffffff.aAa.',
  '....ccccccccaa..',
  '...cCccccccCc...',
  '...fcCccccCc....',
  '....cccccccc....',
  '.....pp..pp.....',
  '.....pp..pp.....',
  '....kkk..kkk....',
]

export const HAT_STRAW = [
  '.....ssssss.....',
  '...ssssssssss...',
  '..ssssssssssss..',
  '.ssssssssssssss.',
]

export const SLIME = [
  '....gggggg....',
  '..ggGGGGGGgg..',
  '.gGGggggggGGg.',
  '.gGeggGGeggGg.',
  'gGGggggggggGGg',
  '.gGGGGGGGGGGg.',
  '..gggggggggg..',
  '...gg....gg...',
]

export const GOBLIN = [
  '...wwwwwwww...',
  '..wwWWWWWWww..',
  '.wwWewwwweWww.',
  '.wwwwwwwwwwww.',
  '..wwwwwwwwww..',
  '...gggggggg...',
  '..gGGggggGGg..',
  '..gg.gggg.gg..',
  '..kk......kk..',
]

export const SPRITE = [
  '....y....y....',
  '...yyyyyyyy...',
  '..yyppppppyy..',
  '.yypeppppepyy.',
  '.yyppppppppyy.',
  '..yyppppppyy..',
  '...yy.yy.yy...',
  '....p....p....',
]

export const TREE = [
  '......gg......',
  '....ggGGgg....',
  '...gGGGGGGg...',
  '..gGGGGGGGGg..',
  '.gGGGGGGGGGGg.',
  '..gGGGGGGGGg..',
  '...ggGGGGgg...',
  '.....gGGg.....',
  '......tt......',
  '......tt......',
  '.....tttt.....',
]

export const ROCK = [
  '...rrrrrr...',
  '..rRRrrRRr..',
  '.rRrrrrrrRr.',
  '.rrrrRRrrrr.',
  '..rrrrrrrr..',
]

export const CROP = [
  '.y..y.',
  'gyggyg',
  '.gGGg.',
  '..gg..',
  '..tt..',
]

export const FLOWER_P = ['.pp.', 'pPPp', '.pp.', '.gg.']
export const FLOWER_W = ['.ww.', 'wWWw', '.ww.', '.gg.']

export const HEART = ['.rr.rr.', 'rRRrRRr', 'rRRRRRr', '.rRRRr.', '..rRr..', '...r...']
export const COIN = ['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..']

export const ICON_WOOD = ['..bbbbbb..', '.bBBBBBBb.', 'bBBbbbbBBb', 'bBbbbbbbBb', '.bBBBBBBb.', '..bbbbbb..']
export const ICON_STONE = ['...ssss...', '.sSSssSSs.', 'sSssSSssSs', 'ssSssssSss', '.ssSSSSss.', '..ssssss..']
export const ICON_CROP = ['.y..y..y.', 'gyggyggyg', '.gGGgGGg.', '..ggggg..', '...ttt...']
export const ICON_GEL = ['...gggg...', '..gGGGGg..', '.gGGGGGGg.', '.gGGwwGGg.', '..gGGGGg..', '...gggg...']
export const ICON_FANG = ['..oooo....', '.owWWwo...', '.owWWwo...', '..owWwo...', '...owwo...', '....oo....']
export const ICON_CRYSTAL = ['....pp....', '...pPPp...', '..pPPPPp..', '.pPPwwPPp.', '..pPPPPp..', '...pPPp...', '....pp....']
export const ICON_SWORD = ['......ww.', '.....wWw.', '....wWw..', '...wWw...', '.bbWw....', 'bbb......', 'bb.......']
export const ICON_AXE = ['.wwwww...', 'wWWWWWw..', '.ww.aa...', '....aa...', '....aa...', '....aa...']
export const ICON_PICK = ['wwwwwww..', '..aa.ww..', '..aa.....', '..aa.....', '..aa.....', '..aa.....']
export const ICON_HOE = ['.wwwwww..', '.....aa..', '....aa...', '...aa....', '..aa.....', '.aa......']
export const ICON_ARMOR = ['.cc..cc.', 'cCCCCCCc', '.cCCCCc.', '.cCCCCc.', '..cCCc..', '...cc...']
export const ICON_MOON = ['...mmmm.', '..mmm...', '.mmm....', '.mmm....', '..mmm...', '...mmmm.']

export const PALS = {
  slime: { g: '#5ecf62', G: '#3aa344', e: '#1a120c' },
  goblin: { w: '#eef4ff', W: '#c9d6ee', g: '#7dbe6a', G: '#5a944c', e: '#1a120c', k: '#6a4a32' },
  sprite: { y: '#f2e08a', p: '#b48cff', e: '#1a120c' },
  tree: { g: '#3f9a45', G: '#2d7334', t: '#7a4a28' },
  rock: { r: '#9aa0a8', R: '#c5cad0' },
  crop: { y: '#e8c84a', g: '#6aaa3a', G: '#4e8628', t: '#7a4a28' },
  flowerP: { p: '#e48ad0', P: '#c45aaa', g: '#4e8628' },
  flowerW: { w: '#fff4d8', W: '#f0dca0', g: '#4e8628' },
  heart: { r: '#e24b5a', R: '#ff8a96' },
  coin: { y: '#e0b03a', Y: '#ffe08a' },
  wood: { b: '#8a5a32', B: '#c49258' },
  stone: { s: '#8d949c', S: '#c5ccd2' },
  cropIcon: { y: '#e8c84a', g: '#6aaa3a', G: '#4e8628', t: '#7a4a28' },
  gel: { g: '#5ecf62', G: '#b6f0a8', w: '#e8ffe0' },
  fang: { o: '#6a5340', w: '#f4efe4', W: '#d8cbb0' },
  crystal: { p: '#b48cff', P: '#efe4ff', w: '#ffffff' },
  sword: { w: '#d8dee6', W: '#ffffff', b: '#8a5a32' },
  axe: { w: '#c5ccd2', W: '#eef2f6', a: '#8a5a32' },
  pick: { w: '#c5ccd2', a: '#8a5a32' },
  hoe: { w: '#c5ccd2', a: '#8a5a32' },
  armor: { c: '#6a8ab0', C: '#9ab4d4' },
  moon: { m: '#f0e2a8' },
  tool: { a: '#d0d6de', A: '#8a9098' },
}

export function iconRows(icon: string): { rows: readonly string[]; pal: Palette } {
  switch (icon) {
    case 'gel':
      return { rows: ICON_GEL, pal: PALS.gel }
    case 'fang':
      return { rows: ICON_FANG, pal: PALS.fang }
    case 'crystal':
      return { rows: ICON_CRYSTAL, pal: PALS.crystal }
    case 'sword':
      return { rows: ICON_SWORD, pal: PALS.sword }
    case 'axe':
      return { rows: ICON_AXE, pal: PALS.axe }
    case 'pick':
      return { rows: ICON_PICK, pal: PALS.pick }
    case 'hoe':
      return { rows: ICON_HOE, pal: PALS.hoe }
    case 'armor':
      return { rows: ICON_ARMOR, pal: PALS.armor }
    case 'wood':
      return { rows: ICON_WOOD, pal: PALS.wood }
    case 'stone':
      return { rows: ICON_STONE, pal: PALS.stone }
    case 'crop':
      return { rows: ICON_CROP, pal: PALS.cropIcon }
    case 'coin':
      return { rows: COIN, pal: PALS.coin }
    case 'heart':
      return { rows: HEART, pal: PALS.heart }
    case 'moon':
      return { rows: ICON_MOON, pal: PALS.moon }
    default:
      return { rows: ICON_CRYSTAL, pal: PALS.crystal }
  }
}
