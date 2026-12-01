import { Component, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ball, characterModel, drum } from './toyModels'

const xAt = column => (column - 3) * 2
const mint = '#4c9380'
const salmon = '#cc7155'
const cream = '#fff2d7'
const wood = '#a9694e'
const vegetables = ['#d94b38', '#f48c38', '#f2c146']
const cabinetMaterials = new Map()
const cabinetShapes = new Map()

function block(group, color, position, dimensions, rotation = [0, 0, 0]) {
  const key = dimensions.join(',')
  if (!cabinetShapes.has(key)) {
    const radius = Math.min(.09, ...dimensions.map(size => size * .22))
    cabinetShapes.set(key, new RoundedBoxGeometry(...dimensions, 2, radius))
  }
  if (!cabinetMaterials.has(color)) {
    cabinetMaterials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .72 }))
  }
  const piece = new THREE.Mesh(cabinetShapes.get(key), cabinetMaterials.get(color))
  piece.position.set(...position)
  piece.rotation.set(...rotation)
  group.add(piece)
}

function shade(group, castShadow = true) {
  group.traverse(mesh => {
    if (!mesh.isMesh) return
    mesh.castShadow = castShadow
    mesh.receiveShadow = true
  })
  return group
}

function produce(group, type, x, y, z, size = 1) {
  const color = vegetables[type]
  ball(group, color, [x, y, z], [size * .23, size * .22, size * (type === 0 ? .23 : .35)])
  ball(group, '#4e8957', [x, y + size * .19, z - size * .08], [size * .09, size * .06, size * .12])
}

function soup(group, type, x, y, z) {
  ball(group, cream, [x, y, z], [.33, .2, .31])
  drum(group, vegetables[type], [x, y + .12, z], [.28, .038, .26])
}

function Kitchen({ active, ingredient, passed, cooking, ready, onStation }) {
  const room = useMemo(() => {
    const group = new THREE.Group()
    block(group, wood, [0, -.24, 0], [10.4, .45, 5.1])
    for (let x = 0; x < 10; x++) {
      for (let z = 0; z < 5; z++) {
        block(group, (x + z) % 2 ? '#f1d2b8' : '#fff0dc', [x - 4.5, 0, z - 2], [.99, .11, .99])
      }
    }
    block(group, '#f1d8bc', [0, 1.25, -2.54], [10.4, 2.54, .24])
    for (let col = 0; col < 17; col++) {
      for (let row = 0; row < 3; row++) {
        block(group, row % 2 ? '#e8b498' : '#f3c5a9', [col * .58 - 4.64, .45 + row * .31, -2.396], [.56, .29, .065])
      }
    }
    block(group, wood, [0, .17, -2.36], [10.4, .22, .16])
    block(group, wood, [0, 2.48, -2.52], [10.55, .16, .34])
    for (const x of [-3.5, 3.5]) {
      block(group, '#d19771', [x, 1.84, -2.36], [1.55, 1, .17])
      block(group, '#b8daca', [x, 1.84, -2.25], [1.31, .77, .08])
      ball(group, '#e7eebd', [x + .34, 2.04, -2.195], [.135, .135, .025])
      ball(group, '#82b59a', [x - .25, 1.65, -2.19], [.41, .125, .025])
      ball(group, '#9ccb9f', [x + .25, 1.59, -2.185], [.39, .11, .025])
      block(group, cream, [x, 1.84, -2.18], [.07, .79, .08])
      block(group, cream, [x, 1.84, -2.18], [1.34, .07, .08])
      block(group, cream, [x, 1.43, -2.14], [1.65, .09, .39])
    }
    block(group, wood, [0, 1.77, -2.15], [2.1, .09, .53])
    for (const x of [-.62, 0, .62]) {
      ball(group, '#a0bd93', [x, 1.94, -2.13], [.22, .23, .2])
      ball(group, '#5e9b69', [x, 2.15, -2.13], [.24, .14, .2])
    }
    return shade(group, false)
  }, [])

  return <>
    <primitive object={room} />
    {[1, 2, 3, 4, 5].map(column => <Station key={column} column={column}
      selected={active === column} ingredient={ingredient} passed={passed}
      cooking={cooking} ready={ready} onStation={onStation} />)}
  </>
}

