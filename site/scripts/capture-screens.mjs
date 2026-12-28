/**
 * Writes site/public/screens.json: the app's own screens, with sample data, as
 * markup and styles the landing site can repaint. Run it after the app's look
 * has changed:
 *
 *   pnpm site:screens
 *
 * It builds the app with a placeholder backend and answers that itself, so it
 * needs no account and reaches no server. The first time, the browser has to be
 * there: `pnpm exec playwright install chromium`.
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'
import { preview } from 'vite'

import { NEW_MONTH, TODAY, answerWith, sampleData, session } from './sample-data.mjs'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const SCREENS = { month: '', ledger: 'ledger', insights: 'insights', profile: 'profile', fixed: '' }

const outDir = mkdtempSync(join(tmpdir(), 'kakei-screens-'))
execFileSync('pnpm', ['exec', 'vite', 'build', '--outDir', outDir, '--logLevel', 'warn'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_SUPABASE_URL: 'https://example.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'placeholder',
  },
})
const server = await preview({
  root: ROOT,
  build: { outDir },
  preview: { port: 4899, strictPort: true },
  logLevel: 'warn',
})
const browser = await chromium.launch()

/** In the page: its styles, resolved for this one screen size, and its markup. */
function readScreen() {
  const properties = []
  const resolve = (rules) =>
    [...rules]
      .map((rule) => {
        if (rule instanceof CSSPropertyRule) {
          properties.push(rule.cssText)
          return ''
        }
        if (rule instanceof CSSMediaRule) {
          const query = rule.conditionText
          if (/reduced|print|forced/.test(query)) return ''
          if (/width|height|hover|pointer|orientation/.test(query)) {
            return matchMedia(query).matches ? resolve(rule.cssRules) : ''
          }
        }
        if (rule instanceof CSSStyleRule) return rule.cssText
        if (
          rule instanceof CSSMediaRule ||
          rule instanceof CSSLayerBlockRule ||
          rule instanceof CSSSupportsRule
        ) {
          const inner = resolve(rule.cssRules)
          return inner.trim() && `${rule.cssText.slice(0, rule.cssText.indexOf('{'))}{${inner}}`
        }
        return rule.cssText
      })
      .filter(Boolean)
      .join('\n')
  const styles = [...document.styleSheets].map((sheet) => resolve(sheet.cssRules))

  for (const element of document.querySelectorAll('#app *')) {
    const box = element.getBoundingClientRect()
    if (box.top > 900 && box.height) element.setAttribute('data-below', '')
  }
  for (const input of document.querySelectorAll('#app input:checked')) {
    input.setAttribute('checked', '')
  }

  const app = document.querySelector('#app').cloneNode(true)
  for (const element of app.querySelectorAll('[data-below], aside, script')) element.remove()
  for (const element of app.querySelectorAll('.sr-only:not(input)')) element.remove()
  // A picture of a screen has nothing to announce, follow or submit. Ids stay
  // only where a gradient is referred to.
  const drop =
    'aria-label data-date disabled href target rel for aria-describedby aria-labelledby xmlns title'
  for (const element of app.querySelectorAll('*')) {
    for (const name of drop.split(' ')) element.removeAttribute(name)
    if (!element.matches('input')) element.removeAttribute('type')
    if (!element.closest('defs')) element.removeAttribute('id')
  }
  const comments = document.createTreeWalker(app, NodeFilter.SHOW_COMMENT)
  const found = []
  while (comments.nextNode()) found.push(comments.currentNode)
  for (const comment of found) comment.remove()

  return { styles, properties, html: app.innerHTML }
}

