import { useEffect, useReducer } from 'react'
import RestoScene, { RestoSceneBoundary } from './RestoScene'
import './little-resto.css'

const menu = [
  { name: 'Tomato Soup', ingredient: 'Tomato', icon: '🍅', dish: '🥣' },
  { name: 'Carrot Soup', ingredient: 'Carrot', icon: '🥕', dish: '🍲' },
  { name: 'Corn Soup', ingredient: 'Corn', icon: '🌽', dish: '🍵' },
]

const steps = [
  { label: 'Pick', station: 'Pantry', icon: '🧺', chef: 0, column: 1 },
  { label: 'Chop', station: 'Chopping board', icon: '🔪', chef: 0, column: 2 },
  { label: 'Pass', station: 'Pass counter', icon: '🛎️', chef: 0, column: 3 },
  { label: 'Take', station: 'Pass counter', icon: '🛎️', chef: 1, column: 3 },
  { label: 'Cook', station: 'Stove', icon: '🍳', chef: 1, column: 4 },
  { label: 'Serve', station: 'Serving window', icon: '🍽️', chef: 1, column: 5 },
]

const shifts = [
  { name: 'Cozy Kitchen', orders: [0, 1, 2], duration: null },
  { name: 'Dinner Rush', orders: [0, 2, 1, 0, 1], duration: 75 },
]

const initial = { shift: null, order: 0, step: 0, readyAt: null, now: 0, endAt: null }

function kitchen(state, action) {
  if (action.type === 'menu') return initial
  if (action.type === 'start') {
    return { ...initial, shift: action.shift, now: action.now,
      endAt: action.shift.duration && action.now + action.shift.duration * 1000 }
  }
  if (!state.shift || state.order === state.shift.orders.length) return state
  if (state.endAt && action.now >= state.endAt) return { ...state, now: state.endAt }
  if (action.type === 'tick') {
    return { ...state, now: action.now,
      readyAt: state.readyAt && action.now < state.readyAt ? state.readyAt : null }
  }
  if (action.step !== state.step || (state.readyAt && action.now < state.readyAt)) return state
  if (state.step === 5) return { ...state, now: action.now, order: state.order + 1, step: 0 }
  return { ...state, now: action.now, step: state.step + 1,
    readyAt: state.step === 4 ? action.now + 2400 : null }
}

function Chef({ player, column, carrying }) {
  return <div className={'resto-chef resto-chef-' + player} style={{ '--position': column }}>
    <span className="resto-hat" aria-hidden="true" />
    <span className="resto-face" aria-hidden="true">•‿•</span>
    <span className="resto-apron">{player + 1}</span>
    {carrying && <span className="resto-carry" aria-hidden="true">{carrying}</span>}
  </div>
}

