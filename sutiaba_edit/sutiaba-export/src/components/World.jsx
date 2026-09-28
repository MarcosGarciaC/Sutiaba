import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Sparkles, Html, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { getToonGradientMap } from '../utils/toon'
import { grassTexture, plazaStoneTexture, pathTexture, waterTexture } from '../utils/textures'

const grad = getToonGradientMap()

// ---------- small reusable painted-look pieces ----------

function Bush({ position, scale = 1, color = '#4d8a4a' }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
        <icosahedronGeometry args={[0.45, 1]} />
        <meshToonMaterial color={color} gradientMap={grad} />
      </mesh>
      <mesh castShadow position={[0.3, 0.25, 0.15]}>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshToonMaterial color={color} gradientMap={grad} />
      </mesh>
      <mesh castShadow position={[-0.28, 0.22, -0.1]}>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshToonMaterial color={color} gradientMap={grad} />
      </mesh>
    </group>
  )
}

function Flowers({ position, colors = ['#ff8fb3', '#ffd23f', '#ffffff'] }) {
  const stems = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        x: (Math.random() - 0.5) * 0.9,
        z: (Math.random() - 0.5) * 0.9,
        c: colors[i % colors.length],
        h: 0.18 + Math.random() * 0.1,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )
  return (
    <group position={position}>
      {stems.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h / 2, 0]}>
            <cylinderGeometry args={[0.015, 0.015, s.h, 5]} />
            <meshToonMaterial color="#3f7a3d" gradientMap={grad} />
          </mesh>
          <mesh position={[0, s.h, 0]} castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshToonMaterial color={s.c} gradientMap={grad} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Rock({ position, scale = 1 }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow rotation={[0.3, Math.random() * Math.PI, 0.1]}>
      <dodecahedronGeometry args={[0.4, 0]} />
      <meshToonMaterial color="#8a897f" gradientMap={grad} />
    </mesh>
  )
}

function Building({ position, size = [2, 2, 2], color = '#e6c29f', roofColor = '#b84a3a', rotationY = 0, accent = '#f2d9b6' }) {
  const [w, h, d] = size
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Plaster walls with a small base so buildings feel less like blocks */}
      <RoundedBox args={[w, h, d]} radius={0.12} smoothness={4} castShadow receiveShadow position={[0, h / 2, 0]}>
        <meshToonMaterial color={color} gradientMap={grad} />
      </RoundedBox>
      <mesh position={[0, 0.16, d / 2 + 0.012]} receiveShadow>
        <boxGeometry args={[w * 0.94, 0.24, 0.035]} />
        <meshToonMaterial color={accent} gradientMap={grad} />
      </mesh>
      {/* Door with frame and small step */}
      <mesh position={[0, 0.62, d / 2 + 0.025]}>
        <planeGeometry args={[0.62, 1.24]} />
        <meshToonMaterial color="#68442b" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.62, d / 2 + 0.04]}>
        <planeGeometry args={[0.48, 1.08]} />
        <meshToonMaterial color="#8b5a36" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.05, d / 2 + 0.08]}>
        <boxGeometry args={[0.9, 0.1, 0.45]} />
        <meshToonMaterial color="#b9a38b" gradientMap={grad} />
      </mesh>
      {/* Windows with frames, shutters and flower boxes */}
      {[-w * 0.28, w * 0.28].map((x, i) => (
        <group key={i} position={[x, h * 0.62, d / 2 + 0.025]}>
          <mesh>
            <planeGeometry args={[0.58, 0.58]} />
            <meshToonMaterial color="#ead8bc" gradientMap={grad} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.38, 0.38]} />
            <meshToonMaterial color="#73b9c9" gradientMap={grad} emissive="#bdefff" emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, -0.34, 0.03]}>
            <boxGeometry args={[0.72, 0.1, 0.16]} />
            <meshToonMaterial color="#7d5538" gradientMap={grad} />
          </mesh>
          <Flowers position={[0, -0.28, 0.12]} />
        </group>
      ))}
      {/* Terracotta tiled roof: two layers for a more finished silhouette */}
      <mesh castShadow position={[0, h + 0.48, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[Math.max(w, d) * 0.82, 1.05, 4]} />
        <meshToonMaterial color={roofColor} gradientMap={grad} />
      </mesh>
      <mesh castShadow position={[0, h + 0.58, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.78, 0.72, 0.78]}>
        <coneGeometry args={[Math.max(w, d) * 0.82, 0.9, 4]} />
        <meshToonMaterial color="#d36a4d" gradientMap={grad} />
      </mesh>
      {/* Roof ridge */}
      <mesh position={[0, h + 0.95, 0]}>
        <boxGeometry args={[Math.max(w, d) * 0.75, 0.12, 0.12]} />
        <meshToonMaterial color="#8e3c32" gradientMap={grad} />
      </mesh>
    </group>
  )
}

