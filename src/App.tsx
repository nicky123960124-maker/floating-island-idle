import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  BUILDINGS,
  CANVAS_H,
  CANVAS_W,
  ITEMS,
  JOBS,
  MAX_VILLAGERS,
  MONSTERS,
  QUESTS,
  RARITY_NAME,
  RECIPES,
  SHOP_ITEMS,
  TECHS,
  backpackSize,
  buildingCost,
  cottageCap,
  expandCost,
  expToNext,
  recruitCost,
  resourceCap,
  techCost,
} from './game/data'
import {
  bossProgress,
  buyShop,
  claimQuest,
  craft,
  createNewGame,
  depositItem,
  equipItem,
  expandIsland,
  formatAway,
  itemOf,
  productionRates,
  questReady,
  recipeCost,
  recruit,
  selectVillager,
  selectedVillager,
  sellItem,
  setAutoStore,
  setJob,
  setMonsterTier,
  storeAllMaterials,
  tapIsland,
  tick,
  unequipSlot,
  upgradeBuilding,
  upgradeTech,
  villagerStats,
  withdrawItem,
} from './game/engine'
import {
  getAudioSettings,
  playSfx,
  saveAudioSettings,
  unlockAudio,
  type AudioSettings,
} from './game/audio'
import { renderScene } from './game/render'
import { exportSaveCode, importSaveCode, loadGame, saveGame } from './game/save'
import type { GameState, IslandSub, Job, PopupId, SceneId, Slot } from './game/types'
import { PixelIcon, Portrait } from './ui/PixelBits'
import './index.css'

const SCENES: { id: SceneId; label: string }[] = [
  { id: 'island', label: '島嶼' },
  { id: 'mine', label: '礦區' },
  { id: 'forest', label: '森林' },
]

const DOCK: { id: PopupId; label: string; icon: string }[] = [
  { id: 'build', label: '建築', icon: 'island' },
  { id: 'gear', label: '裝備', icon: 'sword' },
  { id: 'quests', label: '任務', icon: 'crystal' },
  { id: 'shop', label: '商城', icon: 'shop' },
]

function formatRate(n: number): string {
  if (n <= 0) return ''
  return `+${n >= 10 ? n.toFixed(0) : n.toFixed(1)}/s`
}

function snapshot(s: GameState): GameState {
  return {
    ...s,
    buildings: { ...s.buildings },
    tech: { ...s.tech },
    villagers: s.villagers.map((v) => ({ ...v, backpack: v.backpack.map((i) => ({ ...i })) })),
    storage: s.storage.map((i) => ({ ...i })),
    monsters: s.monsters.map((m) => ({ ...m })),
    popups: s.popups.map((p) => ({ ...p })),
    particles: s.particles.map((p) => ({ ...p })),
    combatLog: [...s.combatLog],
    offline: s.offline ? { ...s.offline, mats: s.offline.mats.map((m) => ({ ...m })) } : null,
    stats: { ...s.stats },
    claimedQuests: [...s.claimedQuests],
    balloon: s.balloon ? { ...s.balloon } : null,
  }
}

