import { SAVE_KEY, SAVE_VERSION, emptyStats } from './data'
import { applyOffline, createNewGame, jobTarget } from './engine'
import type { GameState, SceneId, TabId } from './types'

export function serialize(state: GameState): string {
  const copy: GameState = {
    ...state,
    popups: [],
    particles: [],
    monsters: [],
    toast: null,
    toastT: 0,
    offline: null,
    lastSave: Date.now(),
    saveVersion: SAVE_VERSION,
  }
  return JSON.stringify(copy)
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, serialize(state))
    state.lastSave = Date.now()
  } catch {
    // ignore quota / private mode
  }
}

export function exportSaveCode(state: GameState): string {
  return btoa(unescape(encodeURIComponent(serialize(state))))
}

function sceneFromTab(tab: TabId | undefined, scene: SceneId | undefined): SceneId {
  if (scene === 'island' || scene === 'mine' || scene === 'forest') return scene
  if (tab === 'mine' || tab === 'forest' || tab === 'island') return tab
  return 'island'
}

export function migrateState(parsed: Partial<GameState>): GameState {
  const fresh = createNewGame()
  const tab = parsed.tab
  const state: GameState = {
    ...fresh,
    ...parsed,
    buildings: { ...fresh.buildings, ...parsed.buildings },
    tech: { ...fresh.tech, ...parsed.tech },
    villagers: parsed.villagers?.length ? parsed.villagers : fresh.villagers,
    storage: parsed.storage ?? [],
    popups: [],
    particles: [],
    monsters: [],
    toast: null,
    toastT: 0,
    offline: null,
    tab: tab === 'island' || tab === 'mine' || tab === 'forest' || tab === 'gear' || tab === 'shop' || tab === 'quests'
      ? tab
      : 'island',
    islandSub: parsed.islandSub ?? 'build',
    gearSub: parsed.gearSub ?? 'pack',
    monsterTier: parsed.monsterTier === 2 || parsed.monsterTier === 3 ? parsed.monsterTier : 1,
    combatLog: parsed.combatLog ?? fresh.combatLog,
    boostWorkT: parsed.boostWorkT ?? 0,
    boostAtkT: parsed.boostAtkT ?? 0,
    saveVersion: SAVE_VERSION,
    autoStoreOverflow: parsed.autoStoreOverflow ?? true,
    stats: { ...emptyStats(), ...parsed.stats },
    claimedQuests: parsed.claimedQuests ?? [],
    forestKills: parsed.forestKills ?? 0,
    balloon: parsed.balloon ?? null,
    balloonT: parsed.balloonT ?? 3.2,
    scene: sceneFromTab(tab, parsed.scene),
  }
  if (!state.villagers.some((v) => v.id === state.selectedId)) {
    state.selectedId = state.villagers[0].id
  }
  const oldLayout = (parsed.saveVersion ?? 1) < SAVE_VERSION
  for (const v of state.villagers) {
    if (oldLayout || v.x > 230 || v.y > 400 || v.x < 4 || v.y < 40) {
      const target = jobTarget(state, v)
      v.x = target.x
      v.y = target.y
      v.tx = target.x
      v.ty = target.y
    }
  }
  if (state.balloon && (state.balloon.y < 40 || state.balloon.y > 160)) {
    state.balloon = null
    state.balloonT = 3.2
  }
  return state
}

export function importSaveCode(code: string): GameState {
  const trimmed = code.trim()
  if (!trimmed) throw new Error('empty')
  let json = trimmed
  if (!trimmed.startsWith('{')) {
    json = decodeURIComponent(escape(atob(trimmed)))
  }
  const parsed = JSON.parse(json) as Partial<GameState>
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.villagers)) {
    throw new Error('invalid')
  }
  const state = migrateState(parsed)
  state.lastSave = Date.now()
  return state
}

export function loadGame(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return createNewGame()
    const parsed = JSON.parse(raw) as Partial<GameState>
    const state = migrateState(parsed)
    applyOffline(state)
    return state
  } catch {
    return createNewGame()
  }
}
