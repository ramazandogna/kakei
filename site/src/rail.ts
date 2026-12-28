/*
 * What is left of a month is carried into the next. A coin leaves each heap and
 * rolls to the next one down a glass rail, and the line behind it is its trail.
 *
 * 1. The rail runs on isometric axes only: 30° slopes, and drops straight down. It
 *    keeps to the margins, where it goes down in steps, and crosses behind the page.
 * 2. It never goes up, so every height on the page is one point of it: the coin is
 *    simply where the reading line is. When it reaches a heap, that month begins.
 * 3. Nothing is repainted while it scrolls. As the way only goes down, the trail is a
 *    second drawing in a window that ends at the height of the coin.
 */

/** How far down the screen the coin travels, and where a month begins. */
export const READING = 0.68

const SLOPE = Math.tan(Math.PI / 6)
const SVG = 'http://www.w3.org/2000/svg'

interface Point {
  x: number
  y: number
}
interface Leg {
  points: Point[]
  /** Distance from the start of the leg to each point. */
  lengths: number[]
  /** Distance from the first heap to the start of the leg. */
  before: number
  /** The trail, the window it is seen through, and the rail under it. */
  trail: SVGSVGElement
  lit: HTMLElement
  svg: SVGSVGElement
  height: number
}

/** The way from one heap to the next, on isometric axes. */
function route(
  from: Point,
  to: Point,
  gapTop: number,
  gutters: readonly [number, number],
  step: number,
): Point[] {
  const points: Point[] = [from]
  let { x, y } = from
  const go = (nextX: number, nextY: number) => {
    if (Math.hypot(nextX - x, nextY - y) < 1) return
    x = nextX
    y = nextY
    points.push({ x, y })
  }
  const slope = (nextX: number) => go(nextX, y + Math.abs(nextX - x) * SLOPE)
  /** Down the margin to a height, in steps where there is room for them. */
  const descend = (until: number, side: number) => {
    const out = side ? 1 : -1
    const drop = 74
    while (step > 30 && until - y > (step * SLOPE + drop) * 2) {
      go(x, y + drop)
      slope(x + out * step)
      go(x, y + drop)
      slope(x - out * step)
    }
    go(x, until)
  }
  const near = (point: Point): 0 | 1 =>
    Math.abs(point.x - gutters[0]) <= Math.abs(point.x - gutters[1]) ? 0 : 1
  const reach = (a: number, b: number) => Math.abs(a - b) * SLOPE
  const start = near(from)
  const end = near(to)

  const inward = reach(to.x, gutters[end])
  const over = start === end ? 0 : reach(gutters[0], gutters[1])
  const free = to.y - from.y - reach(from.x, gutters[start]) - inward - over
  if (free < 0) {
    // Too close together for the margins: one slope, after a drop.
    const spare = to.y - from.y - reach(from.x, to.x)
    if (spare > 0) {
      go(x, y + spare / 2)
      slope(to.x)
    }
    go(to.x, to.y)
    return points
  }
  slope(gutters[start])
  if (over) {
    // It crosses in the gap between two sections, as far as that can be had.
    descend(Math.min(y + free, Math.max(y, gapTop - over / 2)), start)
    slope(gutters[end])
  }
  descend(to.y - inward, end)
  slope(to.x)
  return points
}

/**
 * Lays the rail from heap to heap and rolls the coin along it.
 *
 * @param page What it is laid on.
 * @param roll The coin.
 * @returns Stops it.
 */