function Station({ column, selected, ingredient, passed, cooking, ready, onStation }) {
  const model = useMemo(() => {
    const group = new THREE.Group()
    const paint = [mint, mint, '#a48eb8', salmon, salmon][column - 1]
    block(group, wood, [0, .13, 0], [1.46, .17, .85])
    block(group, paint, [0, .51, 0], [1.62, .77, .92])
    block(group, paint, [0, .51, .473], [1.38, .58, .11])
    block(group, selected ? '#ffe0a0' : cream, [0, .94, 0], [1.75, .16, 1.06])
    block(group, cream, [0, .65, .55], [.37, .075, .08])
    if (column === 1) {
      block(group, '#d39157', [0, 1.07, 0], [1.15, .13, .68])
      for (const x of [-.52, .52]) block(group, wood, [x, 1.19, 0], [.08, .27, .72])
      for (const x of [-.32, 0, .32]) produce(group, ingredient, x, 1.25, 0, .83)
    }
    if (column === 2) {
      block(group, '#ce9864', [0, 1.055, 0], [1.03, .09, .7])
      block(group, '#c6d8d4', [-.14, 1.12, 0], [.39, .055, .23], [0, -.2, 0])
      block(group, wood, [.15, 1.12, .05], [.27, .08, .1], [0, -.2, 0])
    }
    if (column === 3) {
      drum(group, '#fbe9cd', [0, 1.04, 0], [.41, .06, .36])
      if (passed) produce(group, ingredient, 0, 1.19, 0, .74)
    }
    if (column === 4) {
      block(group, '#69504b', [0, 1.055, 0], [1.03, .09, .76])
      for (const x of [-.45, .45]) block(group, paint, [x, 1.32, 0], [.28, .12, .17])
      drum(group, '#5e8e83', [0, 1.25, 0], [.39, .4, .35])
      drum(group, ready ? vegetables[ingredient] : '#adc8b8', [0, 1.46, 0], [.34, .06, .3])
    }
    if (column === 5) {
      for (const x of [-.64, .64]) block(group, wood, [x, 1.37, -.3], [.08, .79, .08])
      for (let i = 0; i < 6; i++) block(group, i % 2 ? cream : salmon, [i * .235 - .59, 1.78, 0], [.235, .08, .84], [.23, 0, 0])
      drum(group, '#fcf6e6', [0, 1.05, .1], [.34, .08, .3])
    }
    return shade(group)
  }, [column, selected, ingredient, passed, ready])

  return <group position={[xAt(column), 0, -1.15]} onClick={selected && !cooking ? onStation : undefined}>
    <primitive object={model} />
    {selected && <mesh position={[0, .066, .36]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.77, 1.62]} /><meshBasicMaterial color="#f9c871" transparent opacity={.56} />
    </mesh>}
    {column === 4 && cooking && <Steam />}
  </group>
}

function Steam() {
  const steam = useRef()
  useFrame(({ clock }) => {
    steam.current.children.forEach((puff, i) => {
      const t = (clock.elapsedTime * .8 + i / 3) % 1
      puff.position.set(Math.sin(t * 4 + i) * .19, 1.54 + t * .62, 0)
      puff.scale.setScalar(.06 + t * .15)
      puff.material.opacity = (1 - t) * .66
    })
  })
  return <group ref={steam}>{[0, 1, 2].map(i => <mesh key={i}>
    <sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#fff6dd" transparent depthWrite={false} />
  </mesh>)}</group>
}

function ChefModel({ player, column, held, ingredient, reduced }) {
  const chef = useRef()
  const model = useMemo(() => {
    const group = characterModel('Chef', { dress: player ? salmon : mint, skin: '#d8956d', hair: '#56372f' })
    drum(group, cream, [0, 1.46, 0], [.28, .25, .27])
    for (const x of [-.2, 0, .2]) ball(group, cream, [x, 1.66, 0], [.19, .18, .24])
    ball(group, '#fff7e7', [0, .45, .25], [.22, .28, .06])
    return shade(group)
  }, [player])
  const item = useMemo(() => {
    const group = new THREE.Group()
    if (held === 'soup') soup(group, ingredient, .48, .57, .44)
    if (held === 'veg') produce(group, ingredient, .48, .57, .44, .9)
    return group
  }, [held, ingredient])
  const target = xAt(column)
  const start = useRef([target, 0, player ? 1.14 : .36])
  useFrame(({ clock }, delta) => {
    const mesh = chef.current
    const moving = Math.abs(mesh.position.x - target) > .035 && !reduced
    mesh.position.x = moving ? THREE.MathUtils.damp(mesh.position.x, target, 9, delta) : target
    mesh.position.y = moving ? Math.abs(Math.sin(clock.elapsedTime * 21)) * .15 : 0
    mesh.rotation.z = moving ? Math.sin(clock.elapsedTime * 21) * .07 : 0
  })
  return <group ref={chef} position={start.current} scale={.88}>
    <primitive object={model} /><primitive object={item} />
  </group>
}

function CameraFit() {
  const { camera, size } = useThree()
  const zoom = Math.min(size.width / 11.2, size.height / 6.55)
  if (camera.zoom !== zoom) {
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  }
  return null
}

export class RestoSceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function RestoScene({ active, ingredient, step, cooking, positions, fallback, onStation }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="resto-scene">
    <Canvas shadows orthographic camera={{ position: [0, 10, 12], zoom: 45, near: .1, far: 60 }}
      dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: 'low-power' }} fallback={fallback}>
      <color attach="background" args={['#edbb9e']} />
      <hemisphereLight args={['#fff7e7', '#ccafa1', 1.32]} />
      <directionalLight castShadow position={[-3, 8, 4]} color="#fff1dc" intensity={2.1}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7}
        shadow-camera-top={6} shadow-camera-bottom={-6} shadow-normalBias={.035} />
      <CameraFit />
      <Kitchen active={active} ingredient={ingredient} passed={step === 3} cooking={cooking && !reduced}
        ready={step === 5 && !cooking} onStation={cooking ? undefined : onStation} />
      <ChefModel player={0} column={positions[0]} ingredient={ingredient} reduced={reduced}
        held={step === 1 || step === 2 ? 'veg' : null} />
      <ChefModel player={1} column={positions[1]} ingredient={ingredient} reduced={reduced}
        held={step === 4 ? 'veg' : step === 5 && !cooking ? 'soup' : null} />
    </Canvas>
  </div>
}
