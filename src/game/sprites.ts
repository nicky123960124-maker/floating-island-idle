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
  f: '#f6d0aa',
  d: '#d9a57c',
  e: '#1a120c',
  b: '#e89a8a',
  w: '#fff8ee',
}

export const VILLAGER_PALS: Palette[] = [
  { ...PAL, h: '#6b3e22', H: '#8a5430', c: '#3f8f46', C: '#2a6a32', p: '#3f5f96', k: '#5a3a22', s: '#c9a06a' },
  { ...PAL, h: '#e6c15a', H: '#f4dc96', c: '#4f86d6', C: '#2f5ea8', p: '#e8eef8', k: '#6a4a8a', s: '#c9a06a' },
  { ...PAL, h: '#c9a06a', H: '#e8cc96', c: '#d9a441', C: '#a87428', p: '#5f8a38', k: '#7a4a22', s: '#f0dca0' },
]

export const VILLAGER_IDLE = [
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohhHHHHhho....',
  '...ohhffffffhho...',
  '...ohffeffeffho...',
  '...ohffbbbbffho...',
  '....offffffffo....',
  '.....offffffo.....',
  '....occcccccco....',
  '...ocCccccccCco...',
  '...ofcCccccCcfo...',
  '....occcccccco....',
  '.....oppooppo.....',
  '.....oppooppo.....',
  '.....okko.okko....',
  '......oo...oo.....',
]

export const VILLAGER_WALK = [
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohhHHHHhho....',
  '...ohhffffffhho...',
  '...ohffeffeffho...',
  '...ohffbbbbffho...',
  '....offffffffo....',
  '.....offffffo.....',
  '....occcccccco....',
  '...ocCccccccCco...',
  '...ofcCccccCcfo...',
  '....occcccccco....',
  '....oppo..oppo....',
  '...oppo....oppo...',
  '...okko....okko...',
  '....oo......oo....',
]

export const VILLAGER_WORK = [
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohhHHHHhho....',
  '...ohhffffffhho...',
  '...ohffeffeffho...',
  '...ohffbbbbffho.a.',
  '....offffffffo.aAo',
  '.....offffffo.aAo.',
  '....occccccccoaao.',
  '...ocCccccccCco...',
  '...ofcCccccCcfo...',
  '....occcccccco....',
  '.....oppooppo.....',
  '.....oppooppo.....',
  '.....okko.okko....',
  '......oo...oo.....',
]

export const HAT_STRAW = [
  '......ssssss......',
  '....ssssssssss....',
  '..ssssssssssssss..',
  '.oooooooooooooooo.',
]

export const SLIME = [
  '.....oooooo.....',
  '...ooggggggoo...',
  '..ogGGGGGGGGgo..',
  '.ogGGggggggGGgo.',
  'ogGeggGGggGeggGo',
  'ogGGggggggggGGgo',
  '.ogGGGGGGGGGGgo.',
  '..ooggggggggoo..',
  '....ogg..ggo....',
  '.....oo..oo.....',
]

export const GOBLIN = [
  '....oooooooo....',
  '...owwwwwwwwo...',
  '..owwWWWWWWwwo..',
  '.owwWewwwweWwwo.',
  '.owwwwwwwwwwwwo.',
  '..owwwwwwwwwwo..',
  '...oggggggggo...',
  '..ogGGggggGGgo..',
  '..ogg.gggg.ggo.k',
  '..okko....okkokk',
  '...oo......oo.k.',
]

export const SPRITE = [
  '.....y....y.....',
  '....yyyyyyyy....',
  '...yyppppppyy...',
  '..yyppppppppyy..',
  '.yypeppppppepyy.',
  '.yyppppwwppppyy.',
  '..yyppppppppyy..',
  '...yyppppppyy...',
  '....yy.yy.yy....',
  '.....p....p.....',
]

