# Portfolio Redesign Plan — Recruiter-First, Fast

_2026-12-17 · Sources: 4 parallel Haiku audits (performance, recruiter UX, visual design, a11y/SEO). No Lighthouse run yet; perf numbers are estimates._

## Goal
A recruiter understands **who, what role, how good, how to contact** in under 10 seconds, on a page that loads in under 1.5 s, with no gimmicks.

## Gaps (ranked)

### Speed
1. **PageLoader blocks 1.7 s on every visit** (`components/ui/PageLoader.tsx:19`). Remove it.
2. **three.js loads at first paint on desktop.** The hero is in view, so the lazy loading never waits (`components/three/SystemGraphMount.tsx:45`). The scene also runs Bloom and a continuous frame loop. Replace it with a static SVG diagram.
3. **Four font families**, including IBM Plex Arabic at 5 weights, load for every visitor (`app/layout.tsx:12-35`).
4. **All 26 components are `'use client'`**, so both translation files ship to the browser.
5. **framer-motion appears in 22 files (~101 uses).** Use `LazyMotion` and keep motion only where it means something.
6. **9.8 MB of PNGs.** `hostella.png`, `job-board.png` and `ibradev.png` are unused (~4 MB).
7. **GitHub stats come from third-party image hosts**, which are slow and shift the layout. Remove them.
8. **Scroll progress, the custom cursor and the typewriter re-render on every event.**

### Recruiter scan
1. **Hero is missing:** current role, location and remote status, years of experience, one-line stack, and LinkedIn/GitHub links.
2. **About 15 screens across 10 sections.** Target: about 5.
3. **The same metrics repeat in 3–4 places** ("1,000+ users", "18%", "30→80%", "Open to roles"). Show each once.
4. **About has 4 paragraphs.** Cut to a 2-line bio.
5. **17 experience bullets.** Cut to 2 per role, each with a metric.
6. **6 project cards with 5–6 architecture bullets each.** Feature 3; move the architecture details into the modal.
7. **9 certifications.** Show a count and a link.
8. **No testimonial.** Add one LinkedIn recommendation if you have one.

### Visual (template patterns to remove)
- Terminal styling everywhere: `$ whoami` headers, the boot log, terminal window frames, the `~/yasser_` logo.
- Typewriter headline, gradient text, blurred glow orbs, grid background.
- Custom SmartCursor, which hides the native cursor.
- `.panel` wrapped around nearly everything, glass blur in 5 places, and ping dots everywhere.
- Mono font used for body text. There's no shared `Button` component, so the CTA styles are duplicated 4×.

### Accessibility, SEO and mobile
- No sitemap or robots files, no `metadataBase`, no canonical URL, no OpenGraph image, no Person JSON-LD, no favicon set.
- `<html lang>` is hardcoded to `en`, and `dir` is set only on the client. Arabic should set both on the server.
- Projects modal: no `role="dialog"`, focus trap or Escape-to-close. The mobile menu button is missing `aria-expanded`.
- Contact form: the rate limit is in memory and trusts `x-forwarded-for`; there's no honeypot or Turnstile; it sends `CORS *`; error messages aren't announced by `aria-live`.
- `--text-faint` contrast is about 4.1:1 and should be at least 4.5:1. Inputs use `outline-none` with no focus ring.
- Wrap the app in `MotionConfig reducedMotion="user"`.

## New information architecture (~5 screens)
1. **Hero:** name, role ("Applied AI & Backend Engineer"), current position, location and remote status, years of experience, stack line, CTAs (Download CV · LinkedIn · GitHub · Email), and a strip of 3 proof metrics.
2. **Experience:** a timeline with 2 bullets per role. The WAKIB case study becomes an expandable block inside the Alif role.
3. **Selected Work:** 3 featured projects (screenshot, one-line outcome, stack), with "More projects" expanding the rest.
4. **Skills + Education:** one compact block with 4 skill groups as plain tags, IUG with rank 4th, and the number of certifications.
5. **Contact:** email, LinkedIn, CV and a short form.

**Cut:** AIWorkflow (fold one line into the hero), GithubStats, PageLoader, SmartCursor, TypeWriter, ScrollProgress, TerminalWindow, and the three.js scene.

