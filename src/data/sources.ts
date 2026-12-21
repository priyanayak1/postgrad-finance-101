import { extra as extraA } from './sources-extra/a'
import { extra as extraB } from './sources-extra/b'
import { extra as extraC } from './sources-extra/c'
import { extra as extraD } from './sources-extra/d'

/**
 * Every external reference used on the site. Lessons cite these by id with <Cite id="..." />.
 * Keep titles short and real; URLs must be public pages.
 */
export interface Source {
  id: string
  title: string
  publisher: string
  url: string
}

const list: Source[] = [
  // IRS / government
  { id: 'irs-401k-limits', title: '401(k) limit increases (COLA) — retirement plan contribution limits', publisher: 'IRS', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500' },
  { id: 'irs-cola-table', title: 'COLA increases for dollar limitations on benefits and contributions', publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/cola-increases-for-dollar-limitations-on-benefits-and-contributions' },
  { id: 'irs-415c', title: 'Retirement topics — contributions (section 415(c) limit)', publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-contributions' },
  { id: 'irs-brackets', title: 'Federal income tax rates and brackets', publisher: 'IRS', url: 'https://www.irs.gov/filing/federal-income-tax-rates-and-brackets' },
  { id: 'irs-std-deduction', title: 'Standard deduction', publisher: 'IRS', url: 'https://www.irs.gov/taxtopics/tc551' },
  { id: 'irs-roth-ira', title: 'Amount of Roth IRA contributions that you can make', publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/amount-of-roth-ira-contributions-that-you-can-make-for-2025' },
  { id: 'irs-ira-overview', title: 'Traditional and Roth IRAs', publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/traditional-and-roth-iras' },
  { id: 'irs-roth-401k', title: 'Roth comparison chart (Roth 401(k) vs Roth IRA vs pre-tax)', publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/roth-comparison-chart' },
  { id: 'irs-form-8606', title: 'About Form 8606, Nondeductible IRAs (pro-rata rule)', publisher: 'IRS', url: 'https://www.irs.gov/forms-pubs/about-form-8606' },
  { id: 'irs-notice-2014-54', title: 'Notice 2014-54 — allocation of after-tax amounts to rollovers', publisher: 'IRS', url: 'https://www.irs.gov/pub/irs-drop/n-14-54.pdf' },
  { id: 'irs-pub-969', title: 'Publication 969 — HSAs and other tax-favored health plans', publisher: 'IRS', url: 'https://www.irs.gov/publications/p969' },
  { id: 'irs-pub-525', title: 'Publication 525 — taxable and nontaxable income (stock options, RSUs)', publisher: 'IRS', url: 'https://www.irs.gov/publications/p525' },
  { id: 'irs-pub-15', title: 'Publication 15 — supplemental wage withholding (22% / 37%)', publisher: 'IRS', url: 'https://www.irs.gov/publications/p15' },
  { id: 'irs-cap-gains', title: 'Topic 409 — capital gains and losses', publisher: 'IRS', url: 'https://www.irs.gov/taxtopics/tc409' },
  { id: 'irs-wash-sale', title: 'Publication 550 — wash sales', publisher: 'IRS', url: 'https://www.irs.gov/publications/p550' },
  { id: 'irs-w4', title: 'Tax Withholding Estimator', publisher: 'IRS', url: 'https://www.irs.gov/individuals/tax-withholding-estimator' },
  { id: 'irs-catchup-roth', title: 'Final regulations on Roth catch-up contributions (SECURE 2.0 §603)', publisher: 'IRS', url: 'https://www.irs.gov/newsroom/treasury-irs-issue-final-regulations-on-new-roth-catch-up-rule-other-secure-2point0-act-provisions' },
  { id: 'irs-savers-match', title: "Saver's Match (SECURE 2.0, starting 2027)", publisher: 'IRS', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-savings-contributions-savers-credit' },
  { id: 'ssa-wage-base', title: 'Contribution and benefit base', publisher: 'Social Security Administration', url: 'https://www.ssa.gov/oact/cola/cbb.html' },
  { id: 'ftb-rates', title: 'California tax rate schedules', publisher: 'CA Franchise Tax Board', url: 'https://www.ftb.ca.gov/forms/tax-rate-schedules.html' },
  { id: 'ftb-hsa', title: 'California does not conform to federal HSA rules', publisher: 'CA Franchise Tax Board', url: 'https://www.ftb.ca.gov/forms/2024/2024-3805p-instructions.html' },
  { id: 'edd-sdi', title: 'State Disability Insurance contribution rates', publisher: 'CA Employment Development Department', url: 'https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/' },
  { id: 'tf-states-2026', title: 'State individual income tax rates and brackets, 2026', publisher: 'Tax Foundation', url: 'https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/' },
  { id: 'tf-states-2025', title: 'State individual income tax rates and brackets, 2025', publisher: 'Tax Foundation', url: 'https://taxfoundation.org/data/all/state/state-income-tax-rates/' },
  { id: 'cfpb-credit', title: 'What is a credit score?', publisher: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-score-en-315/' },
  { id: 'cfpb-credit-report', title: 'Get your free credit reports (AnnualCreditReport.com)', publisher: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/consumer-tools/credit-reports-and-scores/' },
  { id: 'studentaid-repay', title: 'Student loan repayment plans', publisher: 'Federal Student Aid', url: 'https://studentaid.gov/manage-loans/repayment/plans' },
  { id: 'investor-gov-compound', title: 'Compound interest calculator', publisher: 'Investor.gov (SEC)', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
  { id: 'investor-gov-etf', title: 'Exchange-traded funds (ETFs) — investor bulletin', publisher: 'Investor.gov (SEC)', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-1' },
  { id: 'investor-gov-diversify', title: 'Asset allocation, diversification, and rebalancing', publisher: 'Investor.gov (SEC)', url: 'https://www.investor.gov/additional-resources/general-resources/publications-research/info-sheets/beginners-guide-asset' },
  { id: 'fdic-insurance', title: 'Deposit insurance FAQs', publisher: 'FDIC', url: 'https://www.fdic.gov/resources/deposit-insurance/faq' },
  { id: 'treasury-ibonds', title: 'I bonds and Treasury bills', publisher: 'TreasuryDirect', url: 'https://www.treasurydirect.gov/savings-bonds/i-bonds/' },
  // Education / community
  { id: 'khan-finance', title: 'Personal finance course', publisher: 'Khan Academy', url: 'https://www.khanacademy.org/college-careers-more/personal-finance' },
  { id: 'bogleheads-flowchart', title: 'Prime directive / order of operations flowchart', publisher: 'r/personalfinance wiki', url: 'https://www.reddit.com/r/personalfinance/wiki/commontopics/' },
  { id: 'bogleheads-mega', title: 'Mega backdoor Roth', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Mega-backdoor_Roth' },
  { id: 'bogleheads-backdoor', title: 'Backdoor Roth', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Backdoor_Roth' },
  { id: 'bogleheads-3fund', title: 'Three-fund portfolio', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Three-fund_portfolio' },
  { id: 'bogleheads-placement', title: 'Tax-efficient fund placement', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Tax-efficient_fund_placement' },
  { id: 'bogleheads-rsu', title: 'Restricted stock units', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Restricted_stock_units' },
  { id: 'bogleheads-tlh', title: 'Tax loss harvesting', publisher: 'Bogleheads wiki', url: 'https://www.bogleheads.org/wiki/Tax_loss_harvesting' },
  { id: 'spiva', title: 'SPIVA U.S. scorecard (active vs. index funds)', publisher: 'S&P Dow Jones Indices', url: 'https://www.spglobal.com/spdji/en/research-insights/spiva/' },
  { id: 'dalbar', title: 'Time in the market vs. timing the market', publisher: 'Schwab Center for Financial Research', url: 'https://www.schwab.com/learn/story/does-market-timing-work' },
  { id: 'jpm-missed-days', title: 'Guide to Retirement — impact of missing the best days', publisher: 'J.P. Morgan Asset Management', url: 'https://am.jpmorgan.com/us/en/asset-management/adv/insights/retirement-insights/guide-to-retirement/' },
  // Companies
  { id: 'levels-google', title: 'Google benefits (401k match, HSA, perks)', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/google/benefits' },
  { id: 'levels-meta', title: 'Meta benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/facebook/benefits' },
  { id: 'levels-microsoft', title: 'Microsoft benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/microsoft/benefits' },
  { id: 'levels-apple', title: 'Apple benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/apple/benefits' },
  { id: 'levels-netflix', title: 'Netflix benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/netflix/benefits' },
  { id: 'levels-amazon', title: 'Amazon benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/amazon/benefits' },
  { id: 'levels-nvidia', title: 'Nvidia benefits', publisher: 'Levels.fyi', url: 'https://www.levels.fyi/companies/nvidia/benefits' },
  { id: 'coldstream-google', title: 'Google employee benefits guide', publisher: 'Coldstream Wealth', url: 'https://coldstream.com/google-benefits/' },
  { id: 'skloff-google', title: 'Google 401(k) and mega backdoor Roth', publisher: 'Skloff Financial Group', url: 'https://www.skloff.com/google-401k-plan/' },
  { id: 'google-careers-benefits', title: 'Benefits at Google', publisher: 'Google Careers', url: 'https://www.google.com/about/careers/applications/benefits/' },
  // Market history
  { id: 'reuters-deepseek', title: 'Nvidia loses nearly $600 billion in market value on DeepSeek fears (Jan 27, 2025)', publisher: 'Reuters', url: 'https://www.reuters.com/technology/chinas-deepseek-sets-off-ai-market-rout-2025-01-27/' },
  { id: 'nvda-ir', title: 'NVIDIA investor relations — press releases', publisher: 'NVIDIA', url: 'https://investor.nvidia.com/news/press-release-archive/default.aspx' },
  { id: 'macrotrends-nvda', title: 'NVIDIA stock price history', publisher: 'Macrotrends', url: 'https://www.macrotrends.net/stocks/charts/NVDA/nvidia/stock-price-history' },
]

const all = [...list, ...extraA, ...extraB, ...extraC, ...extraD].filter((s, i, arr) => arr.findIndex((t) => t.id === s.id) === i)

export const SOURCES: Record<string, Source> = Object.fromEntries(all.map((s) => [s.id, s]))
export const SOURCE_LIST = all
