import * as THREE from 'three'

// Small procedural canvas textures — no external image assets needed,
// but they break up what used to be flat, single-color ground/water
// planes into something with actual painted texture (speckled grass,
// mottled stone, rippled water), which reads as much more "detailed"
// at almost no cost.

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  return { canvas, ctx: canvas.getContext('2d') }
}

function speckle(ctx, size, { base, dots }) {
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  for (const [color, count, minR, maxR, alpha] of dots) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    for (let i = 0; i < count; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      const r = minR + Math.random() * (maxR - minR)
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

function toTexture(canvas, repeat = [10, 10]) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat[0], repeat[1])
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

let cache = {}

export function grassTexture() {
  if (cache.grass) return cache.grass
  const { canvas, ctx } = makeCanvas(256)
  speckle(ctx, 256, {
    base: '#5fa15c',
    dots: [
      ['#4d8a4a', 900, 1, 3, 0.5],
      ['#71b569', 700, 1, 2.5, 0.45],
      ['#3f7a3d', 250, 1, 2, 0.35],
      ['#8fca7a', 120, 1, 1.8, 0.3],
    ],
  })
  cache.grass = toTexture(canvas, [16, 16])
  return cache.grass
}

export function plazaStoneTexture() {
  if (cache.plaza) return cache.plaza
  const { canvas, ctx } = makeCanvas(256)
  speckle(ctx, 256, {
    base: '#d9c7a8',
    dots: [
      ['#c7b394', 200, 6, 14, 0.5],
      ['#e8dcc2', 90, 4, 10, 0.4],
      ['#b3a084', 260, 1, 2.5, 0.4],
    ],
  })
  ctx.strokeStyle = 'rgba(150,130,95,0.35)'
  ctx.lineWidth = 2
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath()
    ctx.moveTo((i / 8) * 256, 0)
    ctx.lineTo((i / 8) * 256, 256)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, (i / 8) * 256)
    ctx.lineTo(256, (i / 8) * 256)
    ctx.stroke()
  }
  cache.plaza = toTexture(canvas, [4, 4])
  return cache.plaza
}

export function pathTexture() {
  if (cache.path) return cache.path
  const { canvas, ctx } = makeCanvas(128)
  speckle(ctx, 128, {
    base: '#c9a877',
    dots: [
      ['#b6905f', 300, 1, 3, 0.5],
      ['#dbb98a', 200, 1, 3, 0.4],
      ['#a3814f', 120, 1, 2, 0.35],
    ],
  })
  cache.path = toTexture(canvas, [1, 6])
  return cache.path
}

export function waterTexture() {
  if (cache.water) return cache.water
  const { canvas, ctx } = makeCanvas(256)
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#0e7fa0')
  grad.addColorStop(1, '#0a5a78')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'
  ctx.lineWidth = 2
  for (let i = 0; i < 26; i++) {
    const y = Math.random() * 256
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= 256; x += 16) {
      ctx.lineTo(x, y + Math.sin(x * 0.06 + i) * 4)
    }
    ctx.stroke()
  }
  cache.water = toTexture(canvas, [8, 3])
  return cache.water
}
