# Asterism landing page: content-first spec (v1)

Base design: the approved "Gradient sky" mockup. Fonts: Geist (UI and headings), Instrument Serif italic (quotes only). Star data: d3-celestial `constellations.lines.json`, `stars.6.json`, `milkyway.json` (from github.com/ofrohn/d3-celestial, kept in `public/data/`). All numbers on the page are fictional and must match the tables in this file.

---

## A. Purpose and the 5-second test

**Purpose.** A portfolio piece for Om's AI-product and UI/UX job search. It shows he can define a product, decide what it shows, and design it clearly. Asterism is a concept product: a fictional shoe store's reviews go in, a ranked list of fixes comes out.

**5-second test.** A recruiter who sees only the first screen (1440×900 or 390×844) must be able to say: *"It reads customer reviews and tells a team what to fix first."* Pass conditions:
1. The H1 is the plain sentence: **"Asterism reads your reviews and tells you what to fix first."**
2. The subhead names the inputs and the output in one breath, before any metaphor.
3. At least one real ranked result (Checkout is slow, 9,412) is visible in the sky without scrolling.
4. One button, "Open the sample report". The sky is the picture; it never replaces the words.

Test: show the 1440 and 390 hero screenshots to someone for 5 seconds, ask what the product does. Two of three must answer correctly before launch.

---

## B. Design rules (read before building any section)

### B1. Type scale (Geist unless stated; base 16px = 1rem)

| Token | Desktop px / rem | Line-height | Tracking | Weight | Mobile px |
|---|---|---|---|---|---|
| display-xl (H1) | 64 / 4rem | 64px (1.0) | -0.045em | 500 | 40 / 42 |
| display-l (H2) | 48 / 3rem | 52px (1.083) | -0.04em | 500 | 32 / 36 |
| title | 28 / 1.75rem | 34px (1.21) | -0.03em | 500 | 24 / 30 |
| title-s | 20 / 1.25rem | 28px (1.4) | -0.02em | 500 | 18 / 26 |
| body-l | 19 / 1.1875rem | 30px (1.58) | 0 | 400 | 17 / 27 |
| body | 17 / 1.0625rem | 27px (1.59) | 0 | 400 | 16 / 25 |
| small | 14 / 0.875rem | 20px (1.43) | 0 | 400, `tabular-nums` | 14 / 20 |
| quote-l (Instrument Serif italic) | 32 / 2rem | 38px | -0.01em | 400 | 24 / 30 |
| quote (Instrument Serif italic) | 24 / 1.5rem | 30px | 0 | 400 | 21 / 27 |
| quote-s (Instrument Serif italic) | 20 / 1.25rem | 26px | 0 | 400 | 19 / 25 |

No text below 13px anywhere. Numbers always `font-variant-numeric: tabular-nums`. Max measure: body 34em, headlines 14em.

### B2. Spacing scale (px / rem)
4 (.25) · 8 (.5) · 12 (.75) · 16 (1) · 24 (1.5) · 32 (2) · 48 (3) · 64 (4) · 96 (6) · 128 (8) · 160 (10).
Section padding: 160 top and bottom desktop, 96 mobile. Heading to content: 64 desktop, 48 mobile. Inside a section, only use 8, 16, 24, 32, 48 between elements, and never the same gap three times in a row.

### B3. Grid
- Desktop (≥721): 12 columns, content max-width 1312px (1440 minus 64 margins), gutter 24px, column 87.33px. Col N starts at x = 64 + (N-1)×111.33. Six columns = 644px. Seven = 755px. Nine = 978px.
- Mobile (≤720): 4 columns, margin 22px, gutter 16px, column 74.5px at 390 wide.
- One layout rule: asymmetry is allowed, but every block must sit on a column edge.

### B4. Colour tokens