function StreetLamp({ position }) {
  const glow = useRef()
  useFrame((state) => { if (glow.current) glow.current.intensity = 0.45 + Math.sin(state.clock.elapsedTime * 2) * 0.08 })
  return (
    <group position={position}>
      <mesh castShadow position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.045, 0.065, 2.9, 8]} />
        <meshStandardMaterial color="#24333b" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 2.85, 0]}>
        <torusGeometry args={[0.28, 0.035, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#24333b" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 2.75, 0]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#fff0b0" emissive="#ffd66b" emissiveIntensity={1.4} />
      </mesh>
      <pointLight ref={glow} position={[0, 2.7, 0]} color="#ffd98a" distance={5} intensity={0.45} />
    </group>
  )
}

function Bench({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 0.65, 0]}><boxGeometry args={[1.8, 0.18, 0.5]} /><meshToonMaterial color="#8a5738" gradientMap={grad} /></mesh>
      <mesh castShadow position={[0, 0.95, -0.18]}><boxGeometry args={[1.8, 0.75, 0.14]} /><meshToonMaterial color="#9a623d" gradientMap={grad} /></mesh>
      {[-0.65, 0.65].map((x) => <mesh key={x} castShadow position={[x, 0.32, 0]}><boxGeometry args={[0.12, 0.65, 0.12]} /><meshStandardMaterial color="#33383b" /></mesh>)}
    </group>
  )
}

function PalmTree({ position, scale = 1 }) {
  const leaves = useRef()
  useFrame((state) => {
    if (leaves.current) {
      leaves.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.08
      leaves.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.6 + position[2]) * 0.05
    }
  })

  return (
    <group position={position} scale={scale}>
      {/* Slightly curved trunk, built from stacked, offset segments */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} castShadow position={[Math.sin(i * 0.5) * 0.15, 0.4 + i * 0.75, 0]} rotation={[0, 0, 0.08 * i]}>
          <cylinderGeometry args={[0.16 - i * 0.02, 0.2 - i * 0.02, 0.85, 8]} />
          <meshToonMaterial color="#8B6914" gradientMap={grad} />
        </mesh>
      ))}
      {/* Leaves */}
      <group ref={leaves} position={[0.3, 3.4, 0]}>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <mesh
            key={i}
            castShadow
            rotation={[0.6, (angle * Math.PI) / 180, 0]}
            position={[
              Math.sin((angle * Math.PI) / 180) * 0.3,
              0,
              Math.cos((angle * Math.PI) / 180) * 0.3,
            ]}
          >
            <coneGeometry args={[0.38, 1.5, 5]} />
            <meshToonMaterial color="#2fa14a" gradientMap={grad} />
          </mesh>
        ))}
      </group>
      {/* Coconuts */}
      <mesh position={[0.3, 3.15, 0]} castShadow>
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshToonMaterial color="#5b3a1a" gradientMap={grad} />
      </mesh>
    </group>
  )
}

