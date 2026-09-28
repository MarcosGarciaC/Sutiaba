import { useState, useCallback, useRef, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { KeyboardControls, Sky, ContactShadows } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, HueSaturation, ToneMapping } from '@react-three/postprocessing'
import * as THREE from 'three'
import World from './components/World'
import Character from './components/Character'
import Markers from './components/Markers'
import CameraRig from './components/CameraRig'
import InteractionSystem from './components/InteractionSystem'
import PlanetMinimap from './components/PlanetMinimap'
import UI from './components/UI'
import { places } from './data/places'

const keyMap = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
]

function LoadingScreen() {
  return (
    <div className="loading">
      <div className="spinner" />
      <h2 style={{ marginTop: 20 }}>SUTIABA VIVA</h2>
      <p>Cargando mundo 3D...</p>
    </div>
  )
}

export default function App() {
  const [visited, setVisited] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('sutiaba-3d-visited') || '[]'))
    } catch {
      return new Set()
    }
  })
  const [currentPlace, setCurrentPlace] = useState(null)
  const [panel, setPanel] = useState(null)
  const [toast, setToast] = useState(null)
  const [ready, setReady] = useState(false)
  const [nearbyPlace, setNearbyPlace] = useState(null)

  // Shared, ref-based player state so the camera / minimap / interaction
  // system can read the character's transform every frame without
  // triggering React re-renders.
  const playerRef = useRef({ position: new THREE.Vector3(0, 0, 12), angle: 0, moving: false })
  const mobileControlsRef = useRef({ forward: false, backward: false, left: false, right: false })
  const nearbyRef = useRef(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }, [])

  const openPlace = useCallback((id) => {
    setPanel(null)
    setCurrentPlace(id)
  }, [])

  const markVisited = useCallback(() => {
    if (!currentPlace || visited.has(currentPlace)) return
    const next = new Set(visited)
    next.add(currentPlace)
    setVisited(next)
    localStorage.setItem('sutiaba-3d-visited', JSON.stringify([...next]))
    showToast(`¡${places[currentPlace].title} visitado! (${next.size}/7)`)
    if (next.size === 7) {
      setTimeout(() => showToast('🎉 ¡Has completado el Mapa de la Memoria!'), 1300)
    }
  }, [currentPlace, visited, showToast])

  const openPanel = useCallback((name) => {
    setCurrentPlace(null)
    setPanel((prev) => (prev === name ? null : name))
  }, [])

  const closeAll = useCallback(() => {
    setCurrentPlace(null)
    setPanel(null)
  }, [])

  const handleNearbyChange = useCallback((id) => {
    nearbyRef.current = id
    setNearbyPlace(id)
  }, [])

  const uiBusy = !!(panel || currentPlace)

  // "E" to interact with whatever place marker the character is standing near.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && nearbyRef.current && !uiBusy) {
        openPlace(nearbyRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [uiBusy, openPlace])

  return (
    <>
      {!ready && <LoadingScreen />}

      <KeyboardControls map={keyMap}>
        <Canvas
          shadows
          camera={{ position: [8, 10, 18], fov: 52, near: 0.1, far: 220 }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.28
            setTimeout(() => setReady(true), 600)
          }}
          style={{ position: 'fixed', inset: 0, touchAction: 'none' }}
        >
          {/* Warmer, softer "storybook" palette instead of a flat sky blue */}
          <color attach="background" args={['#bfe4f0']} />
          <fog attach="fog" args={['#d7ecf2', 42, 95]} />

          <ambientLight intensity={0.65} color="#fff2df" />
          <directionalLight
            castShadow
            position={[22, 28, 14]}
            intensity={1.6}
            color="#fff1d6"
            shadow-mapSize={[2048, 2048]}
            shadow-camera-far={80}
            shadow-camera-left={-40}
            shadow-camera-right={40}
            shadow-camera-top={40}
            shadow-camera-bottom={-40}
            shadow-bias={-0.0004}
          />
          {/* Cool fill light from the opposite side so shadowed faces never go dead flat */}
          <directionalLight position={[-16, 10, -18]} intensity={0.35} color="#9fd0ff" />
          <hemisphereLight args={['#bfe4f0', '#3d6b4f', 0.45]} />

          <Sky sunPosition={[100, 35, 40]} turbidity={4} rayleigh={1.4} mieCoefficient={0.008} mieDirectionalG={0.85} />

          <Suspense fallback={null}>
            <World nearbyPlace={nearbyPlace} onSelectPlace={openPlace} />
            <Character stateRef={playerRef} mobileControlsRef={mobileControlsRef} paused={uiBusy} />
            <Markers visited={visited} onSelect={openPlace} nearbyId={nearbyPlace} />
            <InteractionSystem playerRef={playerRef} onNearbyChange={handleNearbyChange} />
            <ContactShadows
              position={[0, 0.01, 0]}
              opacity={0.45}
              scale={60}
              blur={2.2}
              far={20}
            />
          </Suspense>

          <CameraRig playerRef={playerRef} />

          <EffectComposer disableNormalPass multisampling={0}>
            <Bloom luminanceThreshold={0.65} luminanceSmoothing={0.3} intensity={0.35} mipmapBlur />
            <HueSaturation saturation={0.12} />
            <Vignette eskil={false} offset={0.15} darkness={0.5} />
            <ToneMapping />
          </EffectComposer>
        </Canvas>
      </KeyboardControls>

      {ready && (
        <PlanetMinimap
          playerRef={playerRef}
          visited={visited}
          onOpen={() => openPanel('mapa')}
        />
      )}

      {ready && (
        <UI
          visited={visited}
          currentPlace={currentPlace}
          panel={panel}
          toast={toast}
          nearbyPlace={nearbyPlace}
          onOpenPlace={openPlace}
          onMarkVisited={markVisited}
          onOpenPanel={openPanel}
          onClose={closeAll}
          mobileControlsRef={mobileControlsRef}
        />
      )}
    </>
  )
}
