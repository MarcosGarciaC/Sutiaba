import { useRef } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import World from './World'
import { places } from '../data/places'

// Very wide FOV top-down camera: at this angle a flat world reads like the
// curved surface of a small planet seen from just above it.
function TopDownTracker({ playerRef }) {
  const { camera } = useThree()
  useFrame(() => {
    const p = playerRef.current
    if (!p) return
    camera.up.set(0, 0, -1)
    camera.position.set(p.position.x, 34, p.position.z)
    camera.lookAt(p.position.x, 0, p.position.z)
  })
  return null
}

function PlayerBlip({ playerRef }) {
  const ref = useRef()
  useFrame(() => {
    const p = playerRef.current
    if (!ref.current || !p) return
    ref.current.position.set(p.position.x, 2.4, p.position.z)
    ref.current.rotation.y = p.angle
  })
  return (
    <group ref={ref}>
      <mesh position={[0, 0, 1]}>
        <coneGeometry args={[1, 2.6, 4]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
    </group>
  )
}

function MiniMarkers({ visited }) {
  return (
    <>
      {Object.values(places).map((pl) => (
        <mesh key={pl.id} position={[pl.position[0], 2, pl.position[2]]}>
          <sphereGeometry args={[1.1, 10, 10]} />
          <meshBasicMaterial color={visited.has(pl.id) ? '#22c55e' : '#f97316'} />
        </mesh>
      ))}
    </>
  )
}

export default function PlanetMinimap({ playerRef, visited, onOpen }) {
  return (
    <div className="planet-minimap" onClick={onOpen} title="Ver mapa">
      <Canvas
        gl={{ antialias: true }}
        dpr={[1, 1.5]}
        camera={{ fov: 128, near: 1, far: 250, position: [0, 34, 0] }}
      >
        <color attach="background" args={['#8fd8ea']} />
        <ambientLight intensity={1.1} />
        <directionalLight position={[15, 25, 10]} intensity={0.9} />
        <TopDownTracker playerRef={playerRef} />
        <World />
        <MiniMarkers visited={visited} />
        <PlayerBlip playerRef={playerRef} />
      </Canvas>
      <div className="planet-minimap-ring" />
      <span className="planet-minimap-label">🌎 Mapa</span>
    </div>
  )
}