## Design direction (pick one)
- **A: Editorial Engineer (recommended for HR audiences).** Light-first, with paper `#F7F6F2`, ink `#161616` and one accent, teal `#0F766E`. Headings in Fraunces or Newsreader, body in Inter, mono only for code. Calm, readable and distinctive.
- **B: Precise Dark.** Near-black `#0B0D10` with an indigo `#6366F1` accent, Geist and Geist Mono. Projects shown as a scannable table (role · stack · impact), with a static SVG architecture diagram in the hero.

Both keep a dark/light toggle and Arabic (RTL) support. Motion is limited to one entrance fade and hover underlines.

## Phased execution
**Phase 1: Speed and quick wins (~½ day, no visual change)**
- Remove PageLoader, SmartCursor, TypeWriter and ScrollProgress.
- Replace three.js with the existing `SystemGraphFallback`, and uninstall `three`, `@react-three/*` and `@types/three`.
- Fonts: 2 families, with Arabic loaded only for `ar` and `preload: false`.
- Delete the unused PNGs and convert the rest to WebP at 1600 px.
- Remove GithubStats and the dead `remotePatterns`.
- Measure: `next build` plus Lighthouse before and after.

**Phase 2: Content and IA (~1 day)**
- Rewrite the hero, merge About into it, trim Experience and Projects, merge Skills and Education.
- Remove duplicate metrics and the duplicate leadership items in `translations/en.ts` and `ar.ts`.
- Make static sections server components that take their text as props.

**Phase 3: Visual redesign (~1–2 days)**
- New tokens in `globals.css` and Tailwind, a shared `Button` component, flat surfaces, no glow or glass.
- Rebuild the components in the chosen direction, and use `LazyMotion` for the little motion that remains.

**Phase 4: SEO, a11y and hardening (~½ day)**
- Add `sitemap.ts`, `robots.ts`, `metadataBase`, a canonical URL, `opengraph-image.tsx`, Person JSON-LD, and icons.
- Set `lang`/`dir` on the server.
- Fix modal and menu ARIA, contrast and focus rings.
- Add a honeypot (plus optional Turnstile) to the contact form and remove `CORS *`.

## Success criteria
- Lighthouse mobile: Performance ≥ 95, Accessibility = 100, SEO = 100.
- First-load JS under ~120 KB gz. LCP under 1.5 s. CLS under 0.05.
- Role, contact and CV are all visible on first paint at 375 px width.
- Page height about 5 viewport heights on desktop.

---

# Part 2: Design Spec (expanded with design-taste-frontend, no-ai-design-slop, redesign-existing-projects, high-end-visual-design)

## Design read
Reading this as: a developer portfolio for recruiters and engineering hiring managers, with a calm, precise, Linear-clean language. The build stays on the current stack (Next.js 15, Tailwind 3, CSS variables, framer-motion renamed to `motion/react`, imported through LazyMotion). **Mode: redesign, overhaul.** The visuals start fresh; the real content, section IDs, routes, the CV path and the contact form fields are kept.

**Dials:** DESIGN_VARIANCE 5 · MOTION_INTENSITY 3 · VISUAL_DENSITY 4. A recruiter audience means trust comes before spectacle.

## Corrections to Part 1
- **Fraunces is dropped from Direction A.** The taste skill bans it as an AI default. If we go with a serif, the shortlist is Newsreader (free) or PP Editorial New. Otherwise we use a sans display face.
- **Teal on cream paper is close to a banned palette family.** Direction A's background moves to a neutral off-white, `#FAFAF9` (stone-50), instead of warm paper.
- **Lucide icons should become Phosphor icons** (the skills discourage Lucide). This swap is optional because Lucide is already installed.