export default function App() {
  const [boot] = useState(() => loadGame())
  const gameRef = useRef(boot)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<GameState>(() => snapshot(boot))
  const [audio, setAudio] = useState<AudioSettings>(() => getAudioSettings())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [popup, setPopup] = useState<PopupId | null>(() => (
    boot.tab === 'gear' ? 'gear' : boot.tab === 'shop' ? 'shop' : boot.tab === 'quests' ? 'quests' : null
  ))
  const [saveCode, setSaveCode] = useState('')
  const [importCode, setImportCode] = useState('')
  const [resetStep, setResetStep] = useState(0)
  const seenPop = useRef(new Set<string>())
  const sync = () => setState(snapshot(gameRef.current))
  const scene = state.scene

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let ui = 0
    const loop = (now: number) => {
      const game = gameRef.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      tick(game, dt)
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (canvas && ctx) {
        ctx.imageSmoothingEnabled = false
        renderScene(ctx, game, game.scene, now / 1000)
      }
      ui += dt
      if (ui >= 0.1) {
        ui = 0
        const snap = snapshot(game)
        for (const p of snap.popups) {
          if (seenPop.current.has(p.id)) continue
          seenPop.current.add(p.id)
          if (p.kind === 'loot' || p.kind === 'bonus') playSfx(p.text.includes('氣球') || p.text.includes('資源補給') || p.text.includes('30秒') ? 'chime' : 'coin')
          if (p.kind === 'level') playSfx('level')
          if (p.kind === 'dmg') playSfx('hit')
        }
        if (seenPop.current.size > 80) seenPop.current.clear()
        setState(snap)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => saveGame(gameRef.current), 2000)
    const onHide = () => saveGame(gameRef.current)
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onHide)
    const game = gameRef.current
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', onHide)
      saveGame(game)
    }
  }, [])

  const act = (fn: (s: GameState) => void) => {
    void unlockAudio()
    playSfx('tap')
    fn(gameRef.current)
    saveGame(gameRef.current)
    sync()
  }

  const updateAudio = (next: AudioSettings) => {
    void unlockAudio()
    saveAudioSettings(next)
    setAudio(next)
  }

  const onCanvasTap = (ev: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height
    void unlockAudio()
    const before = gameRef.current.stats.balloons
    act((s) => tapIsland(s, x, y, s.scene))
    if (gameRef.current.stats.balloons > before) playSfx('chime')
  }

  const togglePopup = (id: PopupId) => {
    void unlockAudio()
    playSfx('tap')
    setPopup((cur) => (cur === id ? null : id))
  }

  const v = selectedVillager(state)
  const stats = villagerStats(state, v)
  const cap = resourceCap(state.islandTier)
  const popCap = cottageCap(state.buildings.cottage)
  const rates = productionRates(state)
  const boss = bossProgress(state)
  const ready = questReady(state)

  const replaceGame = (next: GameState) => {
    gameRef.current = next
    saveGame(next)
    sync()
  }

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as Window & { __island?: { state: () => GameState; apply: (fn: (s: GameState) => void) => void } }
    w.__island = {
      state: () => gameRef.current,
      apply: (fn) => {
        fn(gameRef.current)
        sync()
      },
    }
    return () => {
      delete w.__island
    }
  }, [])

  return (
    <div
      className={`app ${state.lowKey ? 'night' : ''}`}
      data-lowkey={state.lowKey ? '1' : '0'}
      onPointerDown={() => { void unlockAudio() }}
    >
      <div className="stage">
        <canvas
          ref={canvasRef}
          className="pixel scene"
          width={CANVAS_W}
          height={CANVAS_H}
          data-testid="scene-canvas"
          onPointerDown={onCanvasTap}
        />
        <div className="pop-layer">
          {state.popups
            .filter((p) => p.scene === scene)
            .map((p) => (
              <div
                key={p.id}
                className={`pop ${p.kind}`}
                style={{ left: `${(p.x / CANVAS_W) * 100}%`, top: `${(p.y / CANVAS_H) * 100}%` }}
              >
                {p.icon && <PixelIcon icon={p.icon} size={12} />}
                <span>{p.text}</span>
              </div>
            ))}
        </div>
      </div>

      <header className="hud">
        <HudRes id="wood" icon="wood" value={state.wood} cap={cap} rate={rates.wood} />
        <HudRes id="stone" icon="stone" value={state.stone} cap={cap} rate={rates.stone} />
        <HudRes id="crops" icon="crop" value={state.crops} cap={cap} rate={rates.crops} />
        <HudRes id="coins" icon="coin" value={state.coins} rate={rates.coins} />
        <button className="moon" data-testid="moon-toggle" aria-label="低調模式" onClick={() => act((s) => { s.lowKey = !s.lowKey })}>☾</button>
        <button
          className="moon"
          data-testid="settings-open"
          aria-label="設定"
          onClick={() => {
            void unlockAudio()
            playSfx('tap')
            setSaveCode(exportSaveCode(gameRef.current))
            setResetStep(0)
            setSettingsOpen(true)
          }}
        >
          <PixelIcon icon="gearset" size={18} />
        </button>
      </header>

      <div className="scene-pills">
        {SCENES.map((s) => (
          <button
            key={s.id}
            className={state.scene === s.id ? 'on' : ''}
            data-testid={`tab-${s.id}`}
            onClick={() => act((g) => { g.scene = s.id; g.tab = s.id })}
          >
            {s.label}
          </button>
        ))}
      </div>

      {scene === 'forest' && boss.active && (
        <div className="boss-bar" data-testid="boss-hp">
          <strong>{boss.name}</strong>
          <div className="bar hp"><i style={{ width: `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%` }} /></div>
          <small>{Math.ceil(boss.hp)}/{boss.maxHp}</small>
        </div>
      )}

      <div className="scene-tag">
        {scene === 'island'
          ? state.villagers.some((vil) => vil.resting) ? '浮空小島 · 休息中' : '浮空小島'
          : scene === 'mine'
            ? '礦區'
            : boss.active ? '森林 · 頭目出現！' : `森林 · 距頭目 ${boss.kills}/10`}
      </div>

      <div className="villager-strip">
        {state.villagers.map((vil) => {
          const vs = villagerStats(state, vil)
          return (
            <button
              key={vil.id}
              className="villi"
              data-testid={`mini-${vil.id}`}
              onClick={() => {
                act((s) => selectVillager(s, vil.id))
                setPopup('gear')
              }}
            >
              <Portrait look={vil.look} size={18} />
              <span>{vil.name}</span>
              <i style={{ width: `${Math.max(8, (vil.hp / vs.maxHp) * 100)}%` }} />
            </button>
          )
        })}
      </div>

      <nav className="dock">
        {DOCK.map((d) => (
          <button
            key={d.id}
            className={popup === d.id ? 'on' : ''}
            data-testid={`dock-${d.id}`}
            onClick={() => togglePopup(d.id)}
          >
            <PixelIcon icon={d.icon} size={18} />
            <span>{d.label}</span>
            {d.id === 'quests' && ready && <b className="dot" data-testid="quest-dot" />}
          </button>
        ))}
      </nav>

      {popup && (
        <div className="sheet-back" data-testid="sheet-back" onClick={() => setPopup(null)}>
          <section className="sheet" data-testid={`sheet-${popup}`} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <strong>{popup === 'build' ? '建築' : popup === 'gear' ? '裝備' : popup === 'quests' ? '任務' : '商城'}</strong>
              <button className="chip" data-testid="sheet-close" onClick={() => setPopup(null)}>✕</button>
            </div>
            <div className="sheet-body">
              {popup === 'build' && (
                <>
                  <IslandPanel state={state} act={act} />
                  {state.scene === 'mine' && <MinePanel state={state} act={act} />}
                  {state.scene === 'forest' && <ForestPanel state={state} act={act} />}
                </>
              )}
              {popup === 'gear' && <GearPanel state={state} v={v} stats={stats} act={act} />}
              {popup === 'quests' && <QuestPanel state={state} act={act} />}
              {popup === 'shop' && <ShopPanel state={state} act={act} popCap={popCap} />}
              <p className="cap-hint">倉庫上限 {cap} · 村民 {state.villagers.length}/{Math.min(MAX_VILLAGERS, popCap)}</p>
            </div>
          </section>
        </div>
      )}

      {state.toast && <div className="toast" data-testid="toast">{state.toast}</div>}

      {settingsOpen && (
        <div className="modal" data-testid="settings-modal">
          <div className="card settings-card">
            <h2>設定</h2>
            <label className="set-row">
              <span>背景音樂音量 {Math.round(audio.bgm * 100)}%</span>
              <input data-testid="bgm-slider" type="range" min={0} max={100} value={Math.round(audio.bgm * 100)} onChange={(e) => updateAudio({ ...audio, bgm: Number(e.target.value) / 100 })} />
            </label>
            <button className="chip" data-testid="bgm-mute" onClick={() => updateAudio({ ...audio, bgmMute: !audio.bgmMute })}>
              {audio.bgmMute ? '取消靜音音樂' : '靜音音樂'}
            </button>
            <label className="set-row">
              <span>遊戲音效音量 {Math.round(audio.sfx * 100)}%</span>
              <input data-testid="sfx-slider" type="range" min={0} max={100} value={Math.round(audio.sfx * 100)} onChange={(e) => updateAudio({ ...audio, sfx: Number(e.target.value) / 100 })} />
            </label>
            <button className="chip" data-testid="sfx-mute" onClick={() => updateAudio({ ...audio, sfxMute: !audio.sfxMute })}>
              {audio.sfxMute ? '取消靜音音效' : '靜音音效'}
            </button>
            <button className="chip" data-testid="settings-lowkey" onClick={() => act((s) => { s.lowKey = !s.lowKey })}>
              低調模式：{state.lowKey ? '開' : '關'}
            </button>
            <button className="chip" data-testid="settings-autostore" onClick={() => act((s) => setAutoStore(s, !s.autoStoreOverflow))}>
              背包滿自動存倉：{state.autoStoreOverflow ? '開' : '關'}
            </button>
            <label className="set-row">
              <span>匯出存檔碼</span>
              <textarea data-testid="export-code" readOnly value={saveCode} rows={3} />
            </label>
            <button
              className="chip"
              data-testid="copy-save"
              onClick={() => {
                const code = exportSaveCode(gameRef.current)
                setSaveCode(code)
                void navigator.clipboard?.writeText(code)
                gameRef.current.toast = '存檔碼已複製'
                gameRef.current.toastT = 2
                sync()
              }}
            >
              複製存檔碼
            </button>
            <label className="set-row">
              <span>匯入存檔碼</span>
              <textarea data-testid="import-code" value={importCode} rows={3} onChange={(e) => setImportCode(e.target.value)} />
            </label>
            <button
              className="chip"
              data-testid="import-save"
              onClick={() => {
                try {
                  replaceGame(importSaveCode(importCode))
                  setSettingsOpen(false)
                } catch {
                  gameRef.current.toast = '存檔碼無效'
                  gameRef.current.toastT = 2
                  sync()
                }
              }}
            >
              匯入存檔
            </button>
            {resetStep === 0 ? (
              <button className="chip" data-testid="reset-save" onClick={() => setResetStep(1)}>重置進度</button>
            ) : (
              <div className="jobrow">
                <button className="btn" data-testid="reset-confirm" onClick={() => { replaceGame(createNewGame()); setResetStep(0); setSettingsOpen(false) }}>確認重置</button>
                <button className="chip" onClick={() => setResetStep(0)}>取消</button>
              </div>
            )}
            <button className="btn" data-testid="settings-close" onClick={() => { setSettingsOpen(false); setResetStep(0) }}>關閉</button>
          </div>
        </div>
      )}

      {state.offline && (
        <div className="modal" data-testid="offline-modal">
          <div className="card">
            <h2>歡迎回來</h2>
            <p>離開了 {formatAway(state.offline.seconds)}</p>
            <ul>
              <li>木頭 +{state.offline.wood}</li>
              <li>石頭 +{state.offline.stone}</li>
              <li>農作物 +{state.offline.crops}</li>
              <li>星光幣 +{state.offline.coins}</li>
              {state.offline.exp > 0 && <li>經驗 +{state.offline.exp}</li>}
              {state.offline.mats.map((m) => (
                <li key={m.name}>{m.name} +{m.qty}</li>
              ))}
            </ul>
            <button className="btn" onClick={() => act((s) => { s.offline = null })}>繼續</button>
          </div>
        </div>
      )}
    </div>
  )
}