| Token | Hex | Use |
|---|---|---|
| ink | #EFE6D6 | headings, body on dark, CTA fill |
| muted | #B4A591 | secondary text (4.5:1 or better down to sky-4) |
| coral | #D9573B | problems only: lines, stars, theme names ≥20px |
| coral-lift | #E8694D | coral text ≥28px on sky-4 and lighter |
| coral-star | #EE9C88 | the star dots of problem figures |
| quote-coral | #F0CFC6 | problem pull quotes |
| sky-0 → sky-5 | #0E0A08, #110B09, #17100D, #1F1310, #2E1814, #44221B | page background, night to late dusk |
| dusk | #6F3826 | close, upper |
| horizon | #B2653F → #E29A66 | close, lowest 230px only |
| ground | #0A0706 | footer |

Praise (Love dark mode) uses ink for lines and stars, never coral.

**Night-to-dawn, per section.** One continuous page gradient. Each section's top colour equals the previous section's bottom colour, so there are no seams. The ink, fonts, button and star rendering never change across the page; only the sky behind them warms. That is why the dawn feels like the same site.

| # | Section | Background top → bottom | Coral share of pixels | Other colour allowed |
|---|---|---|---|---|
| 1 | Hero | sky-0 → sky-1 | ≤ 4% | haze only (ink at 3.5% alpha) |
| 2 | What to fix first | sky-1 → sky-2 | ≤ 5% | none |
| 3 | How it works | sky-2 → sky-3 | ≤ 2% (only the Prioritise beat) | none |
| 4 | Sample report | sky-3 → sky-4 | ≤ 4% | none |
| 5 | Design decisions | sky-4 → sky-5 | 0% | none |
| 6 | Close | sky-5 → dusk → horizon | 0% | horizon band is the one warm accent |
| – | Footer | ground | 0% | none |

Contrast floor: body text 4.5:1; coral text only where sky is sky-3 or darker (coral at ≥20px), or coral-lift ≥28px on sky-4.

### B5. Star rendering rules (the "flat" fix)

Source for every plotted star is the catalogue magnitude; nothing is invented. Stereographic projection about each figure's centre, east on the left.

| Class | Magnitude | Radius px (×volume factor) | Halo |
|---|---|---|---|
| M1 | < 1.0 | 3.0 | yes: radial, r = 9px, 14% alpha, fades to 0 |
| M2 | 1.0–2.0 | 2.2 | none |
| M3 | 2.0–3.0 | 1.7 | none |
| M4 | 3.0–4.0 | 1.2 | none |
| M5 | 4.0–5.0 | 0.9 | none |
| field | 5.0–6.3 | 0.5–0.7 | none |

- Volume factor = 0.8 + 0.2 × √(mentions ÷ 9,412). Orion 1.0, Cygnus 0.93, Lyra 0.87.
- Halos exist on M1 stars only (Betelgeuse 0.45, Rigel 0.18, Vega 0.03). This is the one permitted glow; no other glow, blur or bloom.
- **Lines are not uniform.** Width is set by the brighter end of the segment: touches M1 1.5px, M2 1.25px, M3 1px, otherwise 0.75px. Each segment is a linear gradient from the brighter star (full alpha) to the fainter one (45% of it).
- Line alpha by tier: Orion 0.62, Cygnus 0.5, Lyra 0.42. Problem figures coral, Lyra ink.
- Figure size: area-equivalent size A = 340 × √(mentions ÷ 9,412) on the hero, so bounding boxes are Orion 278×416, Cygnus 204×233, Lyra 94×145. Other sections scale the same rule from their own A0.
- **Milky Way haze:** `milkyway.json` polygons `ol1` and `ol2`, projected once about RA 6h, Dec +20°, drawn to an offscreen canvas, then blurred 56px. Fill: ink at 3.5% alpha (ol1) plus 3% (ol2). Must read as a band at least 4:1 long to wide, never a blob, and lift the background by no more than 4% luminance.
- **Never clip a figure.** Every figure's bounding box plus 24px must sit fully inside its canvas. The one intentional cut is Orion setting behind the horizon in the close (§C6).
- **Label anchoring.** Each label belongs to one named bright star, joined by a 1px leader of 28 to 44px at a 30° or 45° angle, ending 6px short of the star. The label sits outside the figure, on the side with the clearest path. A build-time `assertClear()` fails if a label box or leader intersects any figure box (+12px) or another label.

