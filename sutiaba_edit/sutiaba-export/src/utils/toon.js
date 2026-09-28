import * as THREE from 'three'

// A soft 4-step gradient ramp for MeshToonMaterial. Using 4 close, warm
// steps (instead of the harsh 2-tone default) gives that smooth,
// "painted" cel-shaded look — big flat shapes with just a hint of
// falloff, rather than blocky standard-material lighting.
let _gradientMap = null
export function getToonGradientMap() {
  if (_gradientMap) return _gradientMap
  const data = new Uint8Array([90, 150, 210, 255])
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat)
  tex.needsUpdate = true
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  _gradientMap = tex
  return tex
}

// Convenience factory so components can write `<toonMat color="#fff" />`-
// style props without repeating the gradientMap wiring everywhere.
export function toonProps(extra = {}) {
  return { gradientMap: getToonGradientMap(), ...extra }
}
