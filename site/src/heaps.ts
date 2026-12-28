import { READING } from './rail'
import { YEAR } from './year'

/*
 * Every section is a month. When it comes up, its income rains down, its spending
 * bursts out again, and what was kept stays where it fell: on the phone, on a card,
 * on a number. A coin is about ¥1.000, so August leaves a single one.
 *
 * 1. [data-month] is a section; [data-heap] inside it is a ledge that coins land on.
 *    data-at is where along the ledge (0 to 1), data-high how tall the heap may be,
 *    data-from how far above the ledge the coins appear where there is text over it.
 * 2. Each ledge has a canvas of its own, which scrolls with the page. It exists only
 *    near the screen, is drawn only while something on it moves, and once its coins
 *    lie still it shrinks to them: a wide canvas is what makes a page scroll badly.
 * 3. Scroll says which months have come; time moves the coins.
 */

interface Coin {
  /** Where it comes to rest, from the middle of the ledge; y is up. */
  x: number
  y: number
  turn: number
  tilt: number
  shade: number
  delay: number
  from: number
  /** Spending: it lands, and bursts out again. */
  leaves?: { vx: number; vy: number }
}

interface Heap {
  ledge: HTMLElement
  canvas: HTMLCanvasElement
  coins: Coin[]
  /** When the coins began to fall; 0 is at rest, undefined not yet come. */
  since?: number | undefined
  /** The ledge, from the top of the page. */
  y: number
  middle: number
  /** What it covers while coins fly, and when they lie still: from the ledge and its middle. */
  flight: Box
  rest: Box
  from: number
  first: boolean
}

interface Box {
  left: number
  right: number
  up: number
  down: number
}

interface Month {
  top: number
  heaps: Heap[]
}

const FALL = 620
const OVERHEAD = 430
/** Where a coin that bursts out has faded, in seconds. */
const GONE = 1.15
const POUR = 950

/**
 * Pours the months and follows the scroll.
 *
 * @param page What the canvases are laid on.
 * @param onMonth Called with how many months have come, and whether to celebrate.
 * @param write Yen as the page prints it.
 * @returns Stops it.
 */
