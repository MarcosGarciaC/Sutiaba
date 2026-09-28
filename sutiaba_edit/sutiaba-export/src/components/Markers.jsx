import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { places } from '../data/places'

function Marker({ place, isVisited, isNearby, onSelect }) {
  const ring = useRef()

  useFrame((state) => {
    if (ring.current) {
      const pulse = isNearby ? 1 + Math.sin(state.clock.elapsedTime * 6) * 0.12 : 1
      ring.current.scale.setScalar(pulse)
      ring.current.visible = isNearby
    }
  })

  return (
    <group position={place.position}>
      {/* Big invisible hit area so the marker is easy to click from any camera angle */}
      <mesh
        position={[0, 3.5, 0]}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(place.id)
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'default')}
      >
        <sphereGeometry args={[0.95, 12, 12]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Visible pin sphere */}
      <mesh position={[0, 3.5, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshStandardMaterial
          color={isVisited ? '#22c55e' : '#0f766e'}
          emissive={isVisited ? '#15803d' : '#134e4a'}
          emissiveIntensity={isNearby ? 0.9 : 0.4}
        />
      </mesh>

      {/* Ground ring, glows when the player is close enough to interact */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.1, 1.4, 32]} />
        <meshBasicMaterial color="#ffd23f" transparent opacity={0.85} />
      </mesh>

      {/* Stem */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 2, 8]} />
        <meshStandardMaterial color={isVisited ? '#16a34a' : '#134e4a'} />
      </mesh>

      {/* Label */}
      <Html position={[0, 4.3, 0]} center distanceFactor={18}>
        <div className={`marker-label ${isVisited ? 'visited' : ''} ${isNearby ? 'nearby' : ''}`}>
          📍 {place.title}
        </div>
      </Html>
    </group>
  )
}

export default function Markers({ visited, onSelect, nearbyId }) {
  return (
    <>
      {Object.values(places).map((place) => (
        <Marker
          key={place.id}
          place={place}
          isVisited={visited.has(place.id)}
          isNearby={nearbyId === place.id}
          onSelect={onSelect}
        />
      ))}
    </>
  )
}
