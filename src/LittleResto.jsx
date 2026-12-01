import { useEffect, useRef, useState } from 'react'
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
].map((customer, index) => ({ ...customer, topping: toppings[index] }))

const actions = [
  { icon: '🍚', label: 'Scoop rice' },
  { icon: '🥣', label: 'Add topping' },
  { icon: '🔔', label: 'Serve bowl' },
  { icon: '🪙', label: 'Collect coin' },
]

export default function LittleResto({ onBack }) {
  const [served, setServed] = useState(0)
  const [step, setStep] = useState(0)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [hint, setHint] = useState(false)
  const audio = useRef(null)
  const guest = customers[served % customers.length]
  const finished = served === customers.length
  const action = actions[step]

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

  function act(topping) {
    if (!started || finished) return
    if (step === 1 && topping !== guest.topping) {
      setHint(true)
      return
    }
    setHint(false)
    sound(step)
    if (step === 3) {
      setServed(served + 1)
      setStep(0)
    } else {
      setStep(step + 1)
    }
  }

  function reset() {
    setServed(0)
    setStep(0)
    setHint(false)
    setStarted(true)
  }

  const playing = started && !finished

  return <main className="rice-stall">
    <div className="rice-stage">
      <RestoSceneBoundary fallback={<div className="rice-fallback" aria-hidden="true">🍚</div>}>
        <RestoScene guest={guest} step={step} served={served} playing={playing} toppings={toppings} onAction={act} />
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
          <span aria-hidden="true">{step === 3 ? '🪙' : guest.topping.icon}</span>
          <div><small>{guest.name}</small><strong>{step === 3 ? 'Thank you, chef!' : hint ? 'Let’s find ' + guest.topping.name.toLowerCase() + '!' : guest.topping.name + ' rice, please!'}</strong></div>
        </section>
        {step === 1 ? <div className="rice-toppings" aria-label="Choose a topping">
          {toppings.map(topping => <button key={topping.name} type="button"
            className={hint && topping === guest.topping ? 'rice-topping-hint' : undefined}
            onClick={() => act(topping)}>
            <span aria-hidden="true">{topping.icon}</span>{topping.name}
          </button>)}
        </div> : <button type="button" className="rice-action" onClick={() => act()}>
          <span aria-hidden="true">{action.icon}</span>{action.label}
        </button>}
      </> : <section className="rice-card">
        <span className="rice-card-art" aria-hidden="true">{finished ? '🪙' : '🍚'}</span>
        <h1>{finished ? 'Nice work, chef!' : 'Little Rice Stall'}</h1>
        <p>{finished ? 'You served ' + served + ' bowls and earned ' + served + ' coins.' : 'Scoop, top, and sell rice from your own little stall.'}</p>
        <button type="button" onClick={reset}>{finished ? 'Play again' : 'Open the stall'}</button>
      </section>}
    </div>
  </main>
}