export function startHeaps(
  page: HTMLElement,
  onMonth: (months: number, celebrate: boolean) => void,
  write: (amount: number) => string,
): () => void {
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const scale = Math.min(2, devicePixelRatio || 1)
  let radius = 13
  let months: Month[] = []
  let come = 0
  let frameId = 0
  let builtWidth = 0
  let builtHeight = 0
  let begun = false

  /** The same heap at every visit. */
  function dice(seed: number) {
    let state = seed * 7919 + 17
    return () => (state = (state * 16807) % 2147483647) / 2147483647
  }

  function stack(count: number, high: number, wide: number, seed: number): Coin[] {
    const roll = dice(seed)
    const [across, up] = [radius * 1.42, radius * 0.62]
    const rows = Math.max(1, Math.floor(high / up))
    const most = Math.max(3, Math.floor(wide / across))
    const holds = (base: number) => {
      let total = 0
      for (let row = 0; row < rows && base - row * 1.25 >= 1; row++) {
        total += Math.round(base - row * 1.25)
      }
      return total
    }
    let base = 1
    while (base < most && holds(base) < count) base++

    const coins: Coin[] = []
    for (let row = 0; coins.length < count; row++) {
      const here = Math.max(1, Math.round(base - row * 1.25))
      const line = Array.from({ length: here }, (_, i) => i).sort(() => roll() - 0.5)
      for (const place of line) {
        if (coins.length === count) break
        const side = place - (here - 1) / 2
        coins.push({
          x: side * across + (roll() - 0.5) * radius * 0.7,
          y: row * up + radius * 0.36 + roll() * radius * 0.16,
          turn: (roll() - 0.5) * 0.75 + (side / here) * 0.5,
          tilt: 0.3 + roll() * 0.34,
          shade: roll(),
          delay: (coins.length / count) * POUR + roll() * 90,
          from: (roll() - 0.5) * radius * 5,
        })
      }
    }
    return coins
  }

  function build() {
    for (const { heaps } of months) for (const { canvas } of heaps) canvas.remove()
    radius = parseFloat(getComputedStyle(root).getPropertyValue('--r'))
    const narrow = root.clientWidth <= 700

    months = [...page.querySelectorAll<HTMLElement>('[data-month]')].map((section, index) => {
      const ledges = [...section.querySelectorAll<HTMLElement>('[data-heap]')]
      const kept = Math.max(1, Math.round(YEAR[index]!.kept / 1000))
      const heaps = ledges.map((ledge, nth): Heap => {
        const box = ledge.getBoundingClientRect()
        const middle = box.left + box.width * Number(ledge.dataset.at ?? 0.5)
        const share =
          Math.floor(((nth + 1) * kept) / ledges.length) - Math.floor((nth * kept) / ledges.length)
        const high = Number(ledge.dataset.high ?? 105) * (narrow ? 0.55 : 1)
        const room = 2 * Math.min(middle - box.left, box.right - middle)
        const coins = stack(
          share,
          high,
          Math.max(radius * 6, room - radius * 2),
          index * 31 + nth + 1,
        )

        const roll = dice(index * 97 + nth + 5)
        const top = Math.max(...coins.map(({ y }) => y))
        const spent = Math.ceil((kept === 1 ? 26 : 20) / ledges.length)
        for (let i = 0; i < spent; i++) {
          coins.push({
            x: (roll() - 0.5) * radius * 6,
            y: top * (0.5 + roll() * 0.6),
            turn: roll() * 3,
            tilt: 0.4 + roll() * 0.6,
            shade: roll(),
            delay: POUR * (0.25 + 0.75 * (i / spent)),
            from: (roll() - 0.5) * radius * 5,
            leaves: { vx: (roll() - 0.5) * 760, vy: -260 - roll() * 330 },
          })
        }
        const canvas = document.createElement('canvas')
        canvas.className = 'heap'
        canvas.setAttribute('aria-hidden', 'true')
        if (section.closest('.night')) canvas.classList.add('at-night')
        page.append(canvas)
        const from = Number(ledge.dataset.from ?? OVERHEAD)
        const width = root.clientWidth
        const inside = (reach: number, up: number, down: number): Box => ({
          left: Math.max(-middle, -reach),
          right: Math.min(width - middle, reach),
          up,
          down,
        })
        const lying = coins.filter(({ leaves }) => !leaves).map(({ x }) => Math.abs(x))
        return {
          ledge,
          canvas,
          coins,
          y: 0,
          middle,
          flight: inside(
            Math.max(
              nth === 0 ? 230 : 0,
              ...coins.map(({ x, leaves }) => Math.abs(x + (leaves?.vx ?? 0) * GONE)),
            ) + radius,
            Math.max(from, top + (nth === 0 ? 170 : 90)) + radius,
            190,
          ),
          rest: inside(Math.max(...lying) + radius * 2, top + radius * 2, radius * 2),
          from,
          first: nth === 0,
        }
      })
      return { top: 0, heaps }
    })
    place()
    builtWidth = innerWidth
    builtHeight = page.offsetHeight
  }

  /** Finds every ledge again. */
  function place() {
    const start = page.getBoundingClientRect().top + scrollY
    for (const month of months) {
      for (const heap of month.heaps) {
        const box = heap.ledge.getBoundingClientRect()
        const y = box.top + scrollY - start
        heap.y = y
        heap.canvas.dataset.dirty = ''
        if (heap.first) month.top = y
      }
    }
  }

  function coin(
    pen: CanvasRenderingContext2D,
    x: number,
    y: number,
    turn: number,
    tilt: number,
    colour: string,
    shade: number,
  ) {
    const thick = radius * 0.3 * (1 - Math.abs(tilt) * 0.55)
    pen.save()
    pen.translate(x, y)
    pen.rotate(turn)
    // Its edge, then its face.
    pen.fillStyle = colour
    pen.beginPath()
    pen.ellipse(0, thick, radius, radius * tilt, 0, 0, 7)
    pen.fill()
    pen.fillStyle = `rgb(0 0 0 / ${0.3 + shade * 0.1})`
    pen.fill()
    pen.beginPath()
    pen.ellipse(0, 0, radius, radius * tilt, 0, 0, 7)
    pen.ellipse(0, 0, radius * 0.3, radius * 0.3 * tilt, 0, 0, 7)
    pen.fillStyle = colour
    pen.fill('evenodd')
    pen.fillStyle =
      shade > 0.5
        ? `rgb(255 255 255 / ${(shade - 0.5) * 0.5})`
        : `rgb(0 0 0 / ${(0.5 - shade) * 0.26})`
    pen.fill('evenodd')
    pen.lineWidth = Math.max(0.8, radius * 0.085)
    pen.strokeStyle = 'rgb(255 255 255 / .55)'
    pen.beginPath()
    pen.ellipse(0, 0, radius * 0.76, radius * 0.76 * tilt, 0, 0, 7)
    pen.stroke()
    pen.restore()
  }

  /** @returns Whether anything on it still moves. */
  function draw(heap: Heap, index: number, now: number): boolean {
    const { canvas, coins } = heap
    const box = heap.since ? heap.flight : heap.rest
    const width = Math.floor(box.right - box.left)
    const height = Math.ceil(box.up + box.down)
    const [fine, tall] = [Math.round(width * scale), Math.round(height * scale)]
    if (canvas.width !== fine || canvas.height !== tall) {
      canvas.width = fine
      canvas.height = tall
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }
    canvas.style.transform = `translate(${heap.middle + box.left}px,${heap.y - box.up}px)`
    const pen = canvas.getContext('2d')
    if (!pen) return false
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.clearRect(0, 0, fine, tall)
    // From here on, 0 is the middle of the ledge.
    pen.setTransform(scale, 0, 0, scale, -box.left * scale, box.up * scale)
    if (heap.since === undefined) return false

    const style = getComputedStyle(canvas)
    const [green, red] = [style.color, style.outlineColor]
    const age = heap.since ? now - heap.since : Infinity
    let moving = false

    for (const { x, y, turn, tilt, shade, delay, from, leaves } of coins) {
      const time = age - delay
      if (time < 0) {
        moving = true
        continue
      }
      const [restX, restY] = [x, -y]
      const colour = leaves ? red : green
      if (time < FALL) {
        moving = true
        const t = time / FALL
        const [startX, startY] = [from, -heap.from]
        pen.globalAlpha = Math.min(1, t * 6)
        coin(
          pen,
          startX + (restX - startX) * t * t,
          startY + (restY - startY) * t * t,
          turn + (1 - t) * 5,
          Math.max(0.12, Math.abs(Math.cos((1 - t) * 9 + shade * 3))) * (1 - t) + tilt * t,
          colour,
          shade,
        )
        pen.globalAlpha = 1
      } else if (leaves) {
        const t = (time - FALL) / 1000
        if (t > GONE) continue
        moving = true
        pen.globalAlpha = Math.min(1, (GONE - t) * 2.4)
        coin(
          pen,
          restX + leaves.vx * t,
          restY + leaves.vy * t + 780 * t * t,
          turn + t * 6,
          Math.max(0.12, Math.abs(Math.cos(t * 9 + shade * 3))),
          colour,
          shade,
        )
        pen.globalAlpha = 1
      } else {
        // It hops once before it lies down.
        const t = Math.min(1, (time - FALL) / 230)
        if (t < 1) moving = true
        const hop = Math.sin(t * Math.PI) * radius * 0.42
        coin(pen, restX, restY - hop, turn, tilt, colour, shade)
      }
    }

    if (heap.first && age < 3300) {
      const { income, spent } = YEAR[index]!
      const peak = Math.max(...coins.filter(({ leaves }) => !leaves).map(({ y }) => y))
      const size = radius > 10 ? 30 : 21
      pen.font = `700 ${size}px ${getComputedStyle(document.body).fontFamily}`
      pen.textAlign = 'center'
      for (const [text, colour, begins, side] of [
        [`+${write(income)}`, green, 260, -1],
        [`−${write(spent)}`, red, 1050, 1],
      ] as const) {
        const t = (age - begins) / 1500
        if (t < 0) moving = true
        if (t < 0 || t > 1) continue
        moving = true
        const pop = t < 0.14 ? 0.5 + (t / 0.14) * 0.62 : Math.max(1, 1.12 - (t - 0.14))
        const reach = pen.measureText(text).width / 2 + 10
        const x = Math.min(box.right - reach, Math.max(box.left + reach, side * size * 2.7))
        pen.save()
        pen.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : Math.min(1, t * 9)
        pen.translate(x, -peak - 44 - t * 46 - (side < 0 ? size * 1.1 : 0))
        pen.scale(pop, pop)
        // On a ground of its own: there may be a sentence behind it.
        pen.fillStyle = style.caretColor
        pen.beginPath()
        pen.roundRect(-reach - 4, -size * 0.98, reach * 2 + 8, size * 1.42, size)
        pen.fill()
        pen.fillStyle = colour
        pen.fillText(text, 0, 0)
        pen.restore()
      }
    }
    if (!moving && heap.since) {
      heap.since = 0
      return draw(heap, index, now)
    }
    return moving
  }

  function follow(now: number) {
    frameId = 0
    const line = scrollY + innerHeight * READING
    let next = 0
    while (next < months.length && months[next]!.top < line) next++
    if (next !== come || !begun) {
      const forward = next > come
      for (let index = 0; index < months.length; index++) {
        const arrives = index >= come && index < next
        for (const heap of months[index]!.heaps) {
          if (index >= next) heap.since = undefined
          // Months that a jump passes over are simply there.
          else if (arrives) heap.since = index === next - 1 && !still ? now + 0.01 : 0
          if (arrives || index >= next) heap.canvas.dataset.dirty = ''
        }
      }
      come = next
      onMonth(come, forward && !still)
    }
    begun = true

    let moving = false
    months.forEach(({ heaps }, index) => {
      for (const heap of heaps) {
        const near =
          heap.y - heap.flight.up < scrollY + innerHeight * 1.4 &&
          heap.y + heap.flight.down > scrollY - innerHeight * 0.4
        const { canvas } = heap
        if (!near) {
          if (canvas.width > 1) canvas.width = 1
          if (heap.since) heap.since = 0
          canvas.dataset.dirty = ''
          continue
        }
        if (!heap.since && canvas.dataset.dirty === undefined) continue
        delete canvas.dataset.dirty
        if (draw(heap, index, now)) {
          moving = true
          canvas.dataset.dirty = ''
        }
      }
    })
    if (moving) wake()
  }

  function wake() {
    frameId ||= requestAnimationFrame(follow)
  }

  function repaint() {
    for (const { heaps } of months) for (const { canvas } of heaps) canvas.dataset.dirty = ''
    wake()
  }

  function rebuild() {
    build()
    // What had come is there again, lying still.
    months.forEach(({ heaps }, index) => {
      for (const heap of heaps) if (index < come) heap.since = 0
    })
    repaint()
  }

  build()
  repaint()
  const sizes = new ResizeObserver(() => {
    if (innerWidth !== builtWidth) return rebuild()
    if (Math.abs(page.offsetHeight - builtHeight) <= 2) return
    builtHeight = page.offsetHeight
    place()
    wake()
  })
  sizes.observe(page)
  const looks = new MutationObserver(() => requestAnimationFrame(repaint))
  looks.observe(root, { attributeFilter: ['class', 'data-palette'] })
  addEventListener('scroll', wake, { passive: true })

  return () => {
    sizes.disconnect()
    looks.disconnect()
    removeEventListener('scroll', wake)
    cancelAnimationFrame(frameId)
  }
}