## Global rules every agent follows (pre-flight gate)
1. **Zero em/en dashes** in visible copy, across both `en.ts` and `ar.ts`.
2. **One accent colour**, one gray family and one corner-radius system across the page: buttons as pills, cards at 12px, inputs at 8px.
3. **At most 2 eyebrow labels** on the whole page. No `$ whoami` or `00 ──` numbering.
4. **No decorative status dots.** The only one allowed is the "Available" indicator, used once.
5. **Hero:** no more than 4 text elements, a headline of at most 2 lines, a subtext of at most 20 words, the CTAs visible at 375px, and `min-h-[100dvh]` is not required.
6. **One label per intent across the page:** "Download CV", "Contact", "View project".
7. **No glow, glass, gradient text, grid background, custom cursor, typewriter or loading screen.** `backdrop-blur` is allowed only on the sticky nav.
8. **Motion** is limited to one hero entrance, a once-only reveal on section enter (opacity plus 12px, 400ms, `cubic-bezier(0.16,1,0.3,1)`) and hover/press feedback. It honours `MotionConfig reducedMotion="user"`. No `window` scroll listeners.
9. **Real screenshots only**, as WebP. No fake UIs built from divs.
10. **Numbers** use `tabular-nums`. Body text is capped at 65ch width. Headings use `text-wrap: balance`.
11. **Theme:** follows the system preference by default, with a small toggle. Every section uses the same theme; none switch mid-page.
12. **RTL:** logical properties only (`ms/me/ps/pe/start/end`). The Arabic font applies to all text, mono included.

## Section-by-section spec
| # | Section | Layout family | Content |
|---|---------|---------------|---------|
| 0 | Nav | Single-line bar, 64px, sticky, solid with a hairline border | Name · Experience · Work · Contact · Language toggle · Theme toggle · **Download CV** (primary) |
| 1 | Hero | Asymmetric split: left 7 columns of text, right 5 columns with the portrait photo (real, `priority`) | Headline: name and role. Subtext: 20 words or fewer with years of experience and specialty. CTAs: Download CV and Contact. Below, outside the hero stack: an icon row (LinkedIn, GitHub, Email) and a **proof strip** of 3 metrics in plain text separated by dividers, no cards |
| 2 | Experience | Vertical timeline with a date column on the left | 2 bullets per role. The WAKIB block inside the Alif role expands inline with the live-preview frame. Company logos if available |
| 3 | Selected work | Asymmetric trio: 1 large screenshot plus 2 stacked | Each project: screenshot, one-line outcome, 4 stack tags, links. "More projects" expands an inline list (not a modal) |
| 4 | Skills + Education | Two columns of grouped tag clusters | 4 skill groups. IUG, Computer Engineering, ranked 4th. A certificate count with a link. TA role |
| 5 | Testimonial (optional) | A single full-width quote, 3 lines or fewer | Only if a real LinkedIn recommendation exists |
| 6 | Contact | Centered, short | Email (copy button) · LinkedIn · CV · a 3-field form with a honeypot |
| 7 | Footer | One line | © · links · source |

That gives 6 different layout families, so no two sections repeat a layout.

## Agent workstreams (5 Sonnet agents, after the answers are locked)
| Agent | Scope | Files owned |
|-------|-------|-------------|
| 1. Perf and cleanup | Phase 1: delete the loading screen, cursor, typewriter, scroll progress, three.js, GithubStats and unused images; convert images to WebP; set up fonts | `components/ui/*` (removals), `components/three/`, `public/`, `package.json`, `next.config.ts` |
| 2. Design system | Tokens in `globals.css` and `tailwind.config.ts`; `Button`, `Tag`, `Section`, `Reveal` primitives; MotionConfig and LazyMotion; server-side `lang`/`dir` | `app/globals.css`, `tailwind.config.ts`, `app/layout.tsx`, `components/ui/` (new) |
| 3. Content | Rewrite `en.ts` and `ar.ts`: remove duplicates and em-dashes, cut the copy, add the hero facts | `translations/*` |
| 4. Sections | Rebuild Nav, Hero, Experience, Work, Skills/Education, Contact and Footer as server components where possible | `components/*.tsx`, `app/page.tsx` |
| 5. SEO, a11y and QA | Sitemap, robots, OpenGraph image, JSON-LD, icons; contact API hardening; Lighthouse and Playwright checks at 375, 768 and 1440 in both themes, LTR and RTL | `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`, `app/api/contact/*` |

**Order:** agents 1, 2, 3 and 5 (minus QA) run in parallel. Agent 4 starts after agents 2 and 3 land, because it needs the tokens and the copy. Agent 5's QA runs last.

---

# Part 3: Locked Decisions (answered 2026-12-17)

