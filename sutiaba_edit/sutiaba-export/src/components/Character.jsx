import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'
import { getToonGradientMap } from '../utils/toon'

const grad = getToonGradientMap()
const SPEED = 4.5
const ACCEL_LAMBDA = 9
const TURN_LAMBDA = 14

function shortestDelta(from, to) {
  return THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI
}

function Hair({ scale = 1 }) {
  const spikes = [
    [-0.22, 0.17, 0.02, -0.35, 0.15, -0.1],
    [0, 0.24, 0.02, 0, 0.05, 0],
    [0.22, 0.17, 0.02, 0.35, 0.15, 0.1],
    [-0.18, 0.02, 0.13, -0.35, 0.05, 0.25],
    [0.18, 0.02, 0.13, 0.35, 0.05, -0.25],
    [-0.12, 0.26, -0.08, -0.25, 0.2, -0.2],
    [0.12, 0.26, -0.08, 0.25, 0.2, 0.2],
  ]
  return (
    <group scale={scale}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <sphereGeometry args={[0.27, 16, 12]} />
        <meshToonMaterial color="#17171b" gradientMap={grad} />
      </mesh>
      {spikes.map((s, i) => (
        <mesh key={i} position={s.slice(0, 3)} rotation={[s[3], s[4], s[5]]} castShadow>
          <coneGeometry args={[0.13, 0.34, 6]} />
          <meshToonMaterial color="#111116" gradientMap={grad} />
        </mesh>
      ))}
    </group>
  )
}

function Shoe({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <capsuleGeometry args={[0.11, 0.22, 5, 10]} />
        <meshToonMaterial color="#f8f8f3" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.01, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.065, 0.018, 6, 14]} />
        <meshToonMaterial color="#4baf55" gradientMap={grad} />
      </mesh>
      <mesh position={[0, -0.01, 0.14]} scale={[1, 0.35, 0.45]}>
        <boxGeometry args={[0.18, 0.06, 0.06]} />
        <meshToonMaterial color="#4baf55" gradientMap={grad} />
      </mesh>
    </group>
  )
}