function HudRes({
  id,
  icon,
  value,
  cap,
  rate,
}: {
  id: string
  icon: string
  value: number
  cap?: number
  rate: number
}) {
  const ratio = cap ? value / cap : 0
  const hot = cap ? ratio >= 0.9 : false
  return (
    <div className={`res ${hot ? 'hot' : ''} ${cap && value >= cap ? 'full' : ''}`} data-testid={`res-${id}`} title={id}>
      <PixelIcon icon={icon} size={16} />
      <span>{cap ? `${Math.floor(value)}/${cap}` : Math.floor(value)}</span>
      {cap && <i className="fill" style={{ width: `${Math.min(100, ratio * 100)}%` }} />}
      {rate > 0 && <small>{formatRate(rate)}</small>}
    </div>
  )
}

function QuestPanel({ state, act }: { state: GameState; act: (fn: (s: GameState) => void) => void }) {
  return (
    <div className="list" data-testid="quest-list">
      {QUESTS.map((q) => {
        const progress = Math.min(q.goal, state.stats[q.stat])
        const claimed = state.claimedQuests.includes(q.id)
        const done = progress >= q.goal
        return (
          <article key={q.id} className="rowcard">
            <div>
              <strong>{q.name}</strong>
              <p>{q.desc} {progress}/{q.goal}</p>
              <div className="bar"><i style={{ width: `${(progress / q.goal) * 100}%` }} /></div>
              <small>星光幣 {q.coins}{q.mats ? q.mats.map((m) => ` · ${ITEMS[m.defId].name}×${m.qty}`).join('') : ''}</small>
            </div>
            <button
              className="btn"
              data-testid={`claim-${q.id}`}
              disabled={!done || claimed}
              onClick={() => act((s) => {
                if (claimQuest(s, q.id)) playSfx('level')
              })}
            >
              {claimed ? '已領' : '領取'}
            </button>
          </article>
        )
      })}
    </div>
  )
}