### B6. Motion rules (Emil Kowalski principles)

- Properties: `transform` and `opacity` only (plus canvas redraws). Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out) for everything. No bounce, no linear.
- Durations: hover or press 120ms; state changes in the report 240ms; reveals 480ms; the hero line-draw 900ms, once, on load. Nothing else exceeds 480ms.
- No uniform stagger. Sequence only where order means something: the hero draws Orion first, Cygnus 160ms later, Lyra 160ms after that (order = rank). Each label fades in 120ms after its figure finishes. Decoration (haze, field stars) fades in with no delay.
- **Scroll-linked (hero only):** parallax by `translateY`. Haze moves at +0.10×scroll, field stars +0.05×scroll, figures and labels 0 (locked to the page). Capped at 720px of scroll. Layers are 80px taller than the hero (top: -80px). One passive scroll listener with `requestAnimationFrame`. Nothing else on the page is scroll-linked; the page gradient is plain CSS.
- Not scroll-linked: report state changes, hover, focus.
- No ambient loops (no twinkle, no drifting).
- **Reduced motion** (`prefers-reduced-motion: reduce`): no parallax, no line-draw (final state at once), report swaps become a 120ms opacity change with no movement.

### B7. Banned list (Om's slop list, enforced at review)
Glowing blobs (the M1 halo is the only glow) · pills, chips, badges · sparklines · progress rings · text below 13px · eyebrow or kicker labels · hero-metric template (big number plus small caption) · a left-aligned headline stack with subhead and button stacked underneath · the same label, number and quote triad repeated identically · a stock coral-underlined CTA · gradient text · glassmorphism · side-stripe borders · identical three-card feature rows · icons in circles · centring everything · decorative stars that aren't real catalogue data · em dashes in copy · "AI-powered", "supercharge", "unlock", "seamless" · a fake sign-in or pricing.

---

## C. Sections

Page order: **1 Hero · 2 What to fix first · 3 How it works · 4 Sample report · 5 Design decisions · 6 Close.** The output comes before the method because a recruiter should see a result first. Considered and cut: a separate voices strip (quotes now live inside the list and the report), a logos or testimonials row (fiction would be padding), and a pricing or sign-in block (none exists).

Nav on every breakpoint: wordmark "Asterism" (Geist 600, 22px) left; links "How it works", "Sample report" right (14px, muted). Mobile: wordmark and "Sample report" only. No sign-in.

Shared fictional data: a shoe store, week of 16 November 2026, **41,208 reviews and tickets from four sources, 14 themes, five worth acting on.** A "mention" is one distinct customer, so a person who complains three times counts once.

### C1. Hero

- **Goal:** state the product plainly, and show the result as a sky.
- **Proves:** clear product definition, hierarchy, restraint.
- **Copy (final):**
  - H1: "Asterism reads your reviews and tells you what to fix first."
  - Subhead: "It reads every app review and support ticket, groups the repeats into themes, and ranks them by how many customers each one affects."
  - Button: "Open the sample report" (scrolls to §C4)
  - Supporting line (quote-l, Instrument Serif italic 32/38): "By morning, you'll know what to fix."
- **Figures and labels (real constellations, anchored):**

| Theme | Figure | Anchor star | Label treatment |
|---|---|---|---|
| Checkout is slow, 9,412 | Orion | Betelgeuse | Name (title-s coral), "9,412 customers" (small), one quote (quote, 2 lines at 240px): "Checkout took forty seconds." |
| Login breaks on Android, 3,874 | Cygnus | Deneb | Name (title-s coral) and one factual line "Android 14 only" (small). No quote. |
| Love dark mode, 1,106 | Lyra | Vega | Name only (title-s, ink). No count, no quote. |

  Cassiopeia (Search) and Delphinus (Shipping) do not appear in the hero; they appear from §C2 on, so the hero has three figures and a clear hierarchy.
