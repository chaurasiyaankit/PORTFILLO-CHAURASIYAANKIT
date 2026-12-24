import {
  siReact,
  siPython,
  siPostgresql,
  siOpencv,
  siFastapi,
  siTailwindcss,
  siJavascript,
  siTypescript,
  siLeaflet,
  siHtml5,
  siGit,
  siGithub,
  siSupabase,
  siGooglegemini,
  siNodedotjs,
  siCss,
  siOpenjdk,
} from 'simple-icons'
import { projects } from './data'

export const logos = [
  siReact,
  siPython,
  siPostgresql,
  siOpencv,
  siFastapi,
  siTailwindcss,
  siJavascript,
  siTypescript,
  siLeaflet,
  siHtml5,
  siGit,
  siGithub,
  siSupabase,
  siGooglegemini,
  siNodedotjs,
  siCss,
  siOpenjdk,
]

// Rasterize the paths once. Each frame only needs small bitmap blits.
function makeTextures() {
  const stamps = logos.map((icon, index) => {
    const stamp = document.createElement('canvas')
    stamp.width = stamp.height = 160
    const ctx = stamp.getContext('2d')!
    const light = [0, 5, 6, 12, 14].includes(index)
    const reverse = index % 3 === 1
    const brand = '#' + icon.hex
    const contrast = light ? '#10121a' : '#fff'
    ctx.fillStyle = reverse ? contrast : brand
    ctx.beginPath()
    ctx.roundRect(0, 0, 160, 160, 18)
    ctx.fill()
    ctx.translate(32, 32)
    ctx.scale(4, 4)
    ctx.fillStyle = reverse ? brand : contrast
    ctx.fill(new Path2D(icon.path))
    return stamp
  })
  for (const project of projects) {
    const img = new Image()
    img.src = project.image
    const stamp = document.createElement('canvas')
    stamp.width = 320
    stamp.height = 194
    const ctx = stamp.getContext('2d')!
    ctx.beginPath()
    ctx.roundRect(0, 0, 320, 194, 12)
    ctx.clip()
    img.onload = () => ctx.drawImage(img, 0, 0, 320, 194)
    stamps.push(stamp)
  }
  return stamps
}

export function makeSpace(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const textures = makeTextures()
  let seed = 918
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // The first cloud follows the head and shoulders. Later layers fill the screen.
  const tiles = Array.from({ length: 2600 }, () => {
    const layer = rand() * 6.5
    const angle = rand() * Math.PI * 2
    const radius = Math.sqrt(rand())
    const image = rand() < 0.36
    const texture = image
      ? logos.length + Math.floor(rand() * projects.length)
      : Math.floor(rand() * logos.length)
    const y = Math.sin(angle) * radius
    const x = Math.cos(angle) * radius
    return { x, y, layer, texture, brightness: 0.45 + 0.55 * rand(), size: 0.48 + rand() * 0.85 }
  }).sort((a, b) => b.layer - a.layer)
  let w = 0,
    h = 0
  return (position: number, amount: number, panX: number, panY: number, time: number) => {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const dpr = Math.min(2, devicePixelRatio)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    ctx.clearRect(0, 0, w, h)
    if (!amount) return
    const width = Math.min(w, h * 1.65)
    const spread = Math.min(1, position * 0.58)
    const advance = position * 0.85
    const rush = Math.max(0, Math.min(1, (position - 2.85) * 1.1))
    const sway = Math.sin(time * 0.00065) * 0.011
    for (const tile of tiles) {
      const z = tile.layer - advance + 0.5 * (1 - amount)
      if (z < 0.04 || z > 2.65) continue
      const depth = 1 / (z + 0.03)
      const headWidth = 0.165 + Math.max(0, tile.y + 0.12) * 0.29
      const x =
        w / 2 +
        width * (tile.x * (headWidth * (1 - spread) + 0.705 * spread) + panX * 0.046 + sway) * depth
      const y = h * 0.48 + h * (tile.y * 0.84 + panY * 0.045 + sway) * depth
      const extent =
        Math.max(width, Math.min(h * 0.85, 2 * w)) * 0.0058 * depth * tile.size * (1 + 1.52 * rush)
      if (x < -extent || x > w + extent || y < -extent || y > h + extent) continue
      const stamp = textures[tile.texture]
      const size = extent * (stamp.width > stamp.height ? 1.53 : 1)
      const height = (size * stamp.height) / stamp.width
      ctx.globalAlpha =
        tile.brightness * Math.min(1, (2.65 - z) * 1.6) * Math.min(1, z * 7) * amount
      ctx.drawImage(stamp, x - size / 2, y - height / 2, size, height)
    }
    // Near-camera passes in the fast final flight.
    for (let i = 0; i < 16; i++) {
      const z = 3.32 + i * 0.108 - position
      if (z <= 0 || z >= 0.95) continue
      const zoom = 1 / (z + 0.025)
      const a = i * 2.4 + 1
      const x = w / 2 + Math.cos(a) * width * 0.088 * zoom
      const y = h * 0.48 + Math.sin(a) * h * 0.11 * zoom
      const stamp =
        textures[
          i % 3 === 0
            ? logos.length + (Math.floor(i / 3) % projects.length)
            : (i * 7) % logos.length
        ]
      const size = 0.051 * width * zoom
      const height = (size * stamp.height) / stamp.width
      ctx.globalAlpha = Math.min(1, (0.95 - z) * 3) * rush * amount
      ctx.drawImage(stamp, x - size / 2, y - height / 2, size, height)
    }
    ctx.globalAlpha = 1
  }
}
