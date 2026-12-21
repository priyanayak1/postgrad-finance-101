import { useState } from 'react'
import { AxisBottom, AxisLeft, Callout, INK, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Strategy } from '../../components/lesson/blocks'
import { KeyPoints } from '../../components/widgets/controls'
import { NVDA_2026 } from '../../data/nvda2026'
import { usd } from '../../lib/format'
import type { Unit } from '../types'

type Action = 'hold' | 'sell' | 'buy'

/** Fig 10.1 — Interactive week-by-week "Would you hold?" stepper on NVDA Oct–Dec 2026. */
function WouldYouHold() {
  const [step, setStep] = useState(0)
  const [choices, setChoices] = useState<Record<number, Action>>({})
  const cur = NVDA_2026[step]
  const visible = NVDA_2026.slice(0, step + 1)
  const needsChoice = Boolean(cur.prompt) && !choices[step]

  // Simulate $10,000 starting portfolio based on user's choices
  const simUser = () => {
    let shares = 100 // $10,000 at index 100
    let cash = 0
    for (let i = 0; i <= step; i++) {
      const a = choices[i]
      const p = NVDA_2026[i].nvda
      if (a === 'sell' && shares > 0) {
        cash += shares * p
        shares = 0
      } else if (a === 'buy') {
        const add = 2000 // extra $2k deployed on dip
        shares += add / p
        cash -= add
      }
    }
    const endPrice = NVDA_2026[step].nvda
    return { value: shares * endPrice + cash, invested: 10000 - Math.min(0, cash), soldOut: shares === 0 }
  }

  const user = simUser()
  const holdVal = 100 * cur.nvda
  const spVal = 100 * cur.sp500

  const W = 580
  const H = 250
  const m = { l: 56, r: 24, t: 20, b: 44 }
  const x = scaleLinear([0, NVDA_2026.length - 1], [m.l, W - m.r])
  const y = scaleLinear([50, 115], [H - m.b, m.t])

  const choose = (a: Action) => {
    setChoices((prev) => ({ ...prev, [step]: a }))
    if (step < NVDA_2026.length - 1) setStep(step + 1)
  }

  return (
    <Figure
      n="10.1"
      title="Indexed price path (Oct 2, 2026 = 100): NVDA vs. S&P 500 — step through week by week."
      sources={['macrotrends-nvda', 'nvda-ir']}
      note="APPROXIMATE / illustrative weekly index values for educational study only. Not a recommendation to buy or sell any security."
      wide
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Week ${step} (${cur.date}): NVDA at ${cur.nvda}, S&P 500 at ${cur.sp500}.`}>
        <AxisLeft ticks={[50, 65, 80, 95, 110]} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => `${v}`} grid={W - m.l - m.r} label="index (Oct 2 = 100)" />
        <line x1={m.l} x2={W - m.r} y1={y(100)} y2={y(100)} stroke={INK} strokeOpacity="0.25" strokeDasharray="3 3" />
        <polyline points={visible.map((d) => `${x(d.week)},${y(d.sp500)}`).join(' ')} fill="none" stroke="var(--moss)" strokeWidth="2.2" strokeDasharray="5 3" />
        <polyline points={visible.map((d) => `${x(d.week)},${y(d.nvda)}`).join(' ')} fill="none" stroke="var(--terracotta)" strokeWidth={STROKE + 1} />
        {visible.map((d) => (
          <circle key={d.week} cx={x(d.week)} cy={y(d.nvda)} r={d.week === step ? 4.5 : 2.5} fill={choices[d.week] ? 'var(--pollen)' : 'var(--terracotta)'} stroke={INK} strokeWidth="1" />
        ))}
        {step >= 6 && (
          <Callout x={x(6)} y={y(59)} dx={16} dy={10}>
            Nov 12: CEO resigns (−41%)
          </Callout>
        )}
        {step >= 7 && (
          <Callout x={x(7)} y={y(75)} dx={14} dy={-16}>
            Nov 23: reinstated
          </Callout>
        )}
        <AxisBottom ticks={[0, 2, 4, 6, 8, 10]} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => NVDA_2026[v]?.date ?? ''} label="2026 timeline" />
      </svg>

      <div className="block block-note" style={{ margin: '0.8rem 0' }}>
        <span className="block-label">{cur.date}, 2026</span>
        <div>
          <p style={{ marginBottom: cur.prompt ? '0.6rem' : 0 }}>
            <strong>NVDA: {cur.nvda}</strong> ({cur.nvda - 100 >= 0 ? `+${cur.nvda - 100}%` : `${cur.nvda - 100}%`}) · S&amp;P 500: {cur.sp500}.{' '}
            {cur.event ?? 'Markets digest the latest headlines.'}
          </p>
          {cur.prompt && !choices[step] && (
            <div>
              <p style={{ marginBottom: '0.5rem' }}>
                <em>{cur.prompt}</em>
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" onClick={() => choose('hold')}>
                  Hold
                </button>
                <button type="button" onClick={() => choose('sell')}>
                  Panic sell to cash
                </button>
                <button type="button" onClick={() => choose('buy')}>
                  Buy $2,000 more
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div className="readout" style={{ marginTop: 0 }}>
          <span>
            Your $10k path: <b>{usd(user.value)}</b>
          </span>
          <span>
            Pure NVDA hold: <b>{usd(holdVal)}</b>
          </span>
          <span>
            S&amp;P 500 index: <b>{usd(spVal)}</b>
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {step < NVDA_2026.length - 1 ? (
            <button type="button" className="btn-primary" disabled={needsChoice} onClick={() => setStep(step + 1)}>
              Next week →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStep(0)
                setChoices({})
              }}
            >
              Replay timeline
            </button>
          )}
        </div>
      </div>
      <Legend items={[{ label: 'NVDA (single stock, approximate)', fill: 'var(--terracotta)' }, { label: 'S&P 500 index (diversified, dashed)', fill: 'var(--moss)' }]} />
    </Figure>
  )
}

/** Fig 10.2 — Why panic-selling hurts: missing the market's best days. */
function MissedDays() {
  // Illustrative relative ending wealth of $10,000 over ~20 years (J.P. Morgan Guide to Retirement pattern).
  const bars = [
    { label: 'Fully invested', val: 100, fill: 'var(--sage)' },
    { label: 'Missed 10 best days', val: 54, fill: 'var(--pollen)' },
    { label: 'Missed 20 best days', val: 33, fill: 'var(--clay)' },
    { label: 'Missed 30 best days', val: 21, fill: 'var(--terracotta)' },
  ]
  const W = 560
  const rowH = 34
  const m = { l: 165, r: 65, t: 10, b: 10 }
  const barW = W - m.l - m.r
  const H = m.t + bars.length * rowH + m.b
  const x = scaleLinear([0, 100], [0, barW])
  return (
    <Figure
      n="10.2"
      title="Relative 20-year S&P 500 ending wealth when missing the market's best days (illustrative, fully invested = 100)."
      sources={['jpm-missed-days', 'dalbar']}
      note="Seven of the 10 best market days historically occur within two weeks of the 10 worst days."
      wide
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Fully invested 100, missed 10 best days 54, missed 20 best days 33, missed 30 best days 21.">
        {bars.map((b, i) => {
          const y = m.t + i * rowH
          return (
            <g key={b.label}>
              <text x={m.l - 10} y={y + 18} textAnchor="end" fontSize="12" fill={INK}>
                {b.label}
              </text>
              <rect x={m.l} y={y + 5} width={x(b.val)} height={18} fill={b.fill} stroke={INK} strokeWidth={STROKE - 0.2} />
              <text x={m.l + x(b.val) + 8} y={y + 18} fontFamily="var(--mono)" fontSize="11" fill={INK}>
                {b.val}%
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <Block kind="warn">
        <strong>Historical case study only.</strong> This unit uses Nvidia's 2025–2026 swings to teach risk management and investor psychology. It is <em>not</em> a
        recommendation to buy, hold, or sell NVDA or any other stock. Past performance does not predict future results.
      </Block>

      <p>
        Everybody wants to know: <em>"What should we have done during the Nvidia scandal?"</em> The honest answer starts <em>before</em> the scandal ever happened. Even the
        strongest company on Earth can drop 40% in a month from a headline nobody could predict.
      </p>

      <h2>Two real shocks in two years</h2>
      <ul>
        <li>
          <Fact /> <strong>Jan 27, 2025 (DeepSeek shock):</strong> Nvidia fell roughly 17% in a single trading day — wiping out nearly $600 billion in market value —
          after China's DeepSeek released a competitive AI model trained at lower reported cost.
          <Cite id="reuters-deepseek" />
        </li>
        <li>
          <Fact /> <strong>Oct–Dec 2026 (Governance &amp; CEO scandal):</strong> Nvidia dropped more than 40% peak-to-trough amid a scandal involving CEO Jensen Huang,
          who resigned on November 12, 2026 before being reinstated by the board on November 23, 2026.
        </li>
      </ul>

      <WouldYouHold />

      <h2>What the case study actually teaches</h2>
      <ol>
        <li>
          <Strategy>diversification</Strategy> <strong>Single-stock risk is uncompensated.</strong> Notice the green dashed line in Figure 10.1: an S&amp;P 500 index
          holder barely felt a ripple during a 40% single-company crash — even though Nvidia was one of the largest stocks in the index.
        </li>
        <li>
          <Strategy>panic selling</Strategy> <strong>Selling after a 40% crash locks in the worst moment.</strong> If you sold on November 13, you missed the November 23
          rebound entirely. J.P. Morgan's research shows the market's best days cluster right next to its worst days.
          <Cite id="jpm-missed-days" />
          <Cite id="dalbar" />
        </li>
        <li>
          <Strategy>position sizing</Strategy> <strong>Never let one stock (especially your employer) be more than ~5–10% of your net worth.</strong> If a 40% drop
          would make you lose sleep or sell in panic, the position was too big to begin with.
        </li>
        <li>
          <Strategy>written plan</Strategy> <strong>Write a 5-line Investment Policy Statement (IPS) when you're calm:</strong> your target allocation (e.g., 90% broad
          index ETFs / 10% bonds), when you rebalance, and a rule not to trade on breaking news.
        </li>
      </ol>

      <MissedDays />

      <KeyPoints
        items={[
          'Even elite companies can drop 17% in a day (DeepSeek, Jan 2025) or >40% in weeks (CEO scandal, late 2026).',
          'Diversification (index funds) absorbs single-company shocks automatically.',
          'Time in the market beats timing the market — the best rebound days cluster right after the worst crashes.',
          'Cap any single stock (including employer RSUs) at a size you can comfortably watch drop 50%.',
        ]}
      />
    </>
  )
}

export const unit10: Unit = {
  id: 10,
  title: 'Market Behavior: the Nvidia 2026 Case Study',
  blurb: 'Week by week through a 40% drop. Would you have held?',
  minutes: 11,
  accent: 'var(--terracotta)',
  sources: ['reuters-deepseek', 'macrotrends-nvda', 'nvda-ir', 'jpm-missed-days', 'dalbar'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'During the Oct–Dec 2026 Nvidia drawdown (>40%), why did an S&P 500 index investor barely experience a drop?',
      options: [
        'Nvidia is not in the S&P 500',
        'Diversification spreads risk across ~500 companies so one company’s crisis has limited impact',
        'Index funds are FDIC insured',
        'Index funds automatically short falling stocks',
      ],
      answer: 1,
      explain: 'Broad diversification turns catastrophic single-company headlines into minor noise.',
      source: 'dalbar',
    },
    {
      type: 'tf',
      prompt: 'Historically, the stock market’s best single-day rebounds tend to happen during calm bull markets, far away from crash days.',
      answer: false,
      explain: 'J.P. Morgan data shows the majority of the best days happen within two weeks of the worst days — panic sellers usually miss the rebound.',
      source: 'jpm-missed-days',
    },
    {
      type: 'mcq',
      prompt: 'What is the most reliable defense against panicking during a sudden 40% single-stock scandal?',
      options: [
        'Check prices every 10 minutes',
        'Keep single-stock positions small (or stick to broad index funds) and follow a written plan',
        'Wait for headlines to turn positive before buying back in',
        'Hold 100% cash forever',
      ],
      answer: 1,
      explain: 'Position sizing and diversification before a crisis prevent forced emotional decisions during one.',
      source: 'dalbar',
    },
    {
      type: 'mcq',
      prompt: 'Roughly how much did Nvidia drop in a single day during the Jan 27, 2025 DeepSeek sell-off?',
      options: ['~2%', '~17% (~$600B market value)', '~65%', '~0.5%'],
      answer: 1,
      explain: 'NVDA fell roughly 17% in one session, shedding nearly $600 billion in market capitalization.',
      source: 'reuters-deepseek',
    },
  ],
}
