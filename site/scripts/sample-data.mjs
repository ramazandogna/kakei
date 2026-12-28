/** The invented year on the landing site's screens. Nobody's real money. */

const user = {
  id: '11111111-1111-4111-8111-111111111111',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'deniz@example.com',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-02T08:00:00Z',
}

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
const expires = Math.floor(Date.now() / 1000) + 86_400 * 30

/** Signed by nobody: it only has to look like a session to the client. */
export const session = {
  access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, exp: expires, role: 'authenticated' })}.x`,
  refresh_token: 'r',
  token_type: 'bearer',
  expires_in: 86_400 * 30,
  expires_at: expires,
  user,
}

/** The last evening of the year, so December is whole. */
export const TODAY = new Date(2026, 11, 31, 20)
/** The next morning: the fixed entries of January are waiting. */
export const NEW_MONTH = new Date(2027, 0, 1, 9)

const LANGS = ['tr', 'en', 'ja', 'zh']
/** The app's own presets (migration 0003), with konbini as a heading of its own. */
const CATEGORIES = [
  ['housing', null, 'out', 'indigo', 'house', ['Ev', 'Housing', '住居', '住房']],
  ['rent', 'housing', 'out', 'indigo', 'key-round', ['Kira', 'Rent', '家賃', '房租']],
  [
    'utilities',
    'housing',
    'out',
    'indigo',
    'plug-zap',
    ['Faturalar', 'Utilities', '光熱費', '水电费'],
  ],
  ['food', null, 'out', 'clay', 'utensils', ['Yeme içme', 'Food', '食費', '餐饮']],
  [
    'market',
    'food',
    'out',
    'clay',
    'shopping-basket',
    ['Market', 'Supermarket', 'スーパー', '超市'],
  ],
  ['eating', 'food', 'out', 'clay', 'utensils-crossed', ['Dışarıda', 'Eating out', '外食', '外食']],
  ['konbini', null, 'out', 'amber', 'store', ['Bakkal', 'Konbini', 'コンビニ', '便利店']],
  ['transport', null, 'out', 'teal', 'train-front', ['Ulaşım', 'Transport', '交通費', '交通']],
  ['health', null, 'out', 'sage', 'heart-pulse', ['Sağlık', 'Health', '医療', '医疗']],
  ['fun', null, 'out', 'rose', 'party-popper', ['Keyif', 'Fun', '娯楽', '娱乐']],
  ['other', null, 'out', 'slate', 'ellipsis', ['Diğer', 'Other', 'その他', '其他']],
  ['salary', null, 'in', 'sage', 'briefcase', ['Maaş', 'Salary', '給与', '工资']],
  ['side', null, 'in', 'teal', 'laptop', ['Ek gelir', 'Side income', '副収入', '副业']],
]

/** What each month spent, in yen. The last two are the ones that are compared. */
const MONTHS = {
  housing: [94200, 95100, 92800, 90600, 89700, 89900, 92400, 93600, 91100, 90200, 91200, 91600],
  food: [71400, 66200, 70300, 72800, 74600, 69900, 73200, 81500, 70100, 68800, 68500, 67300],
  konbini: [12000, 11000, 13000, 12000, 14000, 13000, 15000, 14000, 12000, 11000, 10000, 8000],
  transport: [11200, 10800, 12600, 13100, 18400, 11900, 14200, 32600, 12200, 11800, 12400, 13200],
  health: [4200, 9800, 3600, 5100, 4400, 6200, 3900, 4800, 7600, 5200, 6300, 5900],
  fun: [18600, 16400, 21200, 24900, 38700, 19800, 27400, 58300, 20600, 22100, 22500, 24000],
  other: [21400, 14700, 24500, 18200, 16300, 22600, 19900, 24200, 15400, 21900, 29300, 30000],
}
const SIDE = [0, 15000, 20000, 0, 25000, 20000, 0, 30000, 20000, 15000, 20000, 20000]

/** December, entry by entry: [day, category, yen, need or want, merchant, note]. */
const DECEMBER = [
  [
    31,
    'konbini',
    960,
    'want',
    ['Köşe bakkal', 'Corner shop'],
    ['Çay ve mandalina', 'Tea and mandarins'],
  ],
  [
    31,
    'market',
    8420,
    'need',
    ['Mahalle marketi', 'Neighbourhood market'],
    ['Yılbaşı sofrası', 'New Year dinner'],
  ],
  [30, 'transport', 1840, 'need', ['Tren', 'Train'], null],
  [30, 'fun', 5200, 'want', ['Sinema', 'Cinema'], null],
  [29, 'konbini', 1180, 'want', ['Köşe bakkal', 'Corner shop'], null],
  [28, 'eating', 6400, 'want', ['Ramenci', 'Ramen bar'], ['Mert’le', 'With Mert']],
  [27, 'market', 7360, 'need', ['Mahalle marketi', 'Neighbourhood market'], null],
  [26, 'other', 11400, 'want', ['Kitapçı', 'Bookshop'], ['Hediyeler', 'Presents']],
  [24, 'konbini', 870, 'want', ['Köşe bakkal', 'Corner shop'], null],
  [23, 'other', 18600, 'want', ['Oyuncakçı', 'Toy shop'], ['Yeğenlere', 'For my nieces']],
  [22, 'fun', 9800, 'want', ['Konser', 'Concert'], null],
  [21, 'eating', 5900, 'want', ['Köri evi', 'Curry house'], null],
  [20, 'side', 20000, null, ['Çeviri işi', 'Translation job'], null],
  [19, 'market', 8130, 'need', ['Mahalle marketi', 'Neighbourhood market'], null],
  [18, 'transport', 5000, 'need', ['Ulaşım kartı', 'Travel card'], null],
  [17, 'konbini', 1240, 'want', ['Köşe bakkal', 'Corner shop'], null],
  [
    15,
    'utilities',
    13600,
    'need',
    null,
    ['Elektrik, su, internet', 'Power, water, internet'],
    'fixed-utilities',
  ],
  [14, 'eating', 7100, 'want', ['Suşici', 'Sushi place'], null],
  [13, 'konbini', 990, 'need', ['Köşe bakkal', 'Corner shop'], null],
  [12, 'market', 9290, 'need', ['Mahalle marketi', 'Neighbourhood market'], null],
  [11, 'health', 5900, 'need', ['Diş hekimi', 'Dentist'], null],
  [9, 'konbini', 1310, 'want', ['Köşe bakkal', 'Corner shop'], null],
  [8, 'fun', 9000, 'want', ['Müze ve kahve', 'Museum and coffee'], null],
  [6, 'eating', 6300, 'want', ['Mahalle lokantası', 'Local diner'], null],
  [5, 'market', 8400, 'need', ['Mahalle marketi', 'Neighbourhood market'], null],
  [4, 'transport', 6360, 'need', ['Ulaşım kartı', 'Travel card'], null],
  [3, 'konbini', 1450, 'want', ['Köşe bakkal', 'Corner shop'], null],
  [1, 'rent', 78000, 'need', null, null, 'fixed-rent'],
  [1, 'salary', 280000, null, null, null, 'fixed-salary'],
]

const FIXED = [
  ['fixed-salary', 'salary', 280000, null, null, 1],
  ['fixed-rent', 'rent', 78000, 'need', null, 1],
  [
    'fixed-utilities',
    'utilities',
    13600,
    'need',
    ['Elektrik, su, internet', 'Power, water, internet'],
    15,
  ],
]

const pad = (number) => String(number).padStart(2, '0')
const spoken = (pair, lang) =>
  (pair && (lang === 'tr' ? pair[0] : lang === 'en' ? pair[1] : null)) || null

const uuid = (name) =>
  name &&
  `00000000-0000-4000-8000-${String(CATEGORIES.findIndex(([id]) => id === name) + 1).padStart(12, '0')}`

/** Rows as Supabase would return them, the same on every run. */
export function sampleData(lang, { empty = false, theme = 'light' } = {}) {
  const at = LANGS.indexOf(lang)
  const categories = CATEGORIES.map(([id, parent_id, direction, tone, icon, names], index) => ({
    id: uuid(id),
    user_id: user.id,
    parent_id: uuid(parent_id),
    name: names[at],
    direction,
    tone,
    icon,
    sort_order: index,
    archived_at: null,
    created_at: '2026-01-02T08:00:00Z',
  }))
  const kind = Object.fromEntries(categories.map((row) => [row.id, row.direction]))

  const transactions = []
  const add = (date, category_id, amount_minor, necessity, merchant, note, recurring_id = null) =>
    transactions.push({
      id: `t${String(9999 - transactions.length)}`,
      user_id: user.id,
      occurred_on: date,
      category_id: uuid(category_id),
      direction: kind[uuid(category_id)],
      amount_minor,
      necessity,
      merchant,
      note,
      recurring_id,
      created_at: `${date}T09:00:00Z`,
      updated_at: `${date}T09:00:00Z`,
    })

  for (const [day, category, yen, necessity, merchant, note, fixed] of DECEMBER) {
    add(
      `2026-12-${pad(day)}`,
      category,
      yen,
      necessity,
      spoken(merchant, lang),
      spoken(note, lang),
      fixed,
    )
  }
  for (let month = 10; month >= 0; month--) {
    const date = (day) => `2026-${pad(month + 1)}-${pad(day)}`
    const of = (name) => MONTHS[name][month]
    const split = (name, days, necessity, total = of(name)) => {
      const part = Math.floor(total / days.length / 10) * 10
      days.forEach((day, index) =>
        add(
          date(day),
          name,
          index ? part : total - part * (days.length - 1),
          necessity,
          null,
          null,
        ),
      )
    }
    const eating = Math.round((of('food') * 0.38) / 10) * 10
    split('konbini', [27, 23, 19, 16, 12, 8, 4], 'want')
    split('market', [26, 20, 13, 6], 'need', of('food') - eating)
    split('eating', [24, 17, 9], 'want', eating)
    split('fun', [22, 10], 'want')
    split('other', [25], 'want')
    split('transport', [18, 4], 'need')
    split('health', [11], 'need')
    add(date(15), 'utilities', of('housing') - 78000, 'need', null, null, 'fixed-utilities')
    if (SIDE[month]) add(date(20), 'side', SIDE[month], null, null, null)
    add(date(1), 'rent', 78000, 'need', null, null, 'fixed-rent')
    add(date(1), 'salary', 280000, null, null, null, 'fixed-salary')
  }
  transactions.sort(
    (a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.id.localeCompare(a.id),
  )

  const recurring_entries = FIXED.map(([id, category_id, amount_minor, necessity, note, day]) => ({
    id,
    user_id: user.id,
    category_id: uuid(category_id),
    direction: kind[uuid(category_id)],
    amount_minor,
    necessity,
    merchant: null,
    note: spoken(note, lang),
    day_of_month: day,
    archived_at: null,
    created_at: '2026-01-02T08:00:00Z',
  }))

  return {
    categories,
    transactions: empty ? [] : transactions,
    recurring_entries: empty ? [] : recurring_entries,
    profiles: [
      {
        id: user.id,
        display_name: 'Deniz',
        theme,
        currency: 'JPY',
        month_start_day: 1,
        locale: lang,
        created_at: '2026-01-02T08:00:00Z',
      },
    ],
  }
}

const sum = (rows) => rows.reduce((total, row) => total + row.amount_minor, 0)

/** The three Postgres functions the app calls, over the same rows. */
const RPC = {
  category_report({ transactions, categories }, { p_start, p_end, p_prev_start, p_prev_end }) {
    const within = (from, to) =>
      transactions.filter((row) => row.occurred_on >= from && row.occurred_on <= to)
    const [now, before] = [within(p_start, p_end), within(p_prev_start, p_prev_end)]
    return categories
      .map((category) => {
        const mine = (rows) => rows.filter((row) => row.category_id === category.id)
        return {
          category_id: category.id,
          parent_id: category.parent_id,
          name: category.name,
          direction: category.direction,
          tone: category.tone,
          icon: category.icon,
          current_minor: sum(mine(now)),
          previous_minor: sum(mine(before)),
          current_count: mine(now).length,
        }
      })
      .filter((row) => row.current_minor || row.previous_minor)
  },
  monthly_totals({ transactions }, { p_from, p_to }) {
    const out = new Map()
    const [year, month] = p_from.split('-').map(Number)
    for (let i = 0; i < 12; i++) {
      const date = new Date(year, month - 1 + i, 1)
      const start = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-01`
      if (start <= p_to) out.set(start, { period_start: start, in_minor: 0, out_minor: 0 })
    }
    for (const row of transactions) {
      const bucket = out.get(`${row.occurred_on.slice(0, 7)}-01`)
      if (bucket) bucket[`${row.direction}_minor`] += row.amount_minor
    }
    return [...out.values()].filter((row) => row.in_minor || row.out_minor)
  },
  pending_recurring({ transactions, recurring_entries }, { p_start, p_end }) {
    return recurring_entries
      .filter(
        (entry) =>
          !transactions.some(
            (row) =>
              row.recurring_id === entry.id &&
              row.occurred_on >= p_start &&
              row.occurred_on <= p_end,
          ),
      )
      .map((entry) => ({ ...entry, due_on: `${p_start.slice(0, 8)}${pad(entry.day_of_month)}` }))
  },
}