- **Layout 1440×900:** nav 0–80. Sky layer y 0–560 holds the figures; the haze and field stars fill the whole hero. Positions (centres): Orion (860, 340), box x 721–999, y 132–548; Cygnus (420, 470), box x 318–522, y 353–587; Lyra (1120, 250), box x 1073–1167, y 178–323 (more than 200px from every edge, so it is not in a corner). Betelgeuse at ≈ (776, 311), label right-aligned ending at x=724. Deneb at ≈ (392, 431), label right-aligned ending x=352. Vega at ≈ (1167, 194), label left-aligned from x=1205. Hairline horizon rule at y=800 (ink at 18% alpha, x 64–1376). H1 cols 1–8 (x 64–929), two lines, bottom on y=764. If it wraps to three lines at 8 columns, drop to 60/62px rather than widening. Subhead cols 9–12 (x 955–1376, 421 wide), top at y=572, max 4 lines. Button 48px high, 24px horizontal padding, bottom on y=764, same column. Supporting line below the rule, top at y=824, left, quote-l italic (ends y=862). The headline and the subhead are split across the rule on purpose: no stacked block.
- **Layout 390×844 (page scrolls):** nav 64. Sky y 96–470: Orion centre (230, 215) box 161–299 × 112–320; Cygnus centre (110, 405) box 59–161 × 346–464; Lyra centre (305, 420) box 282–328 × 384–456. Labels, name only: Orion left at x=22 y≈168 with a leader to Betelgeuse; Cygnus label two lines ("Login breaks / on Android") above-left at x=22, y 296–340; Lyra label right-aligned to x=368, y 336–358. Horizon rule y=500. H1 40/42, three lines, y 524–650. Subhead 16/25 under it, button full width (342×48) below. The H1 and the first three lines of the subhead must be visible on a 390×844 screen.
- **Motion:** line-draw sequence and parallax per §B6. Hover on a label: its leader brightens from 45% to 100% in 120ms.
- **Why:** d1's left stack read as a template and the labels drifted. Splitting the statement from the explanation on a shared rule gives the page a recognisable shape. Anchoring labels to real stars makes the sky read as data, and three different label treatments rank the themes without a legend.

### C2. What to fix first

- **Goal:** the result, ranked, with proof next to every number.
- **Proves:** prioritisation, data hierarchy, evidence-led thinking.
- **Copy (final):** H2 "What to fix first." Lede (body-l, one line): "Last week's reviews from a fictional shoe store, ranked by how many customers each problem reached." Link under the list, small: "Open any row in the sample report."
- **Content and layout 1440 (no two rows presented the same way):**

| Row | Theme | Presentation | Figure (A0 = 300) |
|---|---|---|---|
| 1, feature, height 480 | **Checkout is slow**, 9,412 customers, 23% of reviews, up 31% since release 4.1. 76% name the payment step. Quote (quote-l): "Checkout took forty seconds." | Figure in cols 1–4 centred at x=250; text from col 6 (x=621, 755 wide). Name in display-l coral. | Orion 245×367 |
| 2a, height 360 | **Login breaks on Android**, 3,874, 91% on Android 14. Quote (quote): "Works on iPhone. Not on Android." | Cols 1–6 (644 wide). Figure left (x 64–244), text right (title in title coral). | Cygnus 180×206 |
| 2b | **Search can't find past orders**, 2,210, steady week on week. Quote (quote): "I type my order number and get shoes." | Cols 7–12 (x 732). Mirrored: text left, figure right. | Cassiopeia 185×114 |
| 3a, height 160 | **Shipping dates are wrong**, 1,690, up 12% since 12 Nov. Quote (quote-s): "It said Tuesday. It came the next Monday." | Compact: figure 105×155 at 60% scale, one text block, hairline above and below. | Delphinus |
| 3b | **Love dark mode**, 1,106. Quote (quote-s, ink): "The dark mode is gorgeous. Don't touch it." Intro words in the row: "Leave alone." | Same compact row, in ink not coral. | Lyra 83×128 at 60% |

  Row gaps: 48px between 1 and 2, 32px between 2 and 3.
