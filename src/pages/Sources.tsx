import { SOURCE_LIST } from '../data/sources'

const GROUPS: { title: string; test: (publisher: string) => boolean }[] = [
  { title: 'Government & regulators', test: (p) => /IRS|Social Security|Franchise|Employment Development|Consumer Financial|Federal Student|Investor\.gov|FDIC|TreasuryDirect/.test(p) },
  { title: 'Company benefits (as publicly reported)', test: (p) => /Levels|Coldstream|Skloff|Google Careers/.test(p) },
  { title: 'Tax data', test: (p) => /Tax Foundation/.test(p) },
  { title: 'Market history', test: (p) => /Reuters|NVIDIA|Macrotrends/.test(p) },
  { title: 'Education & research', test: () => true },
]

export function Sources() {
  const used = new Set<string>()
  return (
    <div className="prose">
      <p className="lesson-kicker">Bibliography</p>
      <h1>Sources</h1>
      <p>
        Every number and rule on this site comes from one of the sources below. Lessons cite them as numbered footnotes; quizzes link them in each explanation. Primary
        sources (IRS, state agencies) win when sources disagree. Company benefits change often — always confirm in your own benefits portal.
      </p>
      {GROUPS.map((g) => {
        const items = SOURCE_LIST.filter((s) => !used.has(s.id) && g.test(s.publisher))
        items.forEach((s) => used.add(s.id))
        if (!items.length) return null
        return (
          <section key={g.title}>
            <h2>{g.title}</h2>
            <ul className="further" style={{ borderTop: 0, marginTop: 0, paddingTop: 0, listStyle: 'square' }}>
              {items.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                  </a>{' '}
                  <span className="muted">— {s.publisher}</span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <h2>Data notes</h2>
      <ul>
        <li>Federal brackets, standard deductions, and contribution limits for 2025, 2026, and 2027 are from IRS revenue procedures and notices.</li>
        <li>California brackets for 2025 and 2026 are from the Franchise Tax Board. 2027 brackets are estimated by indexing 2026 by 3.4% (CA CPI) until FTB publishes them.</li>
        <li>Other states use Tax Foundation's 2025 and 2026 tables; 2027 reuses 2026 and is labeled estimated. Local (city/county) income taxes are not included.</li>
        <li>The simulator ignores itemized deductions, credits (other than CA's personal exemption credit), AMT, and NIIT.</li>
      </ul>
    </div>
  )
}