| Topic | Decision |
|-------|----------|
| Direction | **Precise Dark**: dark by default, light theme available through the toggle. Both themes are fully designed and tested |
| Palette (dark) | bg `#0B0D10` · surface `#13161B` · border `#1F242C` · text `#E6E8EB` · muted `#8B93A1` (must pass 4.5:1) |
| Palette (light) | bg `#FAFAF9` · surface `#FFFFFF` · border `#E4E4E7` · text `#111214` · muted `#52525B` |
| Accent | **Deep teal**, one hue in two tones: light theme `#0F766E` (links, button bg with white text); dark theme `#2DD4BF` for links/focus and `#14B8A6` for button bg with `#0B0D10` text. `#0F766E` on the dark bg fails contrast, so it's never used there. No other accent anywhere |
| Fonts | **Geist** (UI and headings) + **Geist Mono** (numbers and code only) + IBM Plex Sans Arabic (loaded only for `ar`, 2 weights). Drop Inter, Space Grotesk and JetBrains Mono |
| Hero visual | **Real portrait photo**. three.js, `@react-three/*` and `@types/three` are uninstalled |
| Role line | Headline: **"AI Product Engineer"**. Subtext frames it around business impact, e.g. "I build applied AI and backend systems that ship to real users and move business metrics." Secondary tags line: Applied AI · Backend · Forward-deployed. No em-dashes |
| Location | "Palestine · Remote · Open to relocation" |
| Sections | Nav · Hero (+ proof strip) · Experience (WAKIB inside Alif) · Selected Work · **AIWorkflow (slim)** · Skills + Education · **Testimonial** · Contact · Footer |
| AIWorkflow slim | One row of 4 steps (verb-noun labels, no "Step 1"), a static diagram, no TerminalWindow or PipelineFlow animation. Must not reuse another section's layout family |
| Projects | **4 featured**: NoBound Hires, Bridge AI, Raad, Clinics. Modal kept for architecture details, rebuilt with `role="dialog"`, a focus trap, Escape to close and focus return. Other projects go behind "More projects" |
| Testimonial | Quoted from your **LinkedIn**. You give the exact text, name and role (Claude can't read LinkedIn and won't invent a quote). The section stays hidden until real text is in `en.ts` |
| Arabic + theme toggle | Both kept |
| Icons | Swap Lucide for Phosphor (`@phosphor-icons/react`, weight "regular") in the rebuilt components |
| Git | Branch `feat/redesign-v3` off `main`. Agents own separate files; one commit per phase after review; a single PR at the end |

## Updated dials
DESIGN_VARIANCE 5 · MOTION_INTENSITY 3 · VISUAL_DENSITY 4 (dark product feel, recruiter-safe).

## Still open (does not block Phase 1)
1. LinkedIn recommendation text, name and role (needed in Phase 3 or 4).
2. A current portrait photo: keep the existing `public/images/profile.jpg` (52 KB) or supply a new one.
3. Optional company logos for the Experience timeline.

## Update: LinkedIn sync (2026-12-17)
- Content source of truth: `docs/content-source.md`. Agent 3 (content) and Agent 4 (sections) must read it first.
- **New role to add:** DogLibre, freelance AWS cloud assessment (~49% potential savings). The Experience timeline now has 5 or 6 roles.
- **Alif title is now "AI Product Engineer"**, which matches the new hero headline.
- **Testimonials:** a 3-quote row (Ramahi, CEO · Lee Lin Liew, client · Dr. Ahmed Mahdi, professor). This replaces the single-quote plan; each quote is 3 lines or fewer.
- The proof strip can draw on 1,000+ DAU · ~49% AWS savings · ~93% storage cut.

---

# Part 4: Final Section Spec (all questions answered 2026-12-17)

Inspiration principles (not copies) come from brittanychiang.com, antfu.me, rauno.me, paco.me and emilkowal.ski. The stack is shown as text, not logo soup. Credentials are named. There are no skill bars and no typed-text gimmicks. The CV and contact are always one click away.

**Final order:** Nav · Hero · Experience · WAKIB case study · Selected Work · AIWorkflow · Skills + Education · Testimonials · Contact · Footer. Plus a mobile-only sticky "Download CV" button.

**Supersedes:** Part 3's "WAKIB inside Alif" (it gets its own section) and Part 3's slim-motion note (motion is now moderate).