export const TREE = [
  '........gg........',
  '......ggGGgg......',
  '.....gGGGGGGg.....',
  '....gGGggGGGGg....',
  '...gGGGGGGGGGGg...',
  '..gGGgGGGGGGgGGg..',
  '.gGGGGGGGGGGGGGGg.',
  '..ggGGGGGGGGGGgg..',
  '....gGGGGGGGGg....',
  '...gGGgGGGGgGGg...',
  '..gGGGGGGGGGGGGg..',
  '...ggGGGGGGGGgg...',
  '.....ggGGGGgg.....',
  '.......gGGg.......',
  '........tt........',
  '........tt........',
  '.......tttt.......',
  '......tttttt......',
]

export const ROCK = [
  '....oooooo....',
  '..oorrrrrroo..',
  '.orRRrrrrRRro.',
  'orRrrrrRRrrrRo',
  '.orrrrRRrrrrro',
  '..oorrrrrroo..',
  '....oooooo....',
]

export const CROP = [
  '.y..y..y.',
  'gyggyggyg',
  '.gGGgGGg.',
  '..ggggg..',
  '..tt.tt..',
]

export const FLOWER_P = ['.pp.', 'pPPp', '.pp.', '.gg.', '.gg.']
export const FLOWER_W = ['.ww.', 'wWWw', '.ww.', '.gg.', '.gg.']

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
export const ICON_ISLAND = ['...gggg...', '..gGGGGg..', '.gGGGGGGg.', '..dddddd..', '...dddd...', '....dd....']
export const ICON_MINE = ['..ssssss..', '.sSssssSs.', 'sSssSSssSs', '.ssssssss.', '..oooooo..', '...o..o...']
export const ICON_FOREST = ['...gggg...', '..gGGGGg..', '.gGGGGGGg.', '...gGGg...', '....tt....', '...tttt...']
export const ICON_GEAR = [
  '....ss....',
  '.s.sSSs.s.',
  '.ssSSSSss.',
  'sSSs..sSSs',
  '.sS....Ss.',
  'sSSs..sSSs',
  '.ssSSSSss.',
  '.s.sSSs.s.',
  '....ss....',
]
export const ICON_SHOP = ['..yyyyyy..', '.yYYYYYYy.', 'yYyyyyyyYy', '.yyyyyyyy.', '..y....y..', '..yyyyyy..']

export const PALS = {
  slime: { o: '#1f4a24', g: '#5ecf62', G: '#3aa344', e: '#1a120c' },
  goblin: { o: '#3a3428', w: '#eef4ff', W: '#c9d6ee', g: '#7dbe6a', G: '#5a944c', e: '#1a120c', k: '#6a4a32' },
  sprite: { y: '#f2e08a', p: '#b48cff', w: '#fff6d0', e: '#1a120c' },
  tree: { g: '#3f9a45', G: '#2d7334', t: '#7a4a28' },
  rock: { o: '#3a322c', r: '#9aa0a8', R: '#c5cad0' },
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
  island: { g: '#5aaa42', G: '#3f8a34', d: '#8a5a38' },
  mine: { s: '#8d949c', S: '#c5ccd2', o: '#6a4a28' },
  forest: { g: '#3f9a45', G: '#2d7334', t: '#7a4a28' },
  gear: { s: '#c9a06a', S: '#f0d8a0' },
  shop: { y: '#e0b03a', Y: '#ffe08a' },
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
    case 'island':
      return { rows: ICON_ISLAND, pal: PALS.island }
    case 'mine':
      return { rows: ICON_MINE, pal: PALS.mine }
    case 'forest':
      return { rows: ICON_FOREST, pal: PALS.forest }
    case 'gearset':
      return { rows: ICON_GEAR, pal: PALS.gear }
    case 'shop':
      return { rows: ICON_SHOP, pal: PALS.shop }
    default:
      return { rows: ICON_CRYSTAL, pal: PALS.crystal }
  }
}
