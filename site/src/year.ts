/**
 * The sample year in thousands of yen: what came in and what went out, month by
 * month. The same figures as the Insights screen on the phones.
 */
const IN = [280, 295, 300, 280, 305, 300, 280, 310, 300, 295, 300, 300]
const OUT = [233, 224, 238, 236.7, 256.1, 233.3, 246, 309, 229, 231, 240.2, 240]

let sum = 0
export const YEAR = IN.map((income, month) => {
  const spent = OUT[month]!
  const kept = Math.round((income - spent) * 10) / 10
  sum = Math.round((sum + kept) * 10) / 10
  return { income: income * 1000, spent: spent * 1000, kept: kept * 1000, balance: sum * 1000 }
})