| Section | Spec |
|---|---|
| **Nav** | Slim sticky bar, 64px. Name on the left · Experience · Work · Skills · Contact · Language toggle · Theme toggle · **Download CV** (teal). Hairline bottom border; blur allowed here only. The current section is highlighted (IntersectionObserver). Mobile: a sheet menu with `aria-expanded` |
| **Hero: credential split** | 12-column grid, max width about 1120px. **Left, 7 columns:** name (Geist, about 64px, tight tracking) · "AI Product Engineer" (about 20px, muted) · a 2-line impact sentence (20 words or fewer, about 18-20px) · CTAs "Download CV" (filled teal) and "Contact" (ghost) · an icon row (LinkedIn, GitHub, Email). **Right, 5 columns:** `profile.jpg` with a 4:5 crop, 12px radius, `priority`, no caption chip. **Below, full width:** a proof strip of 3 items separated by dividers, in Geist Mono at about 40px with teal numbers and muted 13px labels: `1,000+` daily users · `~49%` AWS savings found · `~93%` storage cut. No eyebrow |
| **Experience: impact ledger** | One row per role, 5 roles: TA at IUG · DogLibre · Alif (AI Product Engineer · Contract) · Approved Technologies · TAQAT. **Row:** left column has the company logo (24px, monochrome tint), company, dates and type (14px). Right column has the title, **one headline outcome** at about 20px with its metric in teal, and 2 bullets. The stack is one line of plain text. Clicking a row expands the full LinkedIn detail (accordion, `aria-expanded`). Rows are separated by gaps, not a border on every row. Moderate motion: rows reveal with a stagger |
| **WAKIB case study** | Problem → System → Result. A live-preview frame on one side. On the other: Problem (1 line) · What I built (multi-agent pipeline, self-healing jobs) · Results (1,000+ DAU, ~93% storage). Below that, a static SVG pipeline diagram (ingest → cluster → route → generate → validate → review). Links: Visit live · Read details. Note: wakib.ai can't be embedded in an iframe, so the existing preview approach stays |
| **Selected Work** | An asymmetric 2×2: one wide card (**NoBound Hires**, Alif context) plus 3 cards (Bridge AI, Raad, Clinics). Each card: WebP screenshot · problem in 1 line · one number · stack line. Clicking opens the rebuilt accessible modal (architecture details). A "More projects" link expands the rest inline |
| **AIWorkflow** | A static 4-step horizontal row: Discover · Design · Build · Measure. One line each, about business value. Vertical on mobile. No terminal styling |
| **Skills + Education** | **Capability grid by outcome**, 2×2 on the left (8 columns): Ship LLM products · Backend & APIs · Cloud cost & infra (AWS) · Product frontend. Each lists 3-4 tools as plain text plus one evidence line linked to a role or project. **Right (4 columns):** B.Eng. Computer Engineering, IUG · GPA 92.54 · ranked 4th · BridgeAI graduation project (team lead, multi-agent) · top 3 certs plus a "+6 more" link |
| **Testimonials** | 3 equal quotes in a row (CEO Ramahi · client Lee Lin Liew · Dr. Ahmed Mahdi), each 3 lines or fewer with name, role and company, no photos. Stacked on mobile |
| **Contact** | A plain sentence ("Open to AI product engineering roles. I usually reply within two days.") · the email large, with a copy button · a LinkedIn / GitHub / CV row · a 3-field form (name, email, message) with a honeypot field and server-side validation |
| **Footer** | One line: © 2026 Yasser Hegazy · links |

**Motion (moderate):**
- The hero fades in on load (stagger 60ms).
- Sections reveal once on enter.
- Experience rows and Work cards stagger in.
- The proof strip counts up once, about 800ms. Under reduced motion the final numbers show immediately.
- Hover and press feedback.
- Nothing loops. Everything honours `MotionConfig reducedMotion="user"`.

**Company logos:** agent 4 sources official logos for IUG, Alif Ventures, TAQAT, Approved Technologies and DogLibre into `public/images/logos/`. They are shown monochrome. **You approve them before merge**; any logo that isn't approved falls back to a text monogram.

**Certifications:** the top 3 are chosen from the current list in `en.ts`, preferring cloud and AI.

**Decisions locked. Nothing is pending from the user, except approving the logos at review.**

