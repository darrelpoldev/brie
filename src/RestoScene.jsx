import { Component, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ball, characterModel, drum } from './toyModels'

const cream = '#fff0cd'
const mint = '#54866a'
const terracotta = '#c86f49'
const walnut = '#844d35'
const shapes = new Map()
const paints = new Map()

function wood(group, color, position, size, radius = .05) {
  const key = [...size, radius].join(',')
  if (!shapes.has(key)) shapes.set(key, new RoundedBoxGeometry(...size, 2, radius))
  if (!paints.has(color)) paints.set(color, new THREE.MeshStandardMaterial({ color, roughness: .78 }))
  const mesh = new THREE.Mesh(shapes.get(key), paints.get(color))
  mesh.position.set(...position)
  group.add(mesh)
  return mesh
}

function shadows(group, cast = true) {
  group.traverse(part => {
    if (!part.isMesh) return
    part.castShadow = cast
    part.receiveShadow = true
  })
  return group
}

function Stall() {
  const stall = useMemo(() => {
    const g = new THREE.Group()
    wood(g, '#d5a180', [0, -.06, -2.1], [18, .15, 14])
    for (let row = 0; row < 5; row++) {
      for (let col = -6; col <= 6; col++) {
        wood(g, (col + row) % 2 ? '#d6a283' : '#e0b492', [col * .8, .026, -row * .55 - .5], [.77, .045, .52], .012)
      }
    }
    wood(g, '#ebc9a2', [0, 1.55, -4.7], [12, 3.1, .3])
    wood(g, '#b58a69', [0, .23, -4.49], [12, .46, .16])
    wood(g, '#e5b991', [0, 2.76, -4.47], [12, .16, .18])
    for (const x of [-3.45, 1.65, 4.15]) {
      wood(g, '#a57355', [x, 1.72, -4.45], [1.16, 1.48, .21])
      wood(g, '#7ca294', [x, 1.72, -4.31], [.97, 1.24, .13])
      wood(g, cream, [x, 1.72, -4.2], [.07, 1.28, .1])
      wood(g, cream, [x, 1.72, -4.2], [.99, .064, .1])
    }
    for (const x of [-2.28, 0, 2.28]) {
      ball(g, '#a9674c', [x, .24, -3.91], [.32, .24, .32])
      for (const [dx, y] of [[-.17, .52], [.19, .58], [0, .76]]) {
        ball(g, '#729363', [x + dx, y, -3.91], [.19, .27, .18])
      }
    }
    for (let i = 0; i < 11; i++) {
      wood(g, i % 2 ? cream : terracotta, [i * .49 - 2.45, 3.24, -.65], [.5, .14, 1.68])
      wood(g, i % 2 ? cream : terracotta, [i * .49 - 2.45, 3.06, -1.43], [.49, .25, .12])
    }
    for (const x of [-2.62, 2.62]) {
      wood(g, walnut, [x, 1.95, -.2], [.22, 2.62, .25])
      drum(g, cream, [x * .79, 2.76, -.75], [.16, .21, .16])
    }
    wood(g, walnut, [0, .65, 1.15], [5.42, .6, 2.25], .1)
    for (let i = 0; i < 5; i++) {
      wood(g, i % 2 ? '#c08055' : '#cf9164', [0, .98, .28 + i * .44], [5.56, .15, .44], .034)
    }
    wood(g, '#edb785', [0, 1.065, .81], [1.38, .054, 1.02])
    wood(g, mint, [0, 1.062, .06], [1.32, .058, .44])
    return shadows(g, false)
  }, [])
  return <primitive object={stall} />
}

function bowl(g, color, x, y, z, scale = 1) {
  ball(g, color, [x, y, z], [.36 * scale, .19 * scale, .35 * scale])
  drum(g, cream, [x, y + .11 * scale, z], [.355 * scale, .047 * scale, .345 * scale])
  drum(g, '#cdb99a', [x, y + .14 * scale, z], [.30 * scale, .016 * scale, .29 * scale])
}

function grains(g, x, y, z, size = 1) {
  ball(g, '#fff4d8', [x, y, z], [.29 * size, .13 * size, .27 * size])
  for (let i = 0; i < 19; i++) {
    const angle = i * 2.4
    const r = Math.sqrt(i / 19) * .25 * size
    ball(g, i % 3 ? '#fff8e5' : '#ebd8a9', [x + Math.cos(angle) * r, y + .125 * size - r * .31, z + Math.sin(angle) * r],
      [.045 * size, .018 * size, .033 * size])
  }
}

const targets = [[-.87, 1.1, 1.19], null, [0, 1.08, .67], [.46, 1.08, .83]]
const toppingSlots = [-1.13, -.70, -.27, .65, 1.08]

