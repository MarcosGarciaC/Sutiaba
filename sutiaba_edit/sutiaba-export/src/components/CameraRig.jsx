import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Third-person "over the shoulder" camera.
// - Always settles behind the character while it is walking.
// - Free-look with mouse drag / zoom with the wheel while idle.
export default function CameraRig({ playerRef, mobileControlsRef }) {
  const { camera, gl } = useThree()

  const yawOffset = useRef(0)
  const mobileYaw = useRef(null)
  const isMobile = useRef(false)
  const pitch = useRef(0.36)
  const distance = useRef(8.5)
  const dragging = useRef(false)
  const last = useRef({ x: 0, y: 0 })
  const currentPos = useRef(new THREE.Vector3())
  const currentLook = useRef(new THREE.Vector3())
  const initialized = useRef(false)

  useEffect(() => {
    const dom = gl.domElement
    const mediaQuery = window.matchMedia('(max-width: 700px), (pointer: coarse)')
    isMobile.current = mediaQuery.matches

    const onDown = (e) => {
      if (e.pointerType === 'touch' && !isMobile.current) return
      dragging.current = true
      last.current = { x: e.clientX, y: e.clientY }
      if (isMobile.current && mobileYaw.current === null) {
        mobileYaw.current = playerRef.current.angle + Math.PI + yawOffset.current
      }
    }
    const onUp = () => {
      dragging.current = false
    }
    const onMove = (e) => {
      if (!dragging.current) return
      const dx = e.clientX - last.current.x
      const dy = e.clientY - last.current.y
      last.current = { x: e.clientX, y: e.clientY }
      yawOffset.current -= dx * 0.006
      if (isMobile.current) mobileYaw.current -= dx * 0.006
      pitch.current = THREE.MathUtils.clamp(pitch.current + dy * 0.005, 0.12, 1.3)
    }
    const onWheel = (e) => {
      distance.current = THREE.MathUtils.clamp(distance.current + e.deltaY * 0.01, 3.5, 16)
    }

    dom.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('pointermove', onMove)
    dom.addEventListener('wheel', onWheel, { passive: true })

    return () => {
      dom.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('pointermove', onMove)
      dom.removeEventListener('wheel', onWheel)
    }
  }, [gl, playerRef])

  useFrame((_, delta) => {
    const p = playerRef.current
    if (!p) return

    if (isMobile.current) {
      if (mobileYaw.current === null) {
        mobileYaw.current = p.angle + Math.PI + yawOffset.current
      }
      yawOffset.current = mobileYaw.current - (p.angle + Math.PI)
    } else if (p.moving && !dragging.current) {
      // On desktop, gently settle the camera behind the walking character.
      yawOffset.current = THREE.MathUtils.lerp(yawOffset.current, 0, Math.min(1, delta * 4))
    }

    const camAngle = p.angle + Math.PI + yawOffset.current
    const horizontal = Math.cos(pitch.current) * distance.current
    const height = Math.sin(pitch.current) * distance.current

    const pivot = new THREE.Vector3(p.position.x, p.position.y + 1.3, p.position.z)
    const desired = new THREE.Vector3(
      pivot.x + Math.sin(camAngle) * horizontal,
      pivot.y + height,
      pivot.z + Math.cos(camAngle) * horizontal
    )

    if (!initialized.current) {
      currentPos.current.copy(desired)
      currentLook.current.copy(pivot)
      initialized.current = true
    } else {
      currentPos.current.lerp(desired, Math.min(1, delta * 6))
      currentLook.current.lerp(pivot, Math.min(1, delta * 9))
    }

    camera.position.copy(currentPos.current)
    camera.lookAt(currentLook.current)
  })

  return null
}