---

# Part 5: Polish pass (follow-up commits on the same PR, after the PR opens)
All six approved. Each one honours reduced motion, and none loop.
1. **WAKIB pipeline draws itself on scroll.** SVG stroke-dashoffset, run once.
2. **Spotlight border on Work cards.** A teal radial border follows the pointer. Fine pointers only, uses CSS variables (no React state per mouse move).
3. **Portrait treatment.** A subtle teal duotone frame plus a soft gradient behind it. Static.
4. **Oversized hero name.** Editorial scale, `clamp()` up to about 96px, tight tracking. The headline must stay at 2 lines or fewer and the CTAs visible at 375px.
5. **Fine grain.** A fixed, `pointer-events-none` pseudo-element at about 3% opacity. Dark theme only.
6. **Experience rows expand smoothly** using height-auto animation; the teal metric gives a brief accent pulse on open (one pulse, no loop).

---

# Part 6: Enhancement review (static review against taste, no-slop, redesign and web guidelines; 2026-12-17)
Verified clean: no hex colours in components, no em-dashes, no `outline-none`, no scroll listeners, no `h-screen`, logical properties only, the email matches the git history, the CV and portrait paths exist, and CountUp server-renders the final value (crawlers and no-JS visitors see the real numbers).

| # | Finding | Fix | Priority |
|---|---|---|---|
| E1 | **Each Experience row is one giant `<button>`** wrapping the logo, title, outcome, bullets and stack. Screen readers announce the whole block as one button label, and you can't select text to copy it | Make only the header line (title and chevron) a disclosure button with a full-row clickable area through a `::after` overlay; keep the content as plain text | High (a11y) |
| E2 | **Hero has 6 text groups** (name, role, impact, location, CTAs, icons); the taste rule caps it at 4 | Merge role and location into one line ("AI Product Engineer · Palestine, remote, open to relocation") and move the icon links into the same row as the CTAs | Med |
| E3 | **No skip link** | Add a visible-on-focus "Skip to content" link and `<main id="main">` in the layout | High (a11y) |
| E4 | **No custom 404** | Add `app/not-found.tsx` in the same design: one line plus Home and CV links | Low |
| E5 | **Every section opens with the same h2 + muted subtitle**, which makes the page monotone | Vary it: Experience and Work keep the subtitle; AIWorkflow, Skills and Testimonials drop it (the heading alone is enough); Contact uses the big sentence as its heading | Med |
| E6 | **Experience rows have no hover affordance** | Give the row a subtle `bg-surface` hover tint with the 12px radius, plus `:active` feedback | Med |
| E7 | **Both translation files ship to the browser** (every section is a client component that calls `translations[language]`) | Later: pass only the current language down, or make sections server components with an `?lang` cookie. Not blocking | Low (perf) |
| E8 | **The hero portrait is very small on mobile** (112px) | Keep it, but give it the duotone treatment from polish item 3 so it reads as intentional | Covered by Part 5 |
| E9 | **Proof strip labels sit below the numbers**; on mobile the three stacked rows are tall | On mobile, use a 3-column layout with smaller numbers (`text-3xl`) instead of stacking | Med |
| E10 | **Print / "Save as PDF" of the page is unstyled** | Add a small `@media print` block: hide the nav and FAB, use the light theme | Low |

Proposed execution: E1, E3, E6 and E9 go in the build-fix commit (small and safe). E2 and E5 go with the polish pass after screenshots, because they are visual judgement calls to confirm with the user. E4 and E10 are quick wins. E7 is a follow-up.

**Part 6 status:** E1, E2, E3, E4, E5, E6, E9 and E10 are done. E7 (ship only the active language) is a follow-up after the PR.

---

# Part 7: Visual upgrade v4 ("bold but professional")

User feedback after v3: "too simple, looks AI generated, mobile view is not good". Decisions (2026-12-18):
bold but professional, collapse + swipe on mobile, monochrome tech logos, 5 Sonnet agents.