function Cathedral() {
  return (
    <group position={[0, 0, -28]}>
      {/* Main body */}
      <RoundedBox args={[14, 8, 8]} radius={0.1} smoothness={2} castShadow receiveShadow position={[0, 4, 0]}>
        <meshToonMaterial color="#f5f0e8" gradientMap={grad} />
      </RoundedBox>
      {/* Door arch */}
      <mesh position={[0, 1.6, 4.01]}>
        <planeGeometry args={[1.6, 3.2]} />
        <meshToonMaterial color="#3a2c22" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 3.15, 4.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.18, 8, 16, Math.PI]} />
        <meshToonMaterial color="#e0b84a" gradientMap={grad} />
      </mesh>
      {/* Windows row */}
      {[-4.5, -1.5, 1.5, 4.5].map((x, i) => (
        <mesh key={i} position={[x, 5, 4.01]}>
          <circleGeometry args={[0.45, 16]} />
          <meshToonMaterial color="#7cc3e8" gradientMap={grad} emissive="#fff0c2" emissiveIntensity={0.3} />
        </mesh>
      ))}
      {/* Front towers */}
      <RoundedBox args={[2.5, 6, 2.5]} radius={0.08} smoothness={2} castShadow position={[-5.5, 7, 3.5]}>
        <meshToonMaterial color="#f0ebe3" gradientMap={grad} />
      </RoundedBox>
      <RoundedBox args={[2.5, 6, 2.5]} radius={0.08} smoothness={2} castShadow position={[5.5, 7, 3.5]}>
        <meshToonMaterial color="#f0ebe3" gradientMap={grad} />
      </RoundedBox>
      {/* Domes on towers */}
      <mesh castShadow position={[-5.5, 10.5, 3.5]}>
        <sphereGeometry args={[1.3, 16, 16]} />
        <meshToonMaterial color="#e8e0d5" gradientMap={grad} />
      </mesh>
      <mesh castShadow position={[5.5, 10.5, 3.5]}>
        <sphereGeometry args={[1.3, 16, 16]} />
        <meshToonMaterial color="#e8e0d5" gradientMap={grad} />
      </mesh>
      {/* Central dome */}
      <mesh castShadow position={[0, 9, 0]}>
        <sphereGeometry args={[2.2, 20, 20]} />
        <meshToonMaterial color="#f5f0e8" gradientMap={grad} />
      </mesh>
      {/* Crosses */}
      {[[-5.5, 12, 3.5], [5.5, 12, 3.5], [0, 11.5, 0]].map((pos, i) => (
        <group key={i} position={pos}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 1.2, 0.12]} />
            <meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[0.6, 0.12, 0.12]} />
            <meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* Steps */}
      <mesh receiveShadow position={[0, 0.3, 5]}>
        <boxGeometry args={[10, 0.6, 3]} />
        <meshToonMaterial color="#d4cfc5" gradientMap={grad} />
      </mesh>
      <Flowers position={[-6, 0, 5.5]} />
      <Flowers position={[6, 0, 5.5]} />
    </group>
  )
}

function Church({ position }) {
  return (
    <group position={position}>
      <RoundedBox args={[5, 5, 4]} radius={0.08} smoothness={2} castShadow receiveShadow position={[0, 2.5, 0]}>
        <meshToonMaterial color="#f8f4ee" gradientMap={grad} />
      </RoundedBox>
      <mesh position={[0, 1.4, 2.01]}>
        <planeGeometry args={[1, 2]} />
        <meshToonMaterial color="#4a2c0a" gradientMap={grad} />
      </mesh>
      {/* Bell tower */}
      <RoundedBox args={[1.8, 3, 1.8]} radius={0.06} smoothness={2} castShadow position={[0, 5.5, 1.5]}>
        <meshToonMaterial color="#f0ebe3" gradientMap={grad} />
      </RoundedBox>
      {/* Bell */}
      <mesh position={[0, 5.1, 1.5]} castShadow>
        <coneGeometry args={[0.35, 0.5, 12]} />
        <meshStandardMaterial color="#d4a017" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 7.3, 1.5]}>
        <coneGeometry args={[1.2, 1.5, 4]} />
        <meshToonMaterial color="#c2410c" gradientMap={grad} />
      </mesh>
      {/* Cross */}
      <group position={[0, 8.3, 1.5]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.8, 0.1]} />
          <meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[0.4, 0.1, 0.1]} />
          <meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <Flowers position={[2.5, 0, 2.5]} />
    </group>
  )
}

function Limb({ position, rotation = [0, 0, 0], length = 0.5, radius = 0.13, color }) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <capsuleGeometry args={[radius, length, 4, 8]} />
      <meshToonMaterial color={color} gradientMap={grad} />
    </mesh>
  )
}