/** Answers every Supabase request of a browser context from `data`. */
export async function answerWith(context, data, { fail = false } = {}) {
  await context.route(/supabase\.co/, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const table = url.pathname.split('/').pop()
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': '*',
      'access-control-expose-headers': '*',
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (url.pathname.includes('/auth/'))
      return route.fulfill({ json: table === 'user' ? user : {}, headers })
    if (fail)
      return route.fulfill({
        status: 500,
        json: { message: 'sample failure', code: 'XX000' },
        headers,
      })
    if (url.pathname.includes('/rpc/')) {
      return route.fulfill({ json: RPC[table](data, request.postDataJSON() ?? {}), headers })
    }

    let rows = data[table] ?? []
    for (const [column, filter] of url.searchParams) {
      const [, operator, value] = /^(gte|lte|eq|is|in)\.(.*)$/.exec(filter) ?? []
      if (operator === 'gte') rows = rows.filter((row) => row[column] >= value)
      if (operator === 'lte') rows = rows.filter((row) => row[column] <= value)
      if (operator === 'eq') rows = rows.filter((row) => String(row[column]) === value)
      if (filter === 'not.is.null') rows = rows.filter((row) => row[column] !== null)
      if (operator === 'is') rows = rows.filter((row) => row[column] === null)
      if (operator === 'in')
        rows = rows.filter((row) => value.slice(1, -1).split(',').includes(String(row[column])))
    }
    const count = rows.length
    rows = rows.slice(0, Number(url.searchParams.get('limit') ?? rows.length))
    const single = (request.headers()['accept'] ?? '').includes('vnd.pgrst.object')
    return route.fulfill({
      json: single ? (rows[0] ?? {}) : rows,
      headers: { ...headers, 'content-range': `0-${rows.length}/${count}` },
    })
  })
}

// `node sample-data.mjs` checks that the figures agree with each other.
if (process.argv[1]?.endsWith('sample-data.mjs')) {
  const data = sampleData('en')
  const months = RPC.monthly_totals(data, { p_from: '2026-01-01', p_to: '2026-12-31' })
  console.table(months)
  const report = RPC.category_report(data, {
    p_start: '2026-12-01',
    p_end: '2026-12-31',
    p_prev_start: '2026-11-01',
    p_prev_end: '2026-11-30',
  })
  console.table(
    report.map(({ name, current_minor, previous_minor }) => ({
      name,
      current_minor,
      previous_minor,
    })),
  )
}