function toppingPiece(group, topping, x, y, z, size) {
  if (topping.name === 'Egg') {
    ball(group, topping.color, [x, y, z], [size * 1.35, size * .55, size])
    ball(group, '#edaa34', [x, y + size * .46, z], [size * .52, size * .25, size * .52])
  } else if (topping.name === 'Broccoli') {
    ball(group, '#83a55b', [x, y, z], [size * .47, size * .82, size * .47])
    ball(group, topping.color, [x, y + size * .54, z], [size * 1.2, size * .64, size])
  } else if (topping.name === 'Peas') {
    ball(group, topping.color, [x, y, z], [size, size, size])
  } else {
    wood(group, topping.color, [x, y, z], [size * 1.6, size * 1.4, size * 1.55], size * .36)
  }
}

function Props({ guest, step, playing, toppings, onAction }) {
  const stationary = useMemo(() => {
    const g = new THREE.Group()
    bowl(g, '#d98051', -.87, 1.21, 1.19, 1.24)
    grains(g, -.87, 1.38, 1.19, 1.24)
    toppings.forEach((topping, index) => {
      const x = toppingSlots[index]
      bowl(g, index % 2 ? '#ba795c' : mint, x, 1.14, .26, .56)
      for (let i = 0; i < 7; i++) {
        const angle = i * 2.4
        const r = Math.sqrt(i / 7) * .115
        toppingPiece(g, topping, x + Math.cos(angle) * r, 1.245, .26 + Math.sin(angle) * r, .043)
      }
    })
    drum(g, '#6d534a', [1.48, 1.09, .44], [.24, .07, .24])
    ball(g, '#dcaa51', [1.48, 1.15, .44], [.2, .107, .2])
    ball(g, '#f1cf78', [1.48, 1.26, .44], [.052, .04, .052])
    return shadows(g)
  }, [toppings])

  const meal = useMemo(() => {
    const g = new THREE.Group()
    bowl(g, '#7f9fc1', 0, .16, 0, 1.10)
    if (step > 0) grains(g, 0, .31, 0)
    if (step > 1) {
      for (let i = 0; i < 10; i++) {
        const angle = i * 2.4
        const r = Math.sqrt(i / 10) * .205
        toppingPiece(g, guest.topping, Math.cos(angle) * r, .43 - r * .15, Math.sin(angle) * r, .043)
      }
    }
    return shadows(g)
  }, [guest, step])

  const plate = useRef()
  const ring = useRef()
  const target = targets[step]
  useFrame(({ clock }, delta) => {
    plate.current.position.z = THREE.MathUtils.damp(plate.current.position.z, step === 3 ? -.13 : .67, 7, delta)
    if (ring.current) ring.current.material.opacity = .57 + .22 * Math.sin(clock.elapsedTime * 5)
  })

  return <>
    <primitive object={stationary} />
    <group ref={plate} position={[0, 1.05, .67]}><primitive object={meal} /></group>
    {step === 3 && <mesh position={[.46, 1.145, .83]} rotation={[Math.PI / 2, 0, .12]} castShadow>
      <cylinderGeometry args={[.135, .135, .039, 28]} /><meshStandardMaterial color="#e5ac38" metalness={.28} roughness={.4} />
    </mesh>}
    {playing && step === 1 && toppings.map((topping, index) =>
      <group key={topping.name} position={[toppingSlots[index], 1.1, .26]}
        onClick={event => { event.stopPropagation(); onAction(topping) }}>
        <mesh position={[0, .01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[.197, .213, 32]} />
          <meshBasicMaterial color="#fff1a4" transparent opacity={.68} depthWrite={false} />
        </mesh>
        <mesh position={[0, .12, 0]}>
          <boxGeometry args={[.4, .37, .43]} /><meshBasicMaterial visible={false} />
        </mesh>
      </group>
    )}
    {playing && target && <group position={target} onClick={event => { event.stopPropagation(); onAction() }}>
      <mesh ref={ring} position={[0, .015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={step < 2 ? [.49, .54, 44] : [.37, .42, 44]} />
        <meshBasicMaterial color="#fff1a4" transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, .22, 0]}>
        <boxGeometry args={[step < 2 ? .96 : .72, .53, .7]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>}
  </>
}

function Customer({ guest, served, thanks, reduced }) {
  const face = useMemo(() => {
    const model = characterModel(guest.name, { dress: guest.outfit, skin: guest.skin, hair: guest.hair, style: served === 1 ? 'bun' : 'short' })
    return shadows(model)
  }, [guest, served])
  const actor = useRef()
  const start = useRef(0)
  useFrame(({ clock }, delta) => {
    if (start.current < 0) start.current = clock.elapsedTime
    const age = clock.elapsedTime - start.current
    const actorMesh = actor.current
    actorMesh.position.x = THREE.MathUtils.damp(actorMesh.position.x, 0, 5, delta)
    actorMesh.position.y = reduced ? 0 : (thanks ? Math.abs(Math.sin(age * 13)) * Math.max(0, .22 - age * .17) : Math.sin(age * 2.8) * .017)
    actorMesh.rotation.y = reduced ? 0 : Math.sin(age * 1.2) * .065
  })
  useLayoutEffect(() => {
    actor.current.position.x = served && !reduced ? (served % 2 ? -1.7 : 1.7) : 0
  }, [served, reduced])
  useLayoutEffect(() => { start.current = -1 }, [thanks, served])
  return <group ref={actor} position={[0, 0, -.93]} scale={1.62}><primitive object={face} /></group>
}

function Hands({ step, served, toppingIndex, reduced }) {
  const narrow = useThree(({ size }) => size.width < size.height)
  const restingX = narrow ? .40 : .60
  const rig = useRef()
  const support = useRef()
  const progress = useRef(1)
  useLayoutEffect(() => { progress.current = step === 0 && served === 0 ? 1 : 0 }, [step, served])
  const gloves = useMemo(() => {
    const model = new THREE.Group()
    wood(model, mint, [0, -.16, .28], [.23, .22, .57], .09)
    ball(model, '#d8956d', [0, 0, 0], [.135, .105, .18])
    ball(model, '#e5a57f', [-.105, .035, -.055], [.066, .072, .098])
    return shadows(model)
  }, [])
  const left = useMemo(() => gloves.clone(), [gloves])
  const scoop = useMemo(() => {
    const model = new THREE.Group()
    wood(model, walnut, [0, .055, -.15], [.069, .05, .44], .022)
    ball(model, '#e6b987', [0, .046, -.39], [.14, .031, .15])
    return shadows(model)
  }, [])
  useFrame((_, delta) => {
    progress.current = Math.min(1, progress.current + delta * 1.65)
    const reach = reduced ? 0 : Math.sin(progress.current * Math.PI)
    const rightX = [.54, -.8, toppingSlots[toppingIndex], .29][step]
    const leftX = [-.43, -.27, -.25, -.29][step]
    rig.current.position.set(restingX + (rightX - restingX) * reach,
      1.36 + reach * .1, 2.40 - reach * [1.25, 1.22, 1.93, 1.79][step])
    rig.current.rotation.set(-reach * .42, 0, reach * .15)
    support.current.position.set(-restingX + (leftX + restingX) * reach,
      1.35 + reach * .08, 2.42 - reach * (step === 3 ? 1.81 : 1.21))
    support.current.rotation.set(.13 - .49 * reach, -.2, -.17 - .30 * reach)
  })
  return <>
    <group ref={support}><primitive object={left} /></group>
    <group ref={rig}>
      <primitive object={gloves} />
      {step === 1 && <primitive object={scoop} />}
    </group>
  </>
}

function EyeLevel({ reduced }) {
  const { camera, size } = useThree()
  useFrame(({ clock, pointer }) => {
    const narrow = size.width < size.height
    const drift = reduced ? 0 : Math.sin(clock.elapsedTime * .88) * .017
    camera.position.set(drift + (reduced ? 0 : pointer.x * .045), 2.03 + drift, narrow ? 4.38 : 3.89)
    camera.lookAt(0, 1.38, -.55)
  })
  useLayoutEffect(() => {
    camera.fov = size.width < size.height ? 61 : 53
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

export class RestoSceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function RestoScene({ guest, step, served, playing, toppings, onAction }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="rice-scene" aria-hidden="true">
    <Canvas shadows dpr={[1, 1.45]} camera={{ fov: 53, near: .05, far: 40 }}
      gl={{ antialias: true, powerPreference: 'low-power' }} fallback={<div className="rice-fallback">🍚</div>}>
      <color attach="background" args={['#e9c8a4']} />
      <hemisphereLight args={['#fff6df', '#af7965', 1.55]} />
      <directionalLight castShadow color="#fff0ce" intensity={2.1} position={[-4, 7, 3]}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6}
        shadow-camera-top={6} shadow-camera-bottom={-6} shadow-normalBias={.025} />
      <EyeLevel reduced={reduced} />
      <Stall />
      <Customer guest={guest} served={served} thanks={step === 3} reduced={reduced} />
      <Props guest={guest} step={step} playing={playing} toppings={toppings} onAction={onAction} />
      <Hands step={step} served={served} toppingIndex={toppings.indexOf(guest.topping)} reduced={reduced} />
    </Canvas>
  </div>
}