export function startRail(page: HTMLElement, roll: HTMLElement): () => void {
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let legs: Leg[] = []
  let radius = 20
  let position = 0
  let frameId = 0
  let before = 0
  let current = -1
  let builtWidth = 0
  let builtHeight = 0
  let pageTop = 0
  let spin = 0
  let lastDistance = 0

  function build() {
    for (const { svg, lit } of legs) {
      svg.remove()
      lit.remove()
    }
    const top = page.getBoundingClientRect().top + scrollY
    pageTop = top
    const { left, right } = page.querySelector('[data-body]')!.getBoundingClientRect()
    const width = root.clientWidth
    const wide = width > 1160
    const thick = wide ? 26 : 9
    radius = wide ? 23 : 12
    const gutters = wide
      ? ([left - 40, right + 40] as const)
      : ([left / 2, width - left / 2] as const)
    const step = wide ? Math.min(110, left - 40 - 44) : 0

    const stations = [...page.querySelectorAll<HTMLElement>('[data-month]')].map((section) => {
      const ledge = section.querySelector<HTMLElement>('[data-heap]')!
      const box = ledge.getBoundingClientRect()
      return {
        x: box.left + box.width * Number(ledge.dataset.at ?? 0.5),
        y: box.top + scrollY - top,
        gap: section.getBoundingClientRect().top + scrollY - top + 60,
      }
    })
    const end = page.querySelector('.finale')!.getBoundingClientRect().top + scrollY - top
    stations.push({ x: width / 2, y: end + innerHeight * 0.1, gap: end - 60 })

    // Where words stand on the open page, the rail all but fades behind them.
    const words = [
      ...page.querySelectorAll(
        ':is(h2, .say, .month, .made, .tour__say h3, .tour__say p, .steps, .three li, .tally li, .names, .nots, .faq__list)',
      ),
    ].map((element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      const box = range.getBoundingClientRect()
      return { x: box.left, y: box.top + scrollY - top, width: box.width, height: box.height }
    })

    let far = 0
    legs = stations.slice(1).map((to, index) => {
      const from = stations[index]!
      const points = route(from, to, to.gap, gutters, step)
      const lengths = [0]
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1]!, points[i]!]
        lengths.push(lengths[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y))
      }
      const svg = document.createElementNS(SVG, 'svg')
      svg.setAttribute('class', 'rail')
      svg.setAttribute('aria-hidden', 'true')
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(Math.max(1, to.y - from.y)))
      svg.style.top = `${from.y}px`
      const line = points.map(({ x, y }) => `${x.toFixed(1)} ${(y - from.y).toFixed(1)}`).join('L')
      const height = Math.max(1, to.y - from.y)
      const last = index === stations.length - 2
      const veils = words
        .filter((box) => box.y + box.height > from.y - 30 && box.y < to.y + 30)
        .map(
          ({ x, y, width: w, height: h }) =>
            `<rect x="${x - 16}" y="${y - from.y - 10}" width="${w + 32}" height="${h + 20}" rx="16"/>`,
        )
      svg.innerHTML = `<defs><filter id="soft${index}" filterUnits="userSpaceOnUse" x="0" y="-60" width="${width}" height="${height + 120}"><feGaussianBlur stdDeviation="${wide ? 14 : 7}"/></filter><linearGradient id="end${index}" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="${last ? '#000' : '#fff'}"/></linearGradient><mask id="veil${index}" maskUnits="userSpaceOnUse" x="0" y="-60" width="${width}" height="${height + 120}"><rect y="-60" width="${width}" height="60" fill="#fff"/><rect width="${width}" height="${height}" fill="url(#end${index})"/><rect y="${height}" width="${width}" height="${last ? 0 : 60}" fill="#fff"/><g filter="url(#soft${index})" fill="#000" fill-opacity=".84">${veils.join('')}</g></mask></defs>`
      const group = document.createElementNS(SVG, 'g')
      group.setAttribute('mask', `url(#veil${index})`)
      svg.append(group)
      // Drawn like the rail and masked like it, but seen only as far as the coin has come.
      const lit = document.createElement('div')
      lit.className = 'rail rail--lit'
      lit.style.cssText = `top:${from.y}px;width:${width}px;height:${height}px`
      const trail = document.createElementNS(SVG, 'svg')
      trail.setAttribute('width', String(width))
      trail.setAttribute('height', String(height))
      const glow = document.createElementNS(SVG, 'g')
      glow.setAttribute('mask', `url(#veil${index})`)
      trail.append(glow)
      lit.append(trail)
      const path = (name: string, size: number, into = group) => {
        const element = document.createElementNS(SVG, 'path')
        element.setAttribute('d', `M${line}`)
        element.setAttribute('class', name)
        element.setAttribute('stroke-width', String(size))
        into.append(element)
        return element
      }
      path('rail__side', thick).setAttribute('transform', `translate(0 ${thick * 0.42})`)
      path('rail__rim', thick)
      path('rail__top', thick - (wide ? 3 : 1.6))
      path('rail__ties', thick - (wide ? 9 : 4))
      path('rail__trail', wide ? 5 : 2.6, glow)
      const whole = lengths.at(-1)!
      lit.setAttribute('aria-hidden', 'true')
      roll.before(svg, lit)
      const leg = { points, lengths, before: far, trail, lit, svg, height }
      far += whole
      return leg
    })
    current = -1
    builtWidth = innerWidth
    builtHeight = page.offsetHeight
  }

  /** The point of the rail at a height of the page. */
  function at(height: number) {
    let index = 0
    while (index < legs.length - 1 && legs[index]!.points.at(-1)!.y <= height) index++
    const { points, lengths, before: start } = legs[index]!
    let i = 1
    while (i < points.length - 1 && points[i]!.y <= height) i++
    const [a, b] = [points[i - 1]!, points[i]!]
    const share = Math.min(1, Math.max(0, (height - a.y) / (b.y - a.y || 1)))
    const along = lengths[i - 1]! + (lengths[i]! - lengths[i - 1]!) * share
    return {
      index,
      distance: start + along,
      x: a.x + (b.x - a.x) * share,
      y: a.y + (b.y - a.y) * share,
      way: Math.sign(b.x - a.x),
    }
  }

  /** Opens the window over the trail down to a height. */
  function light({ lit, trail, height }: Leg, until: number) {
    const rest = height - until
    lit.style.transform = `translateY(${-rest}px)`
    trail.style.transform = `translateY(${rest}px)`
  }

  function show() {
    const { index, distance, x, y, way } = at(position)
    if (index !== current) {
      legs.forEach((leg, nth) => light(leg, nth < index ? leg.height : 0))
      current = index
    }
    const leg = legs[index]!
    light(leg, y - leg.points[0]!.y)
    // It turns the way it rolls, and only a little while it drops.
    spin += ((distance - lastDistance) / radius) * (180 / Math.PI) * (way || 0.35)
    lastDistance = distance
    roll.style.transform = `translate(${x}px,${y - radius * 0.5}px) rotate(${spin % 360}deg)`
    roll.classList.toggle('is-home', position >= legs.at(-1)!.points.at(-1)!.y - 2)
  }

  function goal() {
    const top = pageTop - scrollY
    const first = legs[0]!.points[0]!.y
    const last = legs.at(-1)!.points.at(-1)!.y
    return Math.min(last, Math.max(first, innerHeight * READING - top))
  }

  function frame(now: number) {
    frameId = 0
    const seconds = Math.min(0.04, Math.max(0.001, (now - before) / 1000))
    before = now
    const to = goal()
    const rest = to - position
    position = still || Math.abs(rest) < 0.4 ? to : position + rest * (1 - Math.exp(-seconds * 14))
    show()
    if (position !== to) frameId = requestAnimationFrame(frame)
  }

  function wake() {
    if (frameId) return
    before = performance.now()
    frameId = requestAnimationFrame(frame)
  }

  function rebuild() {
    build()
    position = goal()
    show()
  }

  rebuild()
  const sizes = new ResizeObserver(() => {
    if (innerWidth === builtWidth && Math.abs(page.offsetHeight - builtHeight) <= 2) return
    rebuild()
  })
  sizes.observe(page)
  addEventListener('scroll', wake, { passive: true })

  return () => {
    sizes.disconnect()
    removeEventListener('scroll', wake)
    cancelAnimationFrame(frameId)
  }
}
