import { projects } from './data'
import { useEffect, useRef, type RefObject } from 'react'

// The original pen strokes, traced in scan coordinates so the underline and loops meet.
const strokes = [
  'M681 676 C691 641 828 482 821 437 C815 367 638 392 547 452 C451 513 398 573 457 623 C542 709 891 690 1015 622 C1130 562 1258 443 1137 389 C1020 335 735 355 522 397 C410 422 344 495 372 543 C398 586 546 584 723 602 C933 615 1137 654 1300 671',
  'M809 552 C787 534 822 509 834 533 Q844 552 811 597 C846 555 883 511 902 538 C914 552 888 577 870 609',
  'M1014 488 C992 533 952 589 934 630 M1054 530 L1071 522 Q1054 552 990 565 Q974 623 997 630',
  'M1126 576 L1078 648 M1184 528 L1177 554',
  'M1281 493 C1250 556 1203 610 1198 648 M1217 590 C1243 584 1279 603 1300 605',
]

type Tile = {
  x: number
  y: number
  size: number
  alpha: number
  color: string
  dx: number
  dy: number
  delay: number
  duration: number
  thumb: number
}
const clamp = (v: number) => Math.min(1, Math.max(0, v))
function smooth(v: number) {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}

// Sample the transparent photograph once per viewport size. The seed keeps
// each tile on the same flight path when the introduction is replayed.
function makeField(photo: HTMLImageElement, w: number, h: number) {
  const height = Math.min(w * 1.96, h * 1.72)
  const step = Math.max(3, height / 259)
  const sample = document.createElement('canvas')
  sample.width = Math.ceil(w / step)
  sample.height = Math.ceil(h / step)
  const pixels = sample.getContext('2d')!
  const scale = height / step
  const top = Math.max(h * 0.073, (h - height * 0.57) * 0.33) / step
  pixels.drawImage(photo, sample.width / 2 - scale * 0.388, top, scale * 0.8, scale)
  const map = pixels.getImageData(0, 0, sample.width, sample.height).data
  pixels.globalCompositeOperation = 'source-in'
  pixels.fillStyle = '#090909'
  pixels.fillRect(0, 0, sample.width, sample.height)
  const tiles: Tile[] = []
  let seed = 29
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < map.length; i += 4) {
    const x = ((i / 4) % sample.width) * step,
      y = Math.floor(i / 4 / sample.width) * step
    const inside = map[i + 3] > 110
    if (!inside && rand() > 0.017) continue
    const tone = (map[i] * 0.3 + map[i + 1] * 0.6 + map[i + 2] * 0.1) / 255
    const fade = clamp((0.94 - y / h) * 3.4) * clamp((0.54 - Math.abs(x / w - 0.5)) * 4)
    const size = inside
      ? step * (0.22 + 0.77 * Math.sqrt(tone)) * (0.81 + rand() * 0.24)
      : step * (0.12 + 0.27 * rand())
    const alpha = inside ? fade * (0.6 + rand() * 0.5) : rand() * 0.76
    if (alpha < 0.04) continue
    // Boost small cells to compensate for the black gutters between them.
    const gain = Math.min(
      278 / Math.max(1, map[i], map[i + 1], map[i + 2]),
      1.21 / Math.max(0.32, tone ** 0.48),
    )
    const channel = (v: number) => Math.min(255, Math.round(v * gain))
    const color = inside
      ? 'rgb(' + channel(map[i]) + ',' + channel(map[i + 1]) + ',' + channel(map[i + 2]) + ')'
      : '#fff'
    const angle = rand() * Math.PI * 2
    const radius = 0.23 + 0.98 * rand()
    const dx = Math.cos(angle) * radius * w
    const dy = Math.sin(angle) * radius * h
    const delay = rand() * 0.94 + (inside ? 0.44 * (1 - tone) : 0)
    const duration = 1.65 + rand() * 0.66
    const thumb = inside && rand() < 0.23 ? Math.floor(rand() * projects.length) : -1
    tiles.push({ x, y, size, alpha: clamp(alpha), color, dx, dy, delay, duration, thumb })
  }
  return { tiles, step, sample }
}

// A tiny texture per project keeps the flight cheap even on high-DPI screens.
function thumbnail(src: string) {
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = 12
  const img = new Image()
  img.onload = () => stamp.getContext('2d')?.drawImage(img, 0, 0, 12, 12)
  img.src = src
  return stamp
}

export type Disperse = (distance: number) => void

