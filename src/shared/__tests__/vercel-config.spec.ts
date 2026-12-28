import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * `vercel.json` is deployment configuration, so nothing in the app imports it
 * and no type checker looks at it. It is validated against a remote schema at
 * deploy time — by which point a mistake is a failed build, or worse a
 * successful one that serves the wrong thing.
 *
 * Two rules have already cost a broken deploy each: a `//` comment key, which
 * the schema rejects outright, and a blanket rewrite, which answered requests
 * for missing chunks with `index.html` and a 200.
 */

// Vitest runs from the project root, which is where the config lives — the
// same way `supabase-client.spec.ts` reads vite.config.ts.
const config: unknown = JSON.parse(readFileSync('vercel.json', 'utf8'))

interface VercelConfig {
  redirects: { source: string; destination: string }[]
  rewrites: { source: string; destination: string }[]
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

const vercel = config as VercelConfig

/** Every property name in the file, at any depth. */
function keys(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(keys)

  if (typeof node === 'object' && node !== null) {
    return Object.entries(node).flatMap(([key, value]) => [key, ...keys(value)])
  }

  return []
}

describe('vercel.json', () => {
  it('carries no comment keys — the schema rejects any it does not define', () => {
    // JSON has no comments, and Vercel does not make an exception. A `//` key
    // anywhere fails the build with "should NOT have additional property".
    expect(keys(config).filter((key) => key.startsWith('//'))).toEqual([])
  })

  describe('the SPA rewrite', () => {
    const pattern = new RegExp(`^${vercel.rewrites[0]?.source ?? ''}$`)

    it.each(['/app/', '/app/ledger', '/app/insights', '/app/settings', '/app/anything'])(
      'answers %s with the shell, because every route is client-side',
      (path) => {
        expect(pattern.test(path)).toBe(true)
      },
    )

    it.each([
      '/app/assets/index-DuanxngM.js',
      '/app/assets/MonthView-C_S-70J8.js',
      '/app/assets/index-abc.css',
      '/app/sw.js',
      '/app/workbox-2fbc6a65.js',
      '/app/manifest.webmanifest',
    ])('leaves %s alone, so a missing one 404s instead of returning HTML', (path) => {
      // A rewrite here is what produced "Expected a JavaScript-or-Wasm module
      // script but the server responded with a MIME type of text/html" for
      // every tab left open across a deploy.
      expect(pattern.test(path)).toBe(false)
    })
  })

  it.each(['/', '/en', '/sw.js', '/screens.json'])('leaves %s to the landing site', (path) => {
    for (const { source } of vercel.rewrites) {
      expect(new RegExp(`^${source}$`).test(path)).toBe(false)
    }
  })

  it.each(['ledger', 'insights', 'profile', 'settings', 'login', 'signup'])(
    'sends the old address of /%s to the new one',
    (screen) => {
      const moved = vercel.redirects.find(({ destination }) => destination === '/app/:screen')
      const screens = /^\/:screen\((.*)\)$/.exec(moved?.source ?? '')?.[1]?.split('|')

      expect(screens).toContain(screen)
    },
  )

  describe('caching', () => {
    const ruleFor = (path: string) =>
      vercel.headers.find(({ source }) => new RegExp(`^${source}$`).test(path))?.headers[0]
        ?.value ?? ''

    it.each(['/', '/en', '/app/', '/sw.js', '/app/sw.js'])('never caches %s', (source) => {
      // The entry document is the only file that knows which hashed chunks
      // belong to this build. A cached copy keeps asking for the previous one.
      expect(ruleFor(source)).toMatch(/max-age=0/)
      expect(ruleFor(source)).toMatch(/must-revalidate/)
    })

    it.each(['/assets/index-a1.js', '/app/assets/index-a1.js'])('caches %s forever', (path) => {
      // The content behind a hashed name can never change, so revalidating is
      // pure latency.
      expect(ruleFor(path)).toMatch(/immutable/)
      expect(ruleFor(path)).toMatch(/max-age=31536000/)
    })
  })
})