function Gigantona({ position = [1.5, 0, 1] }) {
  const group = useRef()
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.15
      group.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.05
    }
  })

  return (
    <group ref={group} position={position}>
      {/* Body / skirt */}
      <mesh castShadow position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.7, 1.1, 2.2, 16]} />
        <meshToonMaterial color="#c2410c" gradientMap={grad} />
      </mesh>
      {/* Skirt trim */}
      <mesh position={[0, 0.35, 0]}>
        <torusGeometry args={[1.08, 0.08, 8, 24]} />
        <meshToonMaterial color="#ffd23f" gradientMap={grad} />
      </mesh>
      {/* Torso */}
      <mesh castShadow position={[0, 2.8, 0]}>
        <capsuleGeometry args={[0.32, 0.6, 4, 10]} />
        <meshToonMaterial color="#f5d0a9" gradientMap={grad} />
      </mesh>
      {/* Head */}
      <mesh castShadow position={[0, 3.6, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshToonMaterial color="#e8b89a" gradientMap={grad} />
      </mesh>
      {/* Hair */}
      <mesh castShadow position={[0, 3.85, 0]}>
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshToonMaterial color="#4a2c0a" gradientMap={grad} />
      </mesh>
      {/* Arms */}
      <Limb position={[-0.55, 2.7, 0]} rotation={[0, 0, 0.4]} length={0.6} color="#e8b89a" />
      <Limb position={[0.55, 2.7, 0]} rotation={[0, 0, -0.4]} length={0.6} color="#e8b89a" />
    </group>
  )
}

function Enano({ position = [3.2, 0, 1.5] }) {
  const group = useRef()
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.7 + 1) * 0.2
      group.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.04
    }
  })

  return (
    <group ref={group} position={position}>
      {/* Body */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <capsuleGeometry args={[0.28, 0.5, 4, 10]} />
        <meshToonMaterial color="#1e3a5f" gradientMap={grad} />
      </mesh>
      {/* Big head */}
      <mesh castShadow position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshToonMaterial color="#e8b89a" gradientMap={grad} />
      </mesh>
      {/* Hair */}
      <mesh castShadow position={[0, 1.7, -0.05]}>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshToonMaterial color="#2a1a0a" gradientMap={grad} />
      </mesh>
      {/* Legs */}
      <Limb position={[-0.15, 0.2, 0]} length={0.3} radius={0.09} color="#1e3a5f" />
      <Limb position={[0.15, 0.2, 0]} length={0.3} radius={0.09} color="#1e3a5f" />
    </group>
  )
}

// Colorful sawdust "alfombra" carpet — a nod to the Semana Santa place
function Carpet({ position = [8, 0.02, 9] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    const bands = ['#c2410c', '#f4b942', '#1fa08a', '#7c3aed', '#ff8fb3', '#f4b942']
    const bandW = canvas.width / bands.length
    bands.forEach((c, i) => {
      ctx.fillStyle = c
      ctx.fillRect(i * bandW, 0, bandW, canvas.height)
    })
    // scatter speckle to mimic sawdust grain
    for (let i = 0; i < 1400; i++) {
      ctx.globalAlpha = 0.15 + Math.random() * 0.2
      ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000'
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
    }
    ctx.globalAlpha = 1
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={[6, 3]} />
      <meshToonMaterial map={texture} gradientMap={grad} />
    </mesh>
  )
}

function Ocean() {
  const ref = useRef()
  const tex = useMemo(() => waterTexture(), [])
  useFrame((state) => {
    tex.offset.x = state.clock.elapsedTime * 0.015
    tex.offset.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.01
    if (ref.current) ref.current.position.y = -0.5 + Math.sin(state.clock.elapsedTime * 0.5) * 0.03
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, -45]} receiveShadow>
      <planeGeometry args={[100, 30]} />
      <meshToonMaterial map={tex} gradientMap={grad} transparent opacity={0.95} />
    </mesh>
  )
}