export default function LittleResto({ onBack }) {
  const [state, dispatch] = useReducer(kitchen, initial)
  const { shift, order, step, readyAt, now, endAt } = state
  const dish = shift && menu[shift.orders[order]]
  const timeLeft = endAt && Math.max(0, Math.ceil((endAt - now) / 1000))
  const finished = shift && (!dish || timeLeft === 0)
  const next = steps[step]

  useEffect(() => {
    if ((!endAt && !readyAt) || finished) return
    const timer = window.setInterval(() => dispatch({ type: 'tick', now: performance.now() }), 100)
    return () => window.clearInterval(timer)
  }, [endAt, readyAt, finished])

  useEffect(() => {
    if (!shift || finished) return
    const onKey = event => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
      const chef = { f: 0, j: 1 }[event.key]
      if (chef === next.chef) dispatch({ type: 'action', step, now: performance.now() })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shift, finished, next.chef, step])

  const positions = [[1, 1, 2, 3, 3, 3], [5, 5, 5, 4, 3, readyAt ? 4 : 5]]
  const activeColumn = readyAt ? 4 : next.column
  const act = () => dispatch({ type: 'action', step, now: performance.now() })
  const floor = <div className="resto-floor" aria-hidden="true">
    <Chef player={0} column={positions[0][step]} carrying={step === 1 || step === 2 ? dish?.icon : null} />
    <Chef player={1} column={positions[1][step]} carrying={step === 4 ? dish?.icon : step === 5 && !readyAt ? dish?.dish : null} />
  </div>

  return <main className="resto">
    <div className="resto-shell">
      <header className="resto-header">
        <button type="button" onClick={onBack}>← Playroom</button>
        <h1>Little Resto</h1>
        {shift && <button type="button" onClick={() => dispatch({ type: 'menu' })}>Menu</button>}
      </header>
      {!shift ? <section className="resto-menu">
        <div className="resto-menu-art" aria-hidden="true"><Chef player={0} /><span>🥣</span><Chef player={1} /></div>
        <h2>Two chefs, one kitchen</h2>
        <p>One chef chops and passes the veggies. The other cooks and serves.</p>
        <div className="resto-options">
          {shifts.map(option => <button key={option.name} type="button"
            onClick={() => dispatch({ type: 'start', shift: option, now: performance.now() })}>
            <strong>{option.name}</strong>
            <small>{option.duration ? '5 orders · 75 seconds' : '3 orders · play at your pace'}</small>
          </button>)}
        </div>
      </section> : finished ? <section className="resto-menu resto-results">
        <div className="resto-stars" aria-hidden="true">{order ? '★'.repeat(Math.min(order, 3)) : '🥣'}</div>
        <h2>{dish ? 'Kitchen closed!' : 'All orders served!'}</h2>
        <p>You served {order} of {shift.orders.length} orders together.</p>
        <button type="button" onClick={() => dispatch({ type: 'start', shift, now: performance.now() })}>Play again</button>
      </section> : <>
        <section className="resto-order" aria-label="Current order">
          <span className="resto-dish" aria-hidden="true">{dish.dish}</span>
          <div><small>Customer order</small><h2>{dish.name}</h2></div>
          <div className="resto-score"><strong>{order}/{shift.orders.length} served</strong>
            {endAt && <span>{timeLeft}s left</span>}</div>
        </section>
        <section className="resto-kitchen" aria-label="Kitchen stations">
          <div className="resto-awning" aria-hidden="true" />
          <RestoSceneBoundary fallback={floor}>
            <RestoScene active={activeColumn} ingredient={shift.orders[order]} step={step}
              cooking={Boolean(readyAt)} positions={positions.map(path => path[step])}
              onStation={act} fallback={floor} />
          </RestoSceneBoundary>
          <div className="resto-stations">
            {[0, 1, 2, 4, 5].map(index => {
              const station = steps[index]
              const lit = station.column === activeColumn
              const icon = index === 0 ? dish.icon : index === 2 && step === 3 ? dish.icon : station.icon
              return <button type="button" key={station.station} disabled={!lit || Boolean(readyAt)}
                className={lit ? 'resto-lit' : ''}
                onClick={act}>
                <span aria-hidden="true">{index === 4 && readyAt ? '♨️' : icon}</span>
                <small>{station.station}</small>
              </button>
            })}
          </div>
        </section>
        <div className="resto-cue" aria-live="polite">
          {readyAt ? 'Soup is bubbling…' : next.label === 'Pick' ? 'Pick the ' + dish.ingredient.toLowerCase() :
            next.label === 'Pass' ? 'Pass it to Chef 2' : next.label === 'Take' ? 'Take the chopped veggies' : next.label + ' the ' + (step < 4 ? dish.ingredient.toLowerCase() : 'soup')}
        </div>
        <div className="resto-controls">
          {['Prep chef', 'Cook chef'].map((role, player) => <button type="button" key={role}
            disabled={next.chef !== player || Boolean(readyAt)}
            onClick={act}>
            <span>{role}</span><strong>{next.chef === player ? readyAt ? 'Cooking…' : next.label : 'Wait'}</strong>
            <kbd>{player === 0 ? 'F' : 'J'}</kbd>
          </button>)}
        </div>
      </>}
    </div>
  </main>
}
