import { SAVE_KEY } from './data'
import { applyOffline, createNewGame } from './engine'
import type { GameState } from './types'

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

export function loadGame(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return createNewGame()
    const parsed = JSON.parse(raw) as GameState
    const fresh = createNewGame()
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
      tab: parsed.tab === 'island' || parsed.tab === 'mine' || parsed.tab === 'forest' || parsed.tab === 'gear' || parsed.tab === 'shop'
        ? parsed.tab
        : 'island',
      islandSub: parsed.islandSub ?? 'build',
      gearSub: parsed.gearSub ?? 'pack',
      monsterTier: parsed.monsterTier ?? 1,
      combatLog: parsed.combatLog ?? fresh.combatLog,
      boostWorkT: parsed.boostWorkT ?? 0,
      boostAtkT: parsed.boostAtkT ?? 0,
    }
    if (!state.villagers.some((v) => v.id === state.selectedId)) {
      state.selectedId = state.villagers[0].id
    }
    for (const v of state.villagers) {
      if (v.x > 310 || v.y > 230 || v.x < 8 || v.y < 40) {
        v.x = 130
        v.y = 146
        v.tx = 130
        v.ty = 146
      }
    }
    applyOffline(state)
    return state
  } catch {
    return createNewGame()
  }
}