## Global rules (unchanged from Part 2, still binding)
Dark default + light theme, one teal accent, Geist / Geist Mono / Plex Arabic, logical CSS only (ms/me/ps/pe/start/end),
RTL must work, zero em/en dashes, no glow blobs, no gradient text, no custom cursor, max 2 eyebrows on the page,
reduced motion respected (MotionConfig reducedMotion="user" + CSS media query), no window scroll listeners
(use IntersectionObserver / framer useScroll / CSS scroll-driven), animate only transform/opacity, no new npm packages,
lucide-react stays the icon set, Reveal (components/ui/Reveal.tsx) for in-view fades, `immediate` prop only above the fold.

## Goals
- Every section gets ONE memorable visual moment; no two sections share a layout family.
- Mobile page length roughly halved (currently ~12,000px at 390px wide).
- Section vertical spacing: mobile py-16, desktop py-24/28 (Section.tsx).
- Still fast: no heavy libs, images via next/image with sizes, below-fold images lazy.

## Per-section spec
1. Hero + nav + global (Agent A)
   - Mobile: portrait becomes a large image (full container width, aspect 4/5, max-h ~60vh) with a teal duotone edge treatment, name overlapping its bottom edge; desktop keeps split but portrait gets the duotone frame and a soft teal radial light behind it (static, not a blob animation).
   - Oversized name clamp up to ~96px on desktop, tight tracking.
   - Proof strip numbers count up once (CountUp exists) and sit in a bordered band with surface background.
   - Fine grain overlay: fixed, pointer-events-none pseudo element on body, ~3% opacity, dark theme only.
   - FloatingActions mobile CV bar only appears after the hero leaves the viewport (IntersectionObserver), so the CV CTA is not shown twice on first screen.
2. Experience + WAKIB (Agent B)
   - Experience on mobile: rows collapsed by default (company, role, the metric line only); tap to expand. Desktop: first row open, others collapsed. Smooth height expand (framer AnimatePresence height auto), metric gets a one-time accent underline sweep when it enters view.
   - Company monograms get a stronger treatment (teal-tinted square, mono letters).
   - WAKIB: pipeline steps draw a connecting line on scroll (`.pipeline-path`, CSS scroll-driven or IO + transform scaleX/scaleY). On mobile the 6 steps become a horizontal scroll-snap strip of compact chips instead of a tall vertical list. Results numbers larger.
3. Projects + AI workflow (Agent C)
   - Featured work cards: spotlight border following the pointer on desktop (`.work-card` with --mx/--my set via pointermove on the card itself, CSS radial-gradient border mask), subtle image zoom on hover.
   - Mobile: the 4 featured projects become a horizontal scroll-snap carousel (cards ~85% width, peek of next card, snap-mandatory, visible scroll position dots that are real buttons with aria-labels). Must work in RTL.
   - AI workflow: replace thin timeline with 4 big-number steps (01..04 in large mono outline/accent type is NOT allowed as section numbering eyebrow, but large step numerals inside the content are fine) in a 2x2 bento on desktop with one tinted cell; mobile 2x2 compact grid.
4. Skills + Education (Agent D)
   - Bento grid: 4 capability tiles of different sizes; each tile shows monochrome logos from /public/icons/tech/*.svg (render as CSS mask with bg-current so they follow the theme; label each with sr-only or visible name), the capability title, and its proof link. AWS has no icon: show "AWS" as a mono wordmark chip.
   - Available icons: python fastapi laravel php postgresql mysql redis docker kubernetes nextdotjs react typescript tailwindcss langchain langgraph githubactions supabase whatsapp git.
   - Education becomes its own card in the bento: large GPA 92.54 + Ranked 4th, degree, graduation project, certifications top 3 + "+6 more" disclosure (keep CertDisclosure).
5. Testimonials + Contact + Footer (Agent E)
   - Testimonials: one featured large quote (Ramahi) with big typographic quote mark in accent, plus two smaller ones; initials avatars (teal-tinted circles). Mobile: horizontal swipe carousel with snap.
   - Contact: the whole block sits in one elevated panel (surface bg, border, rounded-card larger radius, soft teal light in one corner, static). Left: headline (keep current copy), lead, email + copy, links. Right: form. Mobile: panel full width, form below, inputs comfortable (h-12).
   - Footer: bigger closing line with name + role, links, back-to-top link.

## Translations
Agents must NOT edit translations/*.ts (parallel edits clobber). Reuse existing keys. If a new string is required, hardcode nothing: report the key + EN + AR text in the final report and the lead adds it.
