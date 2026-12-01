import { useEffect, useRef, useState } from 'react'
import RestoScene, { RestoSceneBoundary } from './RestoScene'
import './little-resto.css'

const customers = [
  { name: 'Milo', topping: 'Corn', icon: '🌽', color: '#edba46', outfit: '#4d9583', hair: '#653d30', skin: '#c5845c' },
  { name: 'Luna', topping: 'Peas', icon: '🫛', color: '#6aa253', outfit: '#b680a8', hair: '#37282a', skin: '#a96645' },
  { name: 'Pip', topping: 'Carrots', icon: '🥕', color: '#e88648', outfit: '#759cc4', hair: '#a45b38', skin: '#eab58a' },
]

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
  const audio = useRef(null)
  const guest = customers[served % customers.length]
  const finished = served === customers.length
  const action = step === 1 ? { icon: guest.icon, label: 'Add ' + guest.topping.toLowerCase() } : actions[step]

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

  function act() {
    if (!started || finished) return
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
    setStarted(true)
  }

  const playing = started && !finished

  return <main className="rice-stall">
    <div className="rice-stage">
      <RestoSceneBoundary fallback={<div className="rice-fallback" aria-hidden="true">🍚</div>}>
        <RestoScene guest={guest} step={step} served={served} playing={playing} onAction={act} />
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
          <span aria-hidden="true">{step === 3 ? '🪙' : guest.icon}</span>
          <div><small>{guest.name}</small><strong>{step === 3 ? 'Thank you, chef!' : guest.topping + ' rice, please!'}</strong></div>
        </section>
        <button type="button" className="rice-action" onClick={act}>
          <span aria-hidden="true">{action.icon}</span>{action.label}
        </button>
      </> : <section className="rice-card">
        <span className="rice-card-art" aria-hidden="true">{finished ? '🪙' : '🍚'}</span>
        <h1>{finished ? 'Nice work, chef!' : 'Little Rice Stall'}</h1>
        <p>{finished ? 'You served 3 bowls and earned 3 coins.' : 'Scoop, top, and sell rice from your own little stall.'}</p>
        <button type="button" onClick={reset}>{finished ? 'Play again' : 'Open the stall'}</button>
      </section>}
    </div>
  </main>
}