export default function Character({ stateRef, mobileControlsRef, paused }) {
  const group = useRef()
  const body = useRef()
  const leftArm = useRef()
  const rightArm = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const { camera } = useThree()
  const [, getKeys] = useKeyboardControls()
  const velocity = useRef(new THREE.Vector3())
  const targetVelocity = useRef(new THREE.Vector3())
  const walkCycle = useRef(0)
  const facing = useRef(0)
  const camForward = useRef(new THREE.Vector3())
  const camRight = useRef(new THREE.Vector3())
  const moveDir = useRef(new THREE.Vector3())

  useFrame((state, delta) => {
    if (!group.current) return
    const keys = getKeys()
    const touch = mobileControlsRef?.current || {}
    const keyboardForward = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0)
    const keyboardRight = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
    const hasKeyboardInput = keyboardForward !== 0 || keyboardRight !== 0
    const stickX = touch.x || 0
    const stickY = touch.y || 0
    const stickLength = Math.min(1, Math.hypot(stickX, stickY))
    const deadZone = 0.12
    const stickStrength = stickLength > deadZone
      ? (stickLength - deadZone) / (1 - deadZone)
      : 0
    const stickScale = stickLength > 0 ? stickStrength / stickLength : 0
    const axisForward = paused ? 0 : hasKeyboardInput ? keyboardForward : stickY * stickScale
    const axisRight = paused ? 0 : hasKeyboardInput ? keyboardRight : stickX * stickScale

    camera.getWorldDirection(camForward.current)
    camForward.current.y = 0
    if (camForward.current.lengthSq() < 1e-6) camForward.current.set(0, 0, -1)
    camForward.current.normalize()
    camRight.current.set(-camForward.current.z, 0, camForward.current.x)

    moveDir.current.set(0, 0, 0)
    if (axisForward || axisRight) {
      moveDir.current.addScaledVector(camForward.current, axisForward).addScaledVector(camRight.current, axisRight)
      if (moveDir.current.lengthSq() > 1) moveDir.current.normalize()
    }

    const isMoving = moveDir.current.lengthSq() > 0.0001
    targetVelocity.current.copy(moveDir.current).multiplyScalar(SPEED)
    velocity.current.x = THREE.MathUtils.damp(velocity.current.x, targetVelocity.current.x, ACCEL_LAMBDA, delta)
    velocity.current.z = THREE.MathUtils.damp(velocity.current.z, targetVelocity.current.z, ACCEL_LAMBDA, delta)

    if (isMoving) {
      const targetAngle = Math.atan2(moveDir.current.x, moveDir.current.z)
      facing.current += THREE.MathUtils.damp(0, shortestDelta(facing.current, targetAngle), TURN_LAMBDA, delta)
      group.current.rotation.y = facing.current
    }

    const speedRatio = THREE.MathUtils.clamp(velocity.current.length() / SPEED, 0, 1)
    if (speedRatio > 0.02) {
      walkCycle.current += delta * 10 * (0.4 + speedRatio * 0.6)
      const swing = Math.sin(walkCycle.current) * 0.5 * speedRatio
      leftArm.current.rotation.x = swing
      rightArm.current.rotation.x = -swing
      leftLeg.current.rotation.x = -swing * 0.8
      rightLeg.current.rotation.x = swing * 0.8
      body.current.position.y = 0.98 + Math.abs(Math.sin(walkCycle.current)) * 0.045 * speedRatio
    } else {
      leftArm.current.rotation.x = THREE.MathUtils.damp(leftArm.current.rotation.x, 0, 8, delta)
      rightArm.current.rotation.x = THREE.MathUtils.damp(rightArm.current.rotation.x, 0, 8, delta)
      leftLeg.current.rotation.x = THREE.MathUtils.damp(leftLeg.current.rotation.x, 0, 8, delta)
      rightLeg.current.rotation.x = THREE.MathUtils.damp(rightLeg.current.rotation.x, 0, 8, delta)
      body.current.position.y = THREE.MathUtils.damp(body.current.position.y, 0.98, 8, delta)
    }

    group.current.position.x += velocity.current.x * delta
    group.current.position.z += velocity.current.z * delta
    group.current.position.x = THREE.MathUtils.clamp(group.current.position.x, -30, 30)
    group.current.position.z = THREE.MathUtils.clamp(group.current.position.z, -35, 20)

    if (stateRef) {
      stateRef.current.position.copy(group.current.position)
      stateRef.current.angle = facing.current
      stateRef.current.moving = isMoving
    }
  })

  return (
    <group ref={group} position={[0, 0, 12]}>
      <group ref={body} position={[0, 0.98, 0]}>
        {/* Torso: white shirt, rounded and proportioned like the supplied character */}
        <mesh castShadow>
          <capsuleGeometry args={[0.27, 0.43, 6, 14]} />
          <meshToonMaterial color="#f7f7f2" gradientMap={grad} />
        </mesh>
        {/* Green circular shirt emblem */}
        <mesh position={[0, 0.02, 0.265]} rotation={[0, 0, 0]}>
          <ringGeometry args={[0.095, 0.145, 32]} />
          <meshToonMaterial color="#2f8f4a" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.02, 0.266]}>
          <circleGeometry args={[0.065, 32]} />
          <meshToonMaterial color="#91ad70" gradientMap={grad} />
        </mesh>

        {/* Head and face */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <sphereGeometry args={[0.29, 24, 20]} />
          <meshToonMaterial color="#d99a6c" gradientMap={grad} />
        </mesh>
        <Hair scale={1.03} position={[0, 0.75, -0.02]} />
        {/* Face details are kept subtle because the gameplay camera normally sits behind the avatar. */}
        <group position={[0, 0.59, 0.265]}>
          <mesh position={[-0.105, 0.015, 0]}>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshBasicMaterial color="#161616" />
          </mesh>
          <mesh position={[0.105, 0.015, 0]}>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshBasicMaterial color="#161616" />
          </mesh>
          <mesh position={[0, -0.085, 0]} scale={[0.7, 0.35, 0.2]}>
            <sphereGeometry args={[0.055, 12, 8]} />
            <meshToonMaterial color="#8e493e" gradientMap={grad} />
          </mesh>
        </group>

        <group ref={leftArm} position={[-0.34, 0.04, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.29, 5, 10]} />
            <meshToonMaterial color="#d99a6c" gradientMap={grad} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.34, 0.04, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.29, 5, 10]} />
            <meshToonMaterial color="#d99a6c" gradientMap={grad} />
          </mesh>
        </group>
      </group>

      {/* Blue jeans */}
      <group ref={leftLeg} position={[-0.125, 0.38, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.38, 5, 10]} />
          <meshToonMaterial color="#24528c" gradientMap={grad} />
        </mesh>
        <Shoe position={[0, -0.53, 0.055]} />
      </group>
      <group ref={rightLeg} position={[0.125, 0.38, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.38, 5, 10]} />
          <meshToonMaterial color="#24528c" gradientMap={grad} />
        </mesh>
        <Shoe position={[0, -0.53, 0.055]} />
      </group>
    </group>
  )
}
