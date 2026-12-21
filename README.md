# Post-Grad Finance Hacks 101

A free, interactive post-grad personal finance course and big-tech benefits simulator hosted on GitHub Pages:

**Live site:** https://priyanayak1.github.io/postgrad-finance-101/

## What's inside

- **The Journey (Units 0–12 + Final Quiz):** 13 short units covering order of operations, paychecks & tax brackets, budgets & emergency funds, debt & credit, Day-1 benefits, retirement accounts, Mega Backdoor & Backdoor Roth, HSAs (including California's exception), equity comp (RSUs & the 22% withholding gap), investing 101 (ETFs, fees, three-fund portfolio, where converted money goes), market behavior (Nvidia Oct–Dec 2026 & Jan 2025 case study), taxable brokerage, and a Google-in-California capstone.
- **Interactive Textbook Figures & Quizzes:** Hand-written SVG diagrams (measuring-cylinder retirement containers, tax bracket step chart, match curve, wash-sale timeline, compound growth) and mixed quizzes (multiple choice, true/false, drag-to-bucket, slider guess, order-the-steps) with a hand-coded dancing line cat.
- **The Simulator:** Company presets (Google in deepest detail, plus Meta, Microsoft, Apple, Netflix, Amazon, Nvidia, and Custom), all 50 states + DC (with FTB-sourced California brackets + uncapped CA SDI), and a 2025 / 2026 / 2027 tax-year toggle.

## Privacy

- **Nothing you type into the simulator is saved or sent anywhere.** Refresh and it's gone.
- Quiz progress stays in memory by default. An opt-in toggle ("Save my quiz progress on this device") stores *quiz scores only* in your browser's `localStorage`, with an Erase button.
- No cookies, no analytics, no third-party requests (fonts PT Serif Caption and PT Mono are bundled with the site).

## Disclaimers

- **Educational only** — not financial, tax, investment, or legal advice. Estimates are simplified. Talk to a fee-only fiduciary advisor or CPA about your situation.
- **Fact vs. Strategy** — verifiable rules are tagged `Fact` with numbered citations; common approaches are tagged `Strategy`.
- **Company benefits** are as publicly reported and may change without notice. Not affiliated with or endorsed by any company listed.
- **Nvidia unit** is a historical case study about risk and investor behavior, not a recommendation to buy or sell any security.

## Local development

```bash
npm install
npm test        # Vitest engine unit tests
npm run dev     # local dev server
npm run build   # production build into dist/
```

## Primary sources

IRS Notices & Revenue Procedures (2025–2027 contribution limits, brackets, Pub 15, Pub 525, Pub 550, Pub 969, Form 8606), Social Security Administration, California Franchise Tax Board, California EDD, Tax Foundation (2025–2026 state income tax tables), CFPB, Federal Student Aid, SEC Investor.gov, FDIC, TreasuryDirect, Bogleheads wiki, S&P SPIVA, Levels.fyi, Coldstream, and Skloff. See the in-app **Sources** page for the full linked bibliography.