/** In a blank page: the rules that any of the screens uses. */
function keepUsed({ sheets, html }) {
  document.body.innerHTML = html
  const used = (selector) => {
    if (/:root|:host|\.dark|data-palette|^\s*\*|html|body|#app/.test(selector)) return true
    if (/hover|focus|active|disabled|webkit|file-selector/.test(selector)) return false
    const element = selector.replace(
      /::?(before|after|placeholder|backdrop|marker|selection)(?![\w-])/g,
      '',
    )
    try {
      return !!document.querySelector(element)
    } catch {
      return true
    }
  }
  const walk = (rules) =>
    [...rules]
      .map((rule) => {
        if (rule instanceof CSSKeyframesRule || rule instanceof CSSFontFaceRule) return ''
        if (rule instanceof CSSStyleRule) {
          const keep = rule.selectorText.split(/,(?![^(]*\))/).filter(used)
          return keep.length && keep.join(',') + rule.cssText.slice(rule.selectorText.length)
        }
        if (rule.cssRules) {
          const head = rule.cssText.slice(0, rule.cssText.indexOf('{'))
          const inner = walk(rule.cssRules)
          // An empty layer still says where it stands in the order.
          return inner.trim() || head.startsWith('@layer') ? `${head}{${inner}}` : ''
        }
        return rule.cssText
      })
      .filter(Boolean)
      .join('\n')

  const kept = sheets.map((text) => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(text)
    return walk(sheet.cssRules)
  })
  return [...new Set(kept)].filter((text) => text.trim()).join('\n')
}

try {
  const styles = new Set()
  const properties = new Set()
  const out = { tr: {}, en: {} }

  for (const lang of ['tr', 'en']) {
    await Promise.all(
      Object.entries(SCREENS).map(async ([name, path]) => {
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
          locale: lang === 'tr' ? 'tr-TR' : 'en-GB',
          reducedMotion: 'reduce',
          serviceWorkers: 'block',
        })
        await context.clock.setFixedTime(name === 'fixed' ? NEW_MONTH : TODAY)
        await answerWith(context, sampleData(lang))
        await context.addInitScript((stored) => {
          localStorage.setItem('sb-example-auth-token', stored)
          localStorage.setItem('rei-remember', 'true')
          localStorage.setItem('kakei-onboarding-v2', 'done')
          localStorage.setItem('kakei-theme', 'light')
        }, JSON.stringify(session))
        const page = await context.newPage()
        await page.goto(`http://localhost:4899/app/${path}`)
        await page.locator('nav').first().waitFor()
        await page.waitForLoadState('networkidle')
        await page.waitForTimeout(800)
        const screen = await page.evaluate(readScreen)
        out[lang][name] = screen.html
        for (const sheet of screen.styles) styles.add(sheet)
        for (const rule of screen.properties) properties.add(rule)
        await context.close()
      }),
    )
  }

  const html = Object.values(out)
    .flatMap((screens) => Object.values(screens))
    .join('')
  const blank = await browser.newPage()
  const css = (await blank.evaluate(keepUsed, { sheets: [...styles], html }))
    // The app's document becomes one box of the page.
    .replace(/:root|:host/g, '.snap')
    .replace(/(^|[\s,}{])(html|body|#app)(?=[\s,{:])/g, '$1.snap')
    .replace(/100(dvh|svh|vh)/g, '844px')

  // Rows carry the same long class list; each is written once.
  const uses = new Map()
  for (const [, list] of html.matchAll(/class="([^"]{60,})"/g)) {
    uses.set(list, (uses.get(list) ?? 0) + 1)
  }
  const words = [...uses].filter(([, count]) => count > 5).map(([list]) => list)
  for (const screens of Object.values(out)) {
    for (const name of Object.keys(screens)) {
      words.forEach((list, index) => {
        screens[name] = screens[name].replaceAll(`class="${list}"`, `class="~${index}"`)
      })
    }
  }

  const file = join(ROOT, 'site/public/screens.json')
  writeFileSync(file, JSON.stringify({ css, props: [...properties].join('\n'), words, ...out }))
  console.log(`screens.json written, ${Math.round(css.length / 1024)} kB of styles`)
} finally {
  await browser.close()
  await server.close()
  rmSync(outDir, { recursive: true })
}