- **Layout 390:** all rows are single column. Row 1: figure 245×300 above the text. Rows 2a and 2b: figure 140px tall left, text right (title-s). Rows 3a and 3b: text only with a 56px figure at right. Figures keep a 24px clear zone.
- **Interaction:** each row is a link: click, or Enter, opens the same theme in §C4 (scrolls; sets `#report=checkout`). Hover: figure lines go to 100% alpha in 120ms. Row 1 lines draw in (480ms) when it enters the viewport, once.
- **Why:** the feature row says what the top finding is, the middle rows say "these matter too", and the compact rows say "these are lower" without a ranking number. A real PM decision shows: praise stays on the list. Varying the layout is the anti-slop fix; the order stays obvious from size alone.

### C3. How it works

- **Goal:** show the three steps with one real artefact each, and the rule behind the ranking.
- **Proves:** systems thinking and an explicit product decision (customers, not messages).
- **Copy (final):** H2 "Overnight, in three steps." Lede: "Connect your sources once. Every night after that the work is done before standup." Beats at three equal columns (cols 1–4, 5–8, 9–12, 24px gutters, 1px hairline on top, 24px below the hairline):
  1. **Collect.** Time label "Runs at 22:00" (small, muted). Title: "Collect". Body: "Reviews and tickets from the last 24 hours, in any language, on one list." Artefact: a four-row table (small, right-aligned numbers): App Store 18,420 · Google Play 14,860 · Zendesk 5,230 · Intercom 2,698 · rule · **41,208**.
  2. **Cluster.** "Reads at 02:00". Body: "Reviews about the same problem are grouped by meaning, not by keywords." Artefact: three quotes (quote-s) joined into one line "Checkout is slow, 9,412": "Checkout took forty seconds." / "Spinner on the pay button for a full minute." / "Why does checkout ask for my address three times?"
  3. **Prioritise.** "Ready by 06:00". Body: "Themes are ranked by how many customers they reach, not how many messages. Someone who complains three times counts once." Artefact: the ranked five-name list (name and count only), Orion-sized dot at the top. Coral appears only here.
- **Layout 1440:** section height ≈ 640. Each beat has a 360×120 sky strip at top (real field stars; beat 2 draws the Orion figure at A=110; beat 3 draws Orion, Cygnus and Lyra at 110, 70, 37). Then text and artefact. **390:** beats stack, 48px apart; strips are 342×100.
- **Motion:** strips draw when they enter the viewport (480ms, once). Beat 2's lines draw before beat 3's. No other motion.
- **Why:** a step-by-step section is standard, so each step carries a concrete artefact. "Customers, not messages" is the visible decision.

### C4. Sample report (clickable)

- **Goal:** let the recruiter use the product's output.
- **Proves:** interaction design, states, data modelling, keyboard and mobile care.
- **Copy:** H2 "A sample report." Lede: "A fictional shoe store, week of 16 November 2026. 41,208 reviews from four sources, 14 themes. Pick a theme."
- **Layout 1440:** theme list in cols 1–3 (x 64–391), report panel cols 4–12 (x 425–1376, 951 wide), min height 640. Theme list: five rows at 56px (title-s). Active row: ink text with a 6px star dot at left in the theme colour; inactive muted. Panel: theme name (display-l, coral-lift, ink for praise) top-left; sentence stats under it in body-l; source filter as a plain text row (below); quotes (quote, ink on sky-4); suggested step (body, one sentence); figure at right (A0 = 220, Orion 180×270) cols 10–12 with anchored label "Orion" in quote-s italic; "Show four weeks after release 4.2" text link (checkout only).
- **Data per theme (all four sources sum to the mention count):**

| Theme | Total | App Store | Google Play | Zendesk | Intercom | Trend |
|---|---|---|---|---|---|---|
| Checkout is slow | 9,412 | 3,980 | 3,640 | 1,120 | 672 | up 31% since 4.1 |
| Login breaks on Android | 3,874 | 410 | 3,090 | 250 | 124 | new since 4.1 |
| Search can't find past orders | 2,210 | 960 | 720 | 340 | 190 | steady |
| Shipping dates are wrong | 1,690 | 520 | 410 | 540 | 220 | up 12% since 12 Nov |
| Love dark mode | 1,106 | 640 | 380 | 40 | 46 | steady |

