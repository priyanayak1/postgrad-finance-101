export const usd = (n: number, opts: { compact?: boolean; cents?: boolean } = {}) => {
  if (!Number.isFinite(n)) return '—'
  if (opts.compact && Math.abs(n) >= 1000) {
    const abs = Math.abs(n)
    const s = abs >= 1e6 ? `${(abs / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}M` : `${(abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1)}k`
    return `${n < 0 ? '−' : ''}$${s.replace('.0', '')}`
  }
  const s = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: opts.cents ? 2 : 0,
    maximumFractionDigits: opts.cents ? 2 : 0,
  })
  return `${n < 0 ? '−' : ''}$${s}`
}

export const pct = (n: number, digits = 1) => `${(n * 100).toFixed(digits).replace(/\.0+$/, '')}%`