function IslandPanel({ state, act }: { state: GameState; act: (fn: (s: GameState) => void) => void }) {
  const subs: { id: IslandSub; label: string }[] = [
    { id: 'build', label: '建築' },
    { id: 'tech', label: '科技' },
    { id: 'expand', label: '擴島' },
  ]
  return (
    <div>
      <div className="subtabs">
        {subs.map((s) => (
          <button
            key={s.id}
            className={state.islandSub === s.id ? 'on' : ''}
            data-testid={`sub-${s.id}`}
            onClick={() => act((g) => { g.islandSub = s.id })}
          >
            {s.label}
          </button>
        ))}
      </div>
      {state.islandSub === 'build' && (
        <div className="list">
          {BUILDINGS.map((b) => {
            const lv = state.buildings[b.id]
            const cost = buildingCost(b.id, lv)
            return (
              <article key={b.id} className="rowcard">
                <div>
                  <strong>{b.name} Lv.{lv}</strong>
                  <p>{b.desc}</p>
                  <small>木頭 {cost.wood} · 石頭 {cost.stone}{cost.coins ? ` · 星光幣 ${cost.coins}` : ''}</small>
                </div>
                <button
                  className="btn"
                  data-testid={`upgrade-${b.id}`}
                  disabled={lv >= b.max}
                  onClick={() => act((s) => { upgradeBuilding(s, b.id) })}
                >
                  升級
                </button>
              </article>
            )
          })}
        </div>
      )}
      {state.islandSub === 'tech' && (
        <div className="list">
          <p className="lead">花費農作物研究島嶼科技。</p>
          {TECHS.map((t) => {
            const lv = state.tech[t.id]
            const cost = techCost(lv)
            return (
              <article key={t.id} className="rowcard">
                <div>
                  <strong>{t.name} Lv.{lv}</strong>
                  <p>{t.desc}</p>
                  <small>農作物 {cost}</small>
                </div>
                <button
                  className="btn"
                  data-testid={`tech-${t.id}`}
                  disabled={lv >= t.max}
                  onClick={() => act((s) => { upgradeTech(s, t.id) })}
                >
                  研究
                </button>
              </article>
            )
          })}
        </div>
      )}
      {state.islandSub === 'expand' && (
        <div className="list">
          <article className="rowcard">
            <div>
              <strong>小島第 {state.islandTier + 1} 階</strong>
              <p>擴島會加大浮島、提高倉庫上限，並長出更多樹木與礦脈。</p>
              <p data-testid="expand-cap">
                資源上限 {resourceCap(state.islandTier)}
                {state.islandTier < 3 ? ` → ${resourceCap(state.islandTier + 1)}` : ''}
              </p>
              {state.islandTier < 3 ? (
                <small>
                  木頭 {expandCost(state.islandTier).wood} · 石頭 {expandCost(state.islandTier).stone} · 星光幣 {expandCost(state.islandTier).coins}
                </small>
              ) : (
                <small>已達最大規模</small>
              )}
            </div>
            <button className="btn" data-testid="expand-island" disabled={state.islandTier >= 3} onClick={() => act((s) => { expandIsland(s) })}>
              擴島
            </button>
          </article>
        </div>
      )}
    </div>
  )
}