- **Quotes per theme (source, rating):**
  - Checkout: "Spinner on the pay button for a full minute, then it charged me twice." (Google Play, 1 star) · "Why does checkout ask for my address three times?" (Zendesk ticket) · "Love the shoes. Dread buying them." (App Store, 3 stars).
  - Login: "Works on iPhone. Not on Android." (Google Play, 2 stars) · "Locked out since the update. Pixel 8, Android 14." (Intercom chat).
  - Search: "I type my order number and get shoes." (App Store, 2 stars) · "Can't find my March order. Scrolled for ages." (Zendesk ticket).
  - Shipping: "It said Tuesday. It came the next Monday." (App Store, 2 stars) · "Delivery date changed twice and nobody told me." (Zendesk ticket).
  - Dark mode: "The dark mode is gorgeous. Don't touch it." (App Store, 5 stars) · "Finally easy on the eyes at night." (Google Play, 5 stars).
- **Suggested step per theme (one sentence each):** Checkout: "Collapse payment and address into one step; 76% of mentions name the payment step." Login: "Reproduce on Android 14 first; 91% of mentions are on that version." Search: "Search by order number first; 58% of mentions say they tried it." Shipping: "Show a delivery window, not a single day; 74% quote a promised weekday." Dark mode: "Leave it. Add it to the release checklist so it stays this way."
- **States:**

| State | Trigger | What changes |
|---|---|---|
| S0 default | page load | Checkout selected, All sources, figure drawn. |
| S1 theme change | click, Enter, Up/Down arrow on the list | Panel content cross-fades (240ms, opacity plus 8px upward translate). Old figure fades out 120ms, new figure's lines draw 480ms. URL hash updates to `#report=login`. |
| S2 source filter | click a source in the row (All, App Store, Google Play, Zendesk, Intercom), shown as "All 9,412 · App Store 3,980 · …" | Count and share update. Quotes filter to that source. If a source has no quote for a theme, show "No quotes from Zendesk this week" with the nearest one below. |
| S3 after release | "Show four weeks after release 4.2" (Checkout only) | 9,412 → 3,050 (down 68%). Figure scales to ×0.57 over 480ms. Trend line reads "Down 68% four weeks after release 4.2". Quotes become: "Card form is fiddly on small screens." (Google Play, 3 stars) · "Checkout is quick now." (App Store, 4 stars). Link becomes "Show the original week". |
| S4 praise | Dark mode selected | Ink not coral; no suggested fix, only "Leave it" text; the S3 link is hidden. |
| S5 deep link | open page at `#report=shipping` or click a §C2 row | scrolls to the report with that theme selected. |
| Focus and a11y | Tab | List is a roving-tabindex radio group; panel has `aria-live="polite"`; visible 2px ink focus ring. |

- **Layout 390:** the list becomes an accordion. Each row is 56px (title-s) and expands in place (240ms) to show the panel. Figure sits above the stats, 245×240. Source filter is a vertical text list. Top row open by default.
- **Why:** a static report says nothing about thinking; selecting a theme, filtering sources and showing the before/after exposes the data model, the decision that "mentions" are customers, and what a PM would actually do next.

### C5. Design decisions strip

- **Goal:** state the four rules that shaped the product, in the recruiter's language.
- **Proves:** product judgement.
- **Copy (final):** H2 "Four decisions behind the report." Four columns, each a title (title-s, ink) and one sentence (body, muted):
  1. "Count customers, not messages." / "Ranking by messages lets one angry person outrank a quiet problem hitting thousands."
  2. "Show the quote next to the number." / "A number alone gets argued with. A real sentence gets fixed."
  3. "Size means volume, colour means direction." / "Bigger constellations are bigger problems. Coral is a problem, ivory is something to protect."
  4. "Keep praise on the list." / "If dark mode is loved, the team should know what not to break."
- **Layout 1440:** four columns of three grid columns (x 64, 475, 786, 1097), 1px hairline above each, 24px below it, no cards. **390:** single column, 32px apart.
- **Motion:** none.
- **Why:** it makes the thinking explicit in four lines. It sits just before the close, where a recruiter is deciding whether to care.

