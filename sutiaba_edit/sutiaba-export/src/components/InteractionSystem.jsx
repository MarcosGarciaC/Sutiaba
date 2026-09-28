import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { places } from '../data/places'

const RANGE = 4.5

export default function InteractionSystem({ playerRef, onNearbyChange }) {
  const current = useRef(null)

  useFrame(() => {
    const p = playerRef.current
    if (!p) return
    const pos = p.position

    let closestId = null
    let closestDist = Infinity

    for (const place of Object.values(places)) {
      const [px, , pz] = place.position
      const dx = pos.x - px
      const dz = pos.z - pz
      const d = Math.sqrt(dx * dx + dz * dz)
      if (d < RANGE && d < closestDist) {
        closestDist = d
        closestId = place.id
      }
    }

    if (closestId !== current.current) {
      current.current = closestId
      onNearbyChange(closestId)
    }
  })

  return null
}
