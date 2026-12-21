/**
 * Approximate weekly indexed values (Oct 2, 2026 = 100) illustrating the Oct–Dec 2026
 * Nvidia drawdown (>40% peak-to-trough) alongside a diversified S&P 500 index.
 * Labeled APPROXIMATE / illustrative in the figure caption; educational case study only.
 */
export interface NvdaWeek {
  week: number
  date: string
  nvda: number
  sp500: number
  event?: string
  prompt?: string
}

export const NVDA_2026: NvdaWeek[] = [
  { week: 0, date: 'Oct 2', nvda: 100, sp500: 100, event: 'Start of Q4 2026. Both indexed to 100.' },
  { week: 1, date: 'Oct 9', nvda: 104, sp500: 101 },
  { week: 2, date: 'Oct 16', nvda: 97, sp500: 100, event: 'Early rumors & governance headlines circulate.' },
  {
    week: 3,
    date: 'Oct 23',
    nvda: 84,
    sp500: 99,
    event: 'Scandal reports break broadly; stock down ~16% from Oct 2.',
    prompt: 'Your NVDA position is down 16% in two weeks while the S&P 500 barely moved. What do you do?',
  },
  { week: 4, date: 'Oct 30', nvda: 76, sp500: 100 },
  { week: 5, date: 'Nov 6', nvda: 71, sp500: 101 },
  {
    week: 6,
    date: 'Nov 13',
    nvda: 59,
    sp500: 100,
    event: 'Nov 12: CEO Jensen Huang resigns amid the scandal. Stock drops >40% from its Oct peak.',
    prompt: 'The CEO just resigned. Your position is down ~41%. Headlines say the AI era is over. What do you do?',
  },
  {
    week: 7,
    date: 'Nov 24',
    nvda: 75,
    sp500: 102,
    event: 'Nov 23: Board reinstates Jensen Huang. Sharp relief rally.',
    prompt: 'After a wild rebound, you are still down ~25% from October. What do you do?',
  },
  { week: 8, date: 'Dec 4', nvda: 81, sp500: 103 },
  { week: 9, date: 'Dec 11', nvda: 85, sp500: 104 },
  { week: 10, date: 'Dec 18', nvda: 88, sp500: 104, event: 'Late December: partial recovery, still volatile vs. the smooth index.' },
]