function JobAssign({ state, act, jobs }: { state: GameState; act: (fn: (s: GameState) => void) => void; jobs: Job[] }) {
  return (
    <div className="list">
      {state.villagers.map((vil) => (
        <article key={vil.id} className="rowcard">
          <div className="who">
            <Portrait look={vil.look} size={32} />
            <div>
              <strong>{vil.name} Lv.{vil.level}</strong>
              <p>{JOBS.find((j) => j.id === vil.job)?.name}{vil.resting ? ' · 休息中' : ''}</p>
            </div>
          </div>
          <div className="jobrow">
            {jobs.map((job) => (
              <button
                key={job}
                className={`chip ${vil.job === job ? 'on' : ''}`}
                data-testid={`assign-${vil.id}-${job}`}
                onClick={() => act((s) => setJob(s, vil.id, job))}
              >
                {JOBS.find((j) => j.id === job)?.name}
              </button>
            ))}
          </div>
        </article>
      ))}
    </div>
  )
}

function MinePanel({ state, act }: { state: GameState; act: (fn: (s: GameState) => void) => void }) {
  const miners = state.villagers.filter((v) => v.job === 'mine').length
  return (
    <div>
      <article className="rowcard">
        <div>
          <strong>採石場 Lv.{state.buildings.quarry}</strong>
          <p>目前 {miners} 位村民在挖礦。升級採石場可提高石頭產量。</p>
        </div>
        <button className="btn" data-testid="upgrade-quarry-quick" onClick={() => act((s) => { upgradeBuilding(s, 'quarry') })}>升級</button>
      </article>
      <h3>快速指派挖礦</h3>
      <JobAssign state={state} act={act} jobs={['mine', 'farm']} />
    </div>
  )
}

