const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const inrFmt2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** ₹1,24,500 — Indian digit grouping. */
export function inr(n: number | null | undefined, paise = false) {
  if (n === null || n === undefined || Number.isNaN(n)) return 'N/A'
  return (paise ? inrFmt2 : inrFmt).format(n)
}

export function pct(n: number | null, digits = 1) {
  if (n === null || !Number.isFinite(n)) return 'N/A'
  return `${n.toFixed(digits)}%`
}

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}
