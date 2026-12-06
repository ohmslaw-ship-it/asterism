# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary visitors are recruiters and hiring managers evaluating Om Raje for AI-product and UI/UX roles. They arrive from his portfolio or LinkedIn with a few seconds to decide whether the work is worth a conversation.

The page also has to hold up if a design lead stays and uses the sample report.

## Product Purpose

Asterism is a concept product shown as a single public landing page. It reads app reviews and support tickets, groups repeats into themes, and ranks what to fix by how many distinct customers each theme reaches.

The site exists as a portfolio piece: it shows Om can define a product, decide what it shows, and design it clearly. Success is a recruiter who sees only the first screen (about 1440×900 or 390×844) being able to say it reads customer reviews and tells a team what to fix first.

## Positioning

The ranking unit is distinct customers, not messages. Someone who complains three times counts once. Praise stays on the list as something to protect, not as decoration. Every number sits next to a specified customer sentence.

Neighboring review tools can tally tickets or sentiment. Asterism’s claim is “what to fix first,” by people affected, with the evidence attached.

## Operating Context

A recruiter on the public web, often on a laptop around 1440×900 or a phone around 390×844, judging a portfolio piece. There is no account, no upload, and no live customer data.

They can open an interactive sample report for a fictional shoe store (week of 16 November 2026: 41,208 reviews and tickets from App Store, Google Play, Zendesk, and Intercom; 14 themes, five worth acting on). Om’s portfolio and LinkedIn are external and linked as plain text in the footer.

The content-first spec at `docs/asterism-spec.md` is the authority for copy, fictional tables, and interaction states.

## Capabilities and Constraints

Confirmed capabilities of the concept:

- A public landing that states the product in plain language and lets the visitor open a sample report.
- An interactive sample report: pick a theme, filter by source, and (for checkout) compare the original week with four weeks after release 4.2.
- The overnight pipeline is collect → cluster → prioritise, described with one concrete artefact per step.
- One in-page action: “Open the sample report.” Footer also has plain-text links to How it works, Sample report, Portfolio, and LinkedIn.

Constraints:

- Concept product. Do not imply a live service, waitlist, sign-in, or pricing.
- All numbers and quotes on the page are fictional and must match the tables in `docs/asterism-spec.md`. Do not invent extra customers, logos, testimonials, or benchmarks.
- A “mention” is one distinct customer. On-page wording is “customers.”
- “Concept” is disclosed in the close and footer only, not under the hero.
- The sample report is the only CTA. Portfolio and LinkedIn are footer (and close-adjacent) text links, not competing buttons.
- Locked headline: “Asterism reads your reviews and tells you what to fix first.”
- Copy bans: “AI-powered,” “supercharge,” “unlock,” “seamless,” and em dashes.
- Star, constellation, and Milky Way files in `public/data/` are real catalogues (d3-celestial, from Hipparcos). Plotted figures use that data; they are not invented decoration.
- Spec copy is final unless Om changes it.

Undecided: none of the product facts above. Visual execution of the sky and page is out of this file.

## Brand Commitments

- Name: Asterism.
- Credit: “Asterism is a concept product, designed by Om Raje.”
- Voice: plain, specific, recruiter-readable in five seconds. No category-AI slogans.
- Wordmark on the page is the word “Asterism.”
- Portfolio: https://omraje-portfolio-tau.vercel.app/
- LinkedIn: https://www.linkedin.com/in/om-raje-a06103286
- Supporting line in the spec: “By morning, you'll know what to fix.”

## Evidence on Hand

- `docs/asterism-spec.md` — purpose, copy, fictional data, interaction states, and review bars.
- `public/data/constellations.lines.json`, `public/data/stars.6.json`, `public/data/milkyway.json` — real sky catalogues for plotted figures.
- No real customers, usage metrics, press, or third-party quotes. Future work must not fabricate them.

## Product Principles

1. Count customers, not messages. Ranking by volume of tickets lets one loud person outrank a quiet problem hitting thousands.
2. Put a customer sentence next to every number. A number alone gets argued with; a sentence gets fixed.
3. Keep praise on the list. If something is loved, the team should know what not to break.
4. Show a result before the method. A recruiter should see what to fix first before how the night runs.
5. Stay honest about fiction without spending the first screen on a disclaimer.

## Accessibility & Inclusion

Body text at least 4.5:1. No text below 13px. The sample report is keyboard-usable (roving-tabindex list, `aria-live="polite"` on the panel, a visible focus ring). Honor `prefers-reduced-motion`. The 5-second comprehension test at 1440 and 390 is a product bar, not only a visual one.