function ForestPanel({ state, act }: { state: GameState; act: (fn: (s: GameState) => void) => void }) {
  return (
    <div>
      <div className="subtabs">
        {([1, 2, 3] as const).map((tier) => (
          <button
            key={tier}
            className={state.monsterTier === tier ? 'on' : ''}
            data-testid={`tier-${tier}`}
            onClick={() => act((s) => setMonsterTier(s, tier))}
          >
            怪物 {tier} 階
          </button>
        ))}
      </div>
      <div className="log" data-testid="combat-log">
        {state.combatLog.map((line, i) => (
          <p key={`${line}-${i}`}>{line}</p>
        ))}
      </div>
      <p className="lead">
        可能出現：{MONSTERS.slime.name}、{MONSTERS.goblin.name}、{MONSTERS.sprite.name}。掉落素材會進入打怪村民的背包。
      </p>
      <h3>快速指派</h3>
      <JobAssign state={state} act={act} jobs={['chop', 'fight']} />
    </div>
  )
}

function GearPanel({
  state,
  v,
  stats,
  act,
}: {
  state: GameState
  v: ReturnType<typeof selectedVillager>
  stats: ReturnType<typeof villagerStats>
  act: (fn: (s: GameState) => void) => void
}) {
  const need = expToNext(v.level)
  const slots: { id: Slot; label: string }[] = [
    { id: 'weapon', label: '武器' },
    { id: 'tool', label: '工具' },
    { id: 'armor', label: '防具' },
  ]
  return (
    <div>
      <div className="avatars">
        {state.villagers.map((vil) => (
          <button
            key={vil.id}
            className={state.selectedId === vil.id ? 'on' : ''}
            data-testid={`select-${vil.id}`}
            onClick={() => act((s) => selectVillager(s, vil.id))}
          >
            <Portrait look={vil.look} size={34} />
            <span>{vil.name}</span>
          </button>
        ))}
      </div>
      <article className="hero-card">
        <Portrait look={v.look} size={64} />
        <div>
          <strong>{v.name} · Lv.{v.level}</strong>
          <div className="bar" data-testid="exp-bar"><i style={{ width: `${Math.min(100, (v.exp / need) * 100)}%` }} /></div>
          <small>經驗 {Math.floor(v.exp)}/{need}</small>
          <div className="bar hp"><i style={{ width: `${Math.min(100, (v.hp / stats.maxHp) * 100)}%` }} /></div>
          <small>體力 {Math.ceil(v.hp)}/{stats.maxHp}</small>
          <p>工作速度 {stats.work.toFixed(2)} · 攻擊 {stats.atk} · 防禦 {stats.def}</p>
        </div>
      </article>
      <h3>工作指派</h3>
      <div className="jobrow wrap">
        {JOBS.map((j) => (
          <button
            key={j.id}
            className={`chip ${v.job === j.id ? 'on' : ''}`}
            data-testid={`job-${j.id}`}
            onClick={() => act((s) => setJob(s, v.id, j.id))}
          >
            {j.name}
          </button>
        ))}
      </div>
      <h3>裝備欄</h3>
      <div className="slots">
        {slots.map((slot) => {
          const it = itemOf(v, v[slot.id])
          const def = it ? ITEMS[it.defId] : null
          return (
            <button
              key={slot.id}
              className="slot"
              data-testid={`slot-${slot.id}`}
              onClick={() => act((s) => unequipSlot(s, slot.id))}
            >
              <small>{slot.label}</small>
              {def ? (
                <>
                  <PixelIcon icon={def.icon} size={22} />
                  <span>{def.name}</span>
                </>
              ) : (
                <span>空</span>
              )}
            </button>
          )
        })}
      </div>
      <div className="subtabs">
        <button className={state.gearSub === 'pack' ? 'on' : ''} data-testid="sub-pack" onClick={() => act((s) => { s.gearSub = 'pack' })}>背包</button>
        <button className={state.gearSub === 'forge' ? 'on' : ''} data-testid="sub-forge" onClick={() => act((s) => { s.gearSub = 'forge' })}>鍛造</button>
      </div>
      {state.gearSub === 'pack' && (
        <div>
          <div className="toolbar">
            <button className="btn" data-testid="store-all" onClick={() => act((s) => storeAllMaterials(s))}>素材全部存倉</button>
            <small data-testid="bag-cap">個人背包 {v.backpack.length}/{backpackSize(state.tech.backpack)}</small>
          </div>
          <div className="toolbar">
            <button
              className="chip"
              data-testid="autostore-toggle"
              onClick={() => act((s) => setAutoStore(s, !s.autoStoreOverflow))}
            >
              背包滿自動存倉：{state.autoStoreOverflow ? '開' : '關'}
            </button>
            <small data-testid="warehouse-count">島嶼倉庫 {state.storage.length} 件</small>
          </div>
          <div className="bag" data-testid="backpack">
            {v.backpack.length === 0 && <p className="lead">背包是空的。打怪會掉落史萊姆凝膠、哥布林獠牙、星塵結晶。</p>}
            {v.backpack.map((it) => {
              const def = ITEMS[it.defId]
              const equipped = it.uid === v.weapon || it.uid === v.tool || it.uid === v.armor
              return (
                <article key={it.uid} className={`item rarity-${def.rarity}`} data-testid={`bag-${def.id}`}>
                  <PixelIcon icon={def.icon} size={24} />
                  <div className="item-meta">
                    <strong>{def.name}{it.qty > 1 ? ` ×${it.qty}` : ''}</strong>
                    <small>{RARITY_NAME[def.rarity]} · {def.desc}</small>
                  </div>
                  <div className="item-actions">
                    {def.kind !== 'material' && (
                      <button className="chip" data-testid={`equip-${it.uid}`} onClick={() => act((s) => equipItem(s, it.uid))}>
                        {equipped ? '已裝備' : '裝備'}
                      </button>
                    )}
                    <button className="chip" onClick={() => act((s) => depositItem(s, it.uid))}>存入</button>
                    <button className="chip" data-testid={`sell-${it.uid}`} onClick={() => act((s) => sellItem(s, it.uid, 'bag'))}>出售</button>
                  </div>
                </article>
              )
            })}
          </div>
          <h3>島嶼倉庫</h3>
          <div className="bag">
            {state.storage.length === 0 && <p className="lead">倉庫目前沒有物品。</p>}
            {state.storage.map((it) => {
              const def = ITEMS[it.defId]
              return (
                <article key={it.uid} className="item">
                  <PixelIcon icon={def.icon} size={24} />
                  <div className="item-meta">
                    <strong>{def.name}{it.qty > 1 ? ` ×${it.qty}` : ''}</strong>
                  </div>
                  <div className="item-actions">
                    <button className="chip" onClick={() => act((s) => withdrawItem(s, it.uid))}>取出</button>
                    <button className="chip" onClick={() => act((s) => sellItem(s, it.uid, 'storage'))}>出售</button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
      {state.gearSub === 'forge' && (
        <div className="list">
          <p className="lead">用木頭、石頭與怪物素材鍛造。成品會放入目前選取村民的背包。</p>
          {RECIPES.map((r) => {
            const def = ITEMS[r.resultId]
            const cost = recipeCost(state, r)
            const locked = state.buildings.smith < r.smithLv
            return (
              <article key={r.id} className="rowcard">
                <div className="who">
                  <PixelIcon icon={def.icon} size={20} />
                  <div>
                    <strong>{def.name} · {RARITY_NAME[def.rarity]}</strong>
                    <p>
                      木頭 {cost.wood} · 石頭 {cost.stone}
                      {r.mats.map((m) => ` · ${ITEMS[m.defId].name}×${m.qty}`).join('')}
                    </p>
                    {locked && <small>需要鐵匠鋪 Lv.{r.smithLv}</small>}
                  </div>
                </div>
                <button className="btn" data-testid={`craft-${r.id}`} disabled={locked} onClick={() => act((s) => { craft(s, r.id) })}>
                  製作
                </button>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ShopPanel({
  state,
  act,
  popCap,
}: {
  state: GameState
  act: (fn: (s: GameState) => void) => void
  popCap: number
}) {
  const nextCost = recruitCost(state.villagers.length)
  return (
    <div className="list">
      <article className="rowcard">
        <div>
          <strong>招募村民</strong>
          <p>小木屋上限 {popCap} 人，最多 3 人。目前 {state.villagers.length} 人。</p>
          <small>星光幣 {nextCost}</small>
        </div>
        <button
          className="btn"
          data-testid="recruit"
          disabled={state.villagers.length >= Math.min(MAX_VILLAGERS, popCap)}
          onClick={() => act((s) => { recruit(s) })}
        >
          招募
        </button>
      </article>
      {SHOP_ITEMS.map((item) => (
        <article key={item.id} className="rowcard">
          <div>
            <strong>{item.name}</strong>
            <p>{item.desc}</p>
            <small>星光幣 {item.coins}</small>
          </div>
          <button className="btn" data-testid={`buy-${item.id}`} onClick={() => act((s) => { buyShop(s, item.id) })}>購買</button>
        </article>
      ))}
      <h3>出售背包素材</h3>
      {selectedVillager(state).backpack.filter((i) => ITEMS[i.defId].kind === 'material').length === 0 && (
        <p className="lead">目前選取的村民沒有可出售素材。</p>
      )}
      {selectedVillager(state).backpack.filter((i) => ITEMS[i.defId].kind === 'material').map((it) => {
        const def = ITEMS[it.defId]
        return (
          <article key={it.uid} className="rowcard">
            <div className="who">
              <PixelIcon icon={def.icon} />
              <div>
                <strong>{def.name} ×{it.qty}</strong>
                <small>可換 {def.sell * it.qty} 星光幣</small>
              </div>
            </div>
            <button className="btn" onClick={() => act((s) => sellItem(s, it.uid, 'bag'))}>出售</button>
          </article>
        )
      })}
    </div>
  )
}
