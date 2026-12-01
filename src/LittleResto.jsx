import { useEffect, useReducer, useRef, useState } from 'react'
import RestoScene, { RestoSceneBoundary } from './RestoScene'
import './little-resto.css'

const toppings = [
  { name: 'Corn', icon: '🌽', color: '#edba46' },
  { name: 'Peas', icon: '🫛', color: '#6aa253' },
  { name: 'Carrots', icon: '🥕', color: '#e88648' },
  { name: 'Egg', icon: '🥚', color: '#fff0c6' },
  { name: 'Broccoli', icon: '🥦', color: '#38815a' },
]

const customers = [
  { name: 'Milo', outfit: '#4d9583', hair: '#653d30', skin: '#c5845c' },
  { name: 'Luna', outfit: '#b680a8', hair: '#37282a', skin: '#a96645' },
  { name: 'Pip', outfit: '#759cc4', hair: '#a45b38', skin: '#eab58a' },
  { name: 'Olive', outfit: '#d58974', hair: '#4e2b25', skin: '#ae754c' },
  { name: 'Kit', outfit: '#c3a267', hair: '#544131', skin: '#db9f70' },
].map((customer, index) => ({ ...customer, order: [index, ...({ 3: [1], 4: [0] }[index] ?? [])] }))

const initial = { tables: [0, 1, 2], next: 3, served: 0, table: null, phase: 'order', selected: [], hint: '', move: null }

function restaurant(state, { type, value }) {
  if (type === 'reset') return initial
  const guest = customers[state.tables[state.table]]
  const advance = (phase, hand, target) => ({ ...state, phase, hint: '', move: { hand, target } })
  switch (state.phase) {
    case 'order':
      if (type !== 'table' || state.tables[value] == null) return state
      return { ...advance('bowl', 'left', 'order'), table: value }
    case 'bowl':
      return type === 'bowl' ? advance('rice', 'left', 'bowl') : state
    case 'rice':
      return type === 'rice' ? advance('topping', 'right', 'rice') : state
    case 'topping': {
      if (type !== 'topping') return state
      if (!guest.order.includes(value) || state.selected.includes(value)) {
        return { ...state, hint: 'Match the toppings on the ticket.' }
      }
      const selected = [...state.selected, value]
      return { ...advance(selected.length === guest.order.length ? 'deliver' : 'topping', 'right', value), selected }
    }
    case 'deliver':
      if (type !== 'table' || state.tables[value] == null) return state
      if (value !== state.table) return { ...state, hint: 'Bring it to table ' + (state.table + 1) + '.' }
      return advance('coin', 'left', 'serve')
    case 'coin':
      if (type !== 'coin') return state
      return {
        ...advance('order', 'right', 'coin'), table: null, selected: [], served: state.served + 1,
        tables: state.tables.map((guestId, index) => index === state.table ? customers[state.next] ? state.next : null : guestId),
        next: state.next + 1,
      }
    default:
      return state
  }
}

export default function LittleResto({ onBack }) {
  const [game, dispatch] = useReducer(restaurant, initial)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const audio = useRef(null)
  const { served, table, phase, selected, hint, move } = game
  const guests = game.tables.map(id => customers[id] ?? null)
  const guest = guests[table]
  const finished = served === customers.length

  useEffect(() => () => { audio.current?.close() }, [])

  function sound(index) {
    if (muted) return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    try {
      const ctx = audio.current ?? (audio.current = new Audio())
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      const notes = [[330], [440], [523, 659], [659, 880]][index]
      notes.forEach((note, index) => {
        const at = ctx.currentTime + index * .09
        const tap = ctx.createOscillator()
        const gain = ctx.createGain()
        tap.frequency.value = note
        tap.type = 'sine'
        gain.gain.setValueAtTime(.001, at)
        gain.gain.exponentialRampToValueAtTime(.12, at + .025)
        gain.gain.exponentialRampToValueAtTime(.001, at + .19)
        tap.connect(gain).connect(ctx.destination)
        tap.start(at)
        tap.stop(at + .2)
      })
    } catch {
      // The stall stays playable when the browser disallows audio.
    }
  }

  function act(type, value) {
    if (!started || finished) return
    const next = restaurant(game, { type, value })
    if (next.move !== move) sound(type === 'coin' ? 3 : type === 'table' ? 2 : type === 'topping' ? 1 : 0)
    dispatch({ type, value })
  }

  function reset() {
    dispatch({ type: 'reset' })
    setStarted(true)
  }

  const playing = started && !finished

  return <main className="rice-stall">
    <div className="rice-stage">
      <RestoSceneBoundary fallback={<div className="rice-fallback" aria-hidden="true">🍚</div>}>
        <RestoScene guests={guests} table={table} phase={phase} selected={selected} move={move} playing={playing} toppings={toppings} onAction={act} />
      </RestoSceneBoundary>
      <div className="rice-vignette" aria-hidden="true" />
      <header className="rice-hud">
        <button type="button" onClick={onBack}>‹ Playroom</button>
        <div className="rice-tools">
          <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted}>{muted ? 'Sound off' : 'Sound on'}</button>
          <span className="rice-coins" aria-label={served + ' coins'}>🪙 {served}/{customers.length}</span>
        </div>
      </header>

      {playing ? <>
        <section className="rice-ticket" aria-live="polite">
          <div>
            <small>{guest ? guest.name + ' · Table ' + (table + 1) : 'Dining room'}</small>
            <strong>{hint || ({ order: 'Who’s ready to order?', bowl: 'Pick up a bowl', rice: 'Scoop the rice', topping: 'Match the order', deliver: 'Serve the right table', coin: 'Collect your coin' })[phase]}</strong>
            {guest && <span className="rice-order-items">🍚 {guest.order.map(index =>
              <span key={index} aria-label={toppings[index].name}>{toppings[index].icon}{selected.includes(index) && ' ✓'}</span>)}</span>}
          </div>
        </section>
        {(phase === 'order' || phase === 'deliver') && <div className="rice-toppings" aria-label="Choose a table">
          {guests.map((customer, index) => customer && <button type="button" key={index}
            onClick={() => act('table', index)}>
            <span aria-hidden="true">🍽️</span>Table {index + 1} · {customer.name}
          </button>)}
        </div>}
        {phase === 'topping' && <div className="rice-toppings" aria-label="Choose toppings">
          {toppings.map((topping, index) => <button key={topping.name} type="button"
            className={hint && guest.order.includes(index) && !selected.includes(index) ? 'rice-topping-hint' : undefined}
            disabled={selected.includes(index)} onClick={() => act('topping', index)}>
            <span aria-hidden="true">{topping.icon}</span>{topping.name}
          </button>)}
        </div>}
        {['bowl', 'rice', 'coin'].includes(phase) && <button type="button" className="rice-action" onClick={() => act(phase)}>
          <span aria-hidden="true">{({ bowl: '🥣', rice: '🍚', coin: '🪙' })[phase]}</span>
          {({ bowl: 'Pick up bowl', rice: 'Scoop rice', coin: 'Collect coin' })[phase]}
        </button>}
      </> : <section className="rice-card">
        <span className="rice-card-art" aria-hidden="true">{finished ? '🪙' : '🍚'}</span>
        <h1>{finished ? 'Nice work, chef!' : 'Little Rice Restaurant'}</h1>
        <p>{finished ? 'You served ' + served + ' bowls and earned ' + served + ' coins.' : 'Take orders, cook rice bowls, and serve your tables.'}</p>
        <button type="button" onClick={reset}>{finished ? 'Play again' : 'Open the restaurant'}</button>
      </section>}
    </div>
  </main>
}