### C6. Close and footer

- **Goal:** one action, and Om's name.
- **Proves:** a finished page with a single clear CTA.
- **Copy (final):** H2 "Start the night with 41,208 reviews. Finish it with five things to fix." Button "Open the sample report". Under it (body, muted): "Asterism is a concept product, designed by Om Raje."
- **Layout 1440:** section height 800. H2 cols 1–8 (x 64–929), display-xl size 64/64, top at y=150, then the button 32px below the H2 (same button as the hero: ink fill, sky-0 text, 48px high, 6px radius, no underline, hover 120ms to 90% ink). Orion at about 40% alpha, ivory-apricot, centre (1130, 520), box 245×367, **intentionally cut by the horizon**: the bottom 30% is hidden behind the ground line at y=800 minus 230. Field stars fade to 0 by y=650. The horizon band occupies the lowest 230px. Footer on ground: left "Constellations and stars: d3-celestial, from the Hipparcos catalogue." (13px); right links "How it works", "Sample report", "Portfolio" (https://omraje-portfolio-tau.vercel.app/), "LinkedIn" (https://www.linkedin.com/in/om-raje-a06103286).
- **Layout 390:** height 760, H2 40/42 at top 100, button full width, Orion 70% scale beneath, centred, cut by the horizon.
- **Motion:** none; the sky is already warm.
- **Why:** the page ends on the same ivory type, button and constellation language, with warmth only behind it. The one intentional cut (Orion setting) is the only "partial figure" on the page.

---

## D. Build order for Composer prompts (one section per prompt)

Per prompt: paste this spec's §B and the single section's §C; say "build only this section; rewrite the file from scratch if a patch fails twice; don't touch other files." Use Composer fast; reserve a stronger model only for the sky engine if it stalls (ask Om first). Commit after each checkpoint.

| # | Prompt | Output | Checkpoint |
|---|---|---|---|
| 0 | Tokens, fonts (Geist, Instrument Serif self-hosted), base CSS, type and spacing scales, grid, nav, footer shell | `tokens.css`, base layout | Check contrast and type against B1–B4. Commit. |
| 1 | Sky engine: loads star and line data, stereographic projection, star classes (B5), gradient line segments, halo, `assertClear()`, Milky Way haze | `sky.js`, a test page that draws Orion, Cygnus and Lyra | **Impeccable critique** on the test page (flat? halos only on M1? clipped?). **Emil review** not yet needed. Commit. |
| 2 | C1 Hero, including the draw sequence and parallax | hero section | **Impeccable critique** (5-second test, template look, label anchoring, 1440 and 390 screenshots). **Emil review** (draw order, 900ms, easing, parallax values, reduced motion). Commit. |
| 3 | C2 What to fix first | section | Impeccable critique (are the rows varied but ordered?). Emil review of the hover and the in-view draw. Commit. |
| 4 | C3 How it works | section | Impeccable critique (artefacts real?). Commit. |
| 5 | C4 Sample report, static layout and data first, then states S1–S5 in a second prompt | section plus JS | **Emil review** is the big one here: swap timing, figure morph, hash, keyboard, mobile accordion. Impeccable critique last. Commit. |
| 6 | C5 and C6 | sections | Impeccable critique on dawn: same site? Commit. |
| 7 | Polish: reduced motion, 390 pass, a11y, final copy audit against banned list | whole page | Final **Impeccable critique** at both widths, final **Emil review**, then the 5-second test from §A. |

---

## E. Open questions for Om (at most 3)

1. **"Customers" or "mentions" on the page?** I defined a mention as one distinct customer and wrote "customers" in the copy. Are you happy with that wording, or do you want the less precise "mentions"?
2. **Where does the CTA lead beyond the page?** The only button opens the sample report. Do you also want a link to a written case study in your portfolio (it would go in the footer and close), or is the page the case study?
3. **How loud is "concept"?** I put it in the close and the footer only. Do you want a one-line "fictional shoe store, concept project" under the hero as well, for recruiter honesty, at the cost of a slightly weaker first screen?