function Clouds() {
  const group = useRef()
  const puffs = useMemo(
    () =>
      Array.from({ length: 7 }, () => ({
        x: (Math.random() - 0.5) * 90,
        z: (Math.random() - 0.5) * 90,
        y: 20 + Math.random() * 8,
        s: 2.2 + Math.random() * 2.2,
        speed: 0.3 + Math.random() * 0.3,
      })),
    []
  )
  useFrame((state, delta) => {
    if (!group.current) return
    group.current.children.forEach((c, i) => {
      c.position.x += puffs[i].speed * delta
      if (c.position.x > 55) c.position.x = -55
    })
  })
  return (
    <group ref={group}>
      {puffs.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]} scale={p.s}>
          <mesh>
            <sphereGeometry args={[1, 10, 10]} />
            <meshToonMaterial color="#ffffff" gradientMap={grad} />
          </mesh>
          <mesh position={[0.9, -0.1, 0.2]} scale={0.7}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshToonMaterial color="#ffffff" gradientMap={grad} />
          </mesh>
          <mesh position={[-0.85, -0.15, -0.1]} scale={0.65}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshToonMaterial color="#ffffff" gradientMap={grad} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Ground() {
  const grass = useMemo(() => grassTexture(), [])
  const plaza = useMemo(() => plazaStoneTexture(), [])
  const path = useMemo(() => pathTexture(), [])
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, -2]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshToonMaterial map={grass} gradientMap={grad} />
      </mesh>
      {/* Raised plaza with a second inner ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.5]} receiveShadow>
        <circleGeometry args={[11, 48]} />
        <meshToonMaterial map={plaza} gradientMap={grad} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.5]} receiveShadow>
        <circleGeometry args={[7.8, 48]} />
        <meshToonMaterial color="#d9d0c4" gradientMap={grad} />
      </mesh>
      {/* Main stone avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 10]} receiveShadow>
        <planeGeometry args={[5.5, 28]} />
        <meshToonMaterial map={path} gradientMap={grad} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.55]} position={[-13, 0.035, -4]} receiveShadow>
        <planeGeometry args={[4, 24]} />
        <meshToonMaterial map={path} gradientMap={grad} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.55]} position={[14, 0.035, -6]} receiveShadow>
        <planeGeometry args={[4, 24]} />
        <meshToonMaterial map={path} gradientMap={grad} />
      </mesh>
      <Ocean />
    </>
  )
}



// ---------- 3D landmark showcases ----------
// Cada lugar tiene ahora un objeto 3D propio. Al tocarlo se abre la ficha
// con la fotografía real correspondiente.
function Landmark({ position, label, onSelect, children, radius = 3.2 }) {
  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect?.() }}>
      {children}
      <mesh position={[0, 2.2, 0]}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Billboard position={[0, 5.8, 0]}>
        <Html center distanceFactor={22}>
          <div className="landmark-label">📍 {label}<span>Tocar para ver ficha</span></div>
        </Html>
      </Billboard>
    </group>
  )
}

function MarketLandmark({ onSelect }) {
  return (
    <Landmark position={[22, 0, 6]} label="Mercado San Juan" onSelect={onSelect} radius={3.8}>
      <group position={[0, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[6.2, 0.7, 4.4]} />
          <meshToonMaterial color="#d7b98b" gradientMap={grad} />
        </mesh>
        <mesh castShadow position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[4.5, 2.0, 4]} />
          <meshToonMaterial color="#3f8f78" gradientMap={grad} />
        </mesh>
        <mesh castShadow position={[0, 2.25, 0]}>
          <boxGeometry args={[6.5, 0.18, 4.7]} />
          <meshToonMaterial color="#8d5a32" gradientMap={grad} />
        </mesh>
        {[-2.2, 0, 2.2].map((x, i) => (
          <group key={i} position={[x, 1.2, 2.0]}>
            <mesh castShadow><boxGeometry args={[1.7, 1.1, 0.65]} /><meshToonMaterial color={['#e85d4a','#f2b84b','#4d9b72'][i]} gradientMap={grad} /></mesh>
            <mesh position={[0, 0.7, 0]}><boxGeometry args={[1.9, 0.12, 0.78]} /><meshToonMaterial color="#f6d28a" gradientMap={grad} /></mesh>
          </group>
        ))}
        {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, 1.2, 0]}><boxGeometry args={[0.15, 2.3, 0.15]} /><meshStandardMaterial color="#5b3a25" /></mesh>)}
        <Html position={[0, 1.65, 2.25]} center distanceFactor={18}>
          <div className="landmark-sign">MERCADO<br/>SAN JUAN</div>
        </Html>
      </group>
    </Landmark>
  )
}

function CarpetLandmark({ onSelect }) {
  const tileColors = ['#7c3aed','#f4b942','#ef5b45','#2d9c6b','#f7f1df']
  return (
    <Landmark position={[10, 0.06, 10]} label="Semana Santa" onSelect={onSelect} radius={3.6}>
      <group rotation={[0, 0.12, 0]}>
        <mesh receiveShadow position={[0, 0.04, 0]}>
          <boxGeometry args={[7.2, 0.08, 3.8]} />
          <meshToonMaterial color="#6d4632" gradientMap={grad} />
        </mesh>
        {[-2.9,-1.45,0,1.45,2.9].map((x, i) => (
          <mesh key={i} receiveShadow position={[x, 0.1, 0]}>
            <boxGeometry args={[1.25, 0.06, 3.25]} />
            <meshToonMaterial color={tileColors[i]} gradientMap={grad} />
          </mesh>
        ))}
        {[-1.3, 0, 1.3].map((z, i) => (
          <mesh key={z} position={[0, 0.15, z]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.65, 0.04, 0.65]} />
            <meshToonMaterial color={i === 1 ? '#fff7d6' : '#f59e0b'} gradientMap={grad} />
          </mesh>
        ))}
        <Html position={[0, 0.32, 0]} center distanceFactor={16}>
          <div className="landmark-floor-label">✦ ALFOMBRA DE ASERRÍN ✦</div>
        </Html>
      </group>
    </Landmark>
  )
}

function CathedralLandmark({ onSelect }) {
  return (
    <Landmark position={[0, 0, -28]} label="Catedral de León" onSelect={onSelect} radius={6.5}>
      <group scale={1.05}>
        <mesh castShadow receiveShadow position={[0, 3.4, 0]}>
          <boxGeometry args={[11, 6.8, 5.2]} />
          <meshToonMaterial color="#f4efe5" gradientMap={grad} />
        </mesh>
        {[-4.2, 4.2].map((x) => (
          <group key={x} position={[x, 5.4, 0.7]}>
            <mesh castShadow><boxGeometry args={[2.2, 7.2, 2.2]} /><meshToonMaterial color="#eee8dc" gradientMap={grad} /></mesh>
            <mesh castShadow position={[0, 4.0, 0]}><sphereGeometry args={[1.15, 16, 8]} /><meshToonMaterial color="#e2dbcf" gradientMap={grad} /></mesh>
            <mesh castShadow position={[0, 5.2, 0]}><coneGeometry args={[1.45, 1.8, 4]} /><meshToonMaterial color="#ded5c7" gradientMap={grad} /></mesh>
            <mesh position={[0, 6.35, 0]}><boxGeometry args={[0.12, 0.9, 0.12]} /><meshStandardMaterial color="#d4a017" /></mesh>
          </group>
        ))}
        <mesh position={[0, 1.6, 2.65]}>
          <boxGeometry args={[1.8, 3.2, 0.18]} />
          <meshToonMaterial color="#5b3926" gradientMap={grad} />
        </mesh>
        <mesh castShadow position={[0, 7.0, 0.1]}><sphereGeometry args={[2.0, 16, 8]} /><meshToonMaterial color="#e8e1d7" gradientMap={grad} /></mesh>
        <mesh position={[0, 8.5, 0.1]}><boxGeometry args={[0.14, 0.9, 0.14]} /><meshStandardMaterial color="#d4a017" /></mesh>
      </group>
    </Landmark>
  )
}

function ChurchLandmark({ onSelect }) {
  return (
    <Landmark position={[16, 0, -12]} label="Iglesia San Juan Bautista" onSelect={onSelect} radius={3.8}>
      <group>
        <mesh castShadow receiveShadow position={[0, 2.2, 0]}><boxGeometry args={[5.6, 4.4, 4.0]} /><meshToonMaterial color="#f3eee4" gradientMap={grad} /></mesh>
        <mesh castShadow position={[0, 5.1, 0]}><coneGeometry args={[3.1, 2.2, 4]} /><meshToonMaterial color="#c84d35" gradientMap={grad} /></mesh>
        <mesh castShadow position={[-2.0, 4.8, 0.3]}><boxGeometry args={[1.5, 6.0, 1.7]} /><meshToonMaterial color="#efe9df" gradientMap={grad} /></mesh>
        <mesh castShadow position={[2.0, 4.8, 0.3]}><boxGeometry args={[1.5, 6.0, 1.7]} /><meshToonMaterial color="#efe9df" gradientMap={grad} /></mesh>
        <mesh position={[0, 1.4, 2.05]}><boxGeometry args={[1.1, 2.0, 0.15]} /><meshToonMaterial color="#573a29" gradientMap={grad} /></mesh>
        <mesh position={[0, 3.7, 2.05]}><circleGeometry args={[0.55, 16]} /><meshToonMaterial color="#e8b83f" gradientMap={grad} /></mesh>
        <mesh position={[0, 7.8, 0.3]}><boxGeometry args={[0.12, 0.8, 0.12]} /><meshStandardMaterial color="#d4a017" /></mesh>
      </group>
    </Landmark>
  )
}

function SutiabaLandmark({ onSelect }) {
  return (
    <Landmark position={[-18, 0, -8]} label="Sutiaba" onSelect={onSelect} radius={3.4}>
      <group>
        <mesh castShadow position={[0, 1.5, 0]}><boxGeometry args={[6.2, 3.0, 0.45]} /><meshToonMaterial color="#704526" gradientMap={grad} /></mesh>
        <mesh castShadow position={[-2.9, 2.5, 0]}><boxGeometry args={[0.35, 5.0, 0.35]} /><meshToonMaterial color="#704526" gradientMap={grad} /></mesh>
        <mesh castShadow position={[2.9, 2.5, 0]}><boxGeometry args={[0.35, 5.0, 0.35]} /><meshToonMaterial color="#704526" gradientMap={grad} /></mesh>
        <mesh castShadow position={[0, 4.9, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[3.8, 1.1, 4]} /><meshToonMaterial color="#a86c3f" gradientMap={grad} /></mesh>
        <Html position={[0, 1.55, 0.25]} center distanceFactor={17}>
          <div className="landmark-sign large">SUTIABA<br/><small>BARRIO INDÍGENA DE LEÓN</small></div>
        </Html>
      </group>
    </Landmark>
  )
}

function DarioLandmark({ onSelect }) {
  return (
    <Landmark position={[-12, 0, 8]} label="Rubén Darío" onSelect={onSelect} radius={3.1}>
      <group>
        <mesh castShadow position={[0, 1.3, 0]}><cylinderGeometry args={[0.9, 1.1, 2.6, 12]} /><meshToonMaterial color="#74685e" gradientMap={grad} /></mesh>
        <mesh castShadow position={[0, 3.0, 0]}><sphereGeometry args={[0.75, 16, 12]} /><meshToonMaterial color="#8c8177" gradientMap={grad} /></mesh>
        <mesh castShadow position={[0, 0.35, 0]}><boxGeometry args={[2.7, 0.35, 2.0]} /><meshToonMaterial color="#4d4037" gradientMap={grad} /></mesh>
        <mesh position={[0, 0.85, 0.95]}><boxGeometry args={[1.8, 1.0, 0.12]} /><meshToonMaterial color="#f2e5c9" gradientMap={grad} /></mesh>
        <Html position={[0, 0.9, 1.05]} center distanceFactor={17}>
          <div className="landmark-sign small">RUBÉN DARÍO</div>
        </Html>
      </group>
    </Landmark>
  )
}

function GigantonaLandmark({ onSelect }) {
  return (
    <Landmark position={[2, 0, 2]} label="La Gigantona y el Enano Cabezón" onSelect={onSelect} radius={3.5}>
      <Gigantona position={[-1.0, 0, 0]} />
      <Enano position={[1.5, 0, 0.3]} />
    </Landmark>
  )
}

function PlaceLandmarks({ onSelect }) {
  return <>
    <MarketLandmark onSelect={() => onSelect?.('mercado')} />
    <CarpetLandmark onSelect={() => onSelect?.('semana')} />
    <CathedralLandmark onSelect={() => onSelect?.('catedral')} />
    <ChurchLandmark onSelect={() => onSelect?.('san-juan')} />
    <SutiabaLandmark onSelect={() => onSelect?.('sutiaba')} />
    <DarioLandmark onSelect={() => onSelect?.('dario')} />
    <GigantonaLandmark onSelect={() => onSelect?.('gigantona')} />
  </>
}

export default function World({ nearbyPlace = null, onSelectPlace = null }) {
  // Las zonas de interés quedan libres para que su elemento cultural sea el protagonista.
  const houses = [
    [-11, 0, -5, 4.4, 3.0, 3.2, '#e6b98e'],
    [-16, 0, -11, 4.0, 2.8, 3.0, '#d9a979'],
    [-9, 0, -15, 4.8, 3.2, 3.4, '#cfa77f'],
    [11, 0, -5, 4.5, 3.0, 3.2, '#e8c39a'],
    [17, 0, -11, 4.0, 3.1, 3.0, '#d7b18b'],
    [-17, 0, 3, 4.5, 2.9, 3.2, '#d3aa80'],
    [17, 0, 3, 4.4, 3.0, 3.2, '#e0b88e'],
    [-9, 0, 9, 4.0, 2.8, 3.0, '#d9a979'],
    [12, 0, 9, 4.6, 3.0, 3.2, '#cda27c'],
    [-22, 0, -18, 4.0, 2.8, 3.0, '#e3bc91'],
    [9, 0, -18, 4.4, 3.0, 3.2, '#d7b18b'],
  ].filter(([x, , z]) => {
    const special = [
      [0, -28],   // Catedral
      [10, 10],   // Semana Santa
      [22, 6],    // Mercado San Juan
      [-18, -8],  // Sutiaba
      [-12, 8],   // Rubén Darío
      [16, -12],  // San Juan Bautista
      [2, 2],     // Gigantona y Enano
    ]
    return special.every(([sx, sz]) => Math.hypot(x - sx, z - sz) > 15)
  })

  const palms = [
    [-5, 0, -2], [6, 0, -4], [-12, 0, 4], [15, 0, -2],
    [-3, 0, -18], [8, 0, -20], [-18, 0, -8], [20, 0, -8],
    [-8, 0, 12], [5, 0, 14], [-22, 0, 0], [22, 0, -15],
    [0, 0, -10], [-15, 0, -18], [12, 0, 12]
  ]

  const bushes = useMemo(
    () =>
      Array.from({ length: 22 }, () => [
        (Math.random() - 0.5) * 55,
        0,
        (Math.random() - 0.5) * 55,
      ]),
    []
  )

  const rocks = useMemo(
    () =>
      Array.from({ length: 14 }, () => [
        (Math.random() - 0.5) * 55,
        0.15,
        (Math.random() - 0.5) * 55,
        0.6 + Math.random() * 0.8,
      ]),
    []
  )

  return (
    <group>
      <Ground />
      <Clouds />
      <PlaceLandmarks onSelect={onSelectPlace} />

      {houses.map((h, i) => (
        <Building
          key={i}
          position={[h[0], 0, h[2]]}
          size={[h[3], h[4], h[5]]}
          color={h[6]}
          roofColor="#b91c1c"
          rotationY={((i * 37) % 12) * 0.05 - 0.3}
          accent={i % 2 ? '#f3d7b4' : '#f7e2c4'}
        />
      ))}

      {palms.map((p, i) => (
        <PalmTree key={i} position={p} scale={0.95 + (i % 3) * 0.08} />
      ))}

      {bushes.map((b, i) => (
        <Bush key={i} position={b} scale={0.8 + Math.random() * 0.5} color={i % 4 === 0 ? '#5fa15c' : '#4d8a4a'} />
      ))}

      {rocks.map((r, i) => (
        <Rock key={i} position={[r[0], r[1], r[2]]} scale={r[3]} />
      ))}

      {[-5.8, -1.9, 1.9, 5.8].map((x, i) => <StreetLamp key={`lamp-a-${i}`} position={[x, 0, 5.8]} />)}
      {[-5.8, -1.9, 1.9, 5.8].map((x, i) => <StreetLamp key={`lamp-b-${i}`} position={[x, 0, -2.8]} />)}
      <Bench position={[-7.8, 0, 3.2]} rotationY={0.35} />
      <Bench position={[7.8, 0, 3.2]} rotationY={-0.35} />
      <Bench position={[0, 0, -6.2]} />

      {/* Ambient warm fireflies near the plaza at dusk */}
      <Sparkles count={40} scale={[20, 6, 20]} position={[2, 2, 2]} size={2.5} speed={0.3} color="#ffe08a" opacity={0.6} />

      {/* Hills / cliffs */}
      <mesh position={[-28, 2, -20]} castShadow receiveShadow>
        <sphereGeometry args={[8, 16, 16]} />
        <meshToonMaterial color="#3d6b4f" gradientMap={grad} />
      </mesh>
      <mesh position={[28, 2.5, -22]} castShadow receiveShadow>
        <sphereGeometry args={[9, 16, 16]} />
        <meshToonMaterial color="#3d6b4f" gradientMap={grad} />
      </mesh>
      <Bush position={[-24, 8, -18]} scale={1.4} />
      <Bush position={[25, 9, -20]} scale={1.5} />
    </group>
  )
}