export function Portrait({
  travel,
  animate,
  onReady,
}: {
  travel: RefObject<Disperse | null>
  animate: boolean
  onReady: () => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const signature = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onReady()
      return
    }
    const paths = signature.current!.querySelectorAll('path')
    let complete = false
    const photo = new Image()
    const stamps = projects.map((p) => thumbnail(p.image))
    let field: ReturnType<typeof makeField> | undefined
    let frame = 0
    let last = performance.now()
    let elapsed = 0
    let distance = 0
    const end = 4.28
    const draw = (now: number) => {
      if (!field) return
      const { tiles, sample, step } = field
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      // Don't let time spent downloading the image or in a background tab
      // skip the reveal. Once assembled the canvas stops animating.
      elapsed = !animate
        ? end
        : Math.min(end, elapsed + Math.min(0.08, Math.max(0, now - last) / 1000))
      last = now
      paths.forEach((p, i) => {
        const progress =
          i === 0 ? (elapsed - 0.53) / 2.35 : (elapsed - 2.88 - (i - 1) * 0.26) / 0.28
        const returning = distance > 0 ? clamp((1 - distance) * 1.6 - i * 0.14) : 1
        p.style.strokeDashoffset = String(1 - clamp(progress) * returning)
      })
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = smooth((elapsed - 1.22) / 1.7) * (1 - smooth(distance * 4))
      ctx.drawImage(sample, 0, 0, sample.width * step, sample.height * step)
      for (const cell of tiles) {
        const t = clamp((elapsed - cell.delay) / cell.duration)
        if (!t) continue
        const scatter = distance ? smooth(distance * (1.3 + cell.delay * 0.7)) : 0
        const flight = (1 - t) ** 2 + scatter * 0.89
        const turn = flight * t * 0.58
        const x = cell.x + cell.dx * flight - cell.dy * turn + (cell.x - w / 2) * scatter * 2
        const y = cell.y + cell.dy * flight + cell.dx * turn + (cell.y - h / 2) * scatter * 2
        if (x < -step || x > w || y < -step || y > h) continue
        const approach = smooth(t * 1.38)
        const size = cell.size * (0.15 + 0.85 * approach)
        ctx.globalAlpha = cell.alpha * smooth(t * 2.7) * (1 - scatter)
        ctx.fillStyle = cell.color
        ctx.fillRect(x, y, size, size)
        if (cell.thumb >= 0 && size > 1.3) {
          ctx.globalAlpha *= 0.42 + 0.46 * (1 - t)
          ctx.drawImage(stamps[cell.thumb], x, y, size, size)
        }
      }
      if (elapsed < end) frame = requestAnimationFrame(draw)
      else if (!complete) {
        complete = true
        onReady()
      }
    }
    travel.current = (value) => {
      if (value === distance) return
      distance = value
      cancelAnimationFrame(frame)
      draw(performance.now())
    }
    const resize = () => {
      if (!photo.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return
      const ratio = Math.min(devicePixelRatio, 2)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      field = makeField(photo, canvas.clientWidth, canvas.clientHeight)
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    // The AC mark starts immediately. Only start the tile clock after both
    // the mark and the source image are ready, including on a cold load.
    const observer = new ResizeObserver(resize)
    let started = false
    const begin = () => {
      if (!started) {
        started = true
        observer.observe(canvas)
      } else resize()
    }
    const timer = window.setTimeout(begin, animate ? 1580 : 0)
    photo.onload = () => {
      if (started) resize()
    }
    photo.onerror = () => {
      onReady()
      paths.forEach((p) => {
        p.style.strokeDashoffset = '0'
      })
    }
    photo.src = '/portrait.png'
    return () => {
      travel.current = null
      photo.onload = photo.onerror = null
      clearTimeout(timer)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [travel, animate, onReady])
  return (
    <>
      {animate && (
        <div className="opening" aria-hidden="true">
          <svg
            viewBox="0 0 78 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinejoin="bevel"
          >
            <path pathLength="1" d="M4 40L21 4 38 40M11 28H31" />
            <path pathLength="1" d="M73 10A18 18 0 1 0 73 34" />
          </svg>
        </div>
      )}
      <svg
        ref={signature}
        className="signature"
        viewBox="350 340 965 365"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {strokes.map((d, i) => (
          <path key={i} d={d} pathLength="1" />
        ))}
      </svg>
      <canvas
        ref={ref}
        role="img"
        aria-label="Ankit Chaurasiya, a mosaic portrait made of small colored tiles"
      />
    </>
  )
}
