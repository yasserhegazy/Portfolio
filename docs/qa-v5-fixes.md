# QA v5: merged fixes from phone / tablet / desktop review (2026-12-18)

Tokens already set by lead: `rounded-card` (12px) for cards, `rounded-panel` (20px) for large panels
(proof band, contact panel, featured testimonial, education card). Container widens to 1320px at 2xl.
Do NOT edit translations/*.ts (an Arabic rewrite runs after you). Fix bidi in components (dir="auto", <bdi>).
Touch targets: every interactive element >= 44x44 hit area (visual can stay smaller via padding).
Keep: blue palette, one accent, no eyebrows added, no em/en dashes, logical props, RTL, both themes, reduced motion.

## P1 Hero / nav / global (Hero.tsx, hero/*, Navbar.tsx, FloatingActions.tsx, globals.css, layout.tsx)
- Hero must show CTAs on 375x667 and the proof band top on 1280x720: cap mobile portrait (e.g. max-h-[46svh]), reduce top padding on short screens ([@media(max-height:800px)]).
- Tall tablets (1024x1366): hero vertically balanced (e.g. [@media(min-height:1100px)]:min-h-[70dvh] + items-center), no huge void.
- Proof band: ONE numeric typeface for value + prefix + suffix (all spans same font family; currently mixed mono/sans), tabular-nums, larger at md (text-5xl md:text-6xl), keep icons + label + source, use rounded-panel.
- Arabic hero name: leading-[1.15] in RTL and spacing so it never collides with the role line; location line must not break inside a phrase (allow wrapping only between comma groups, e.g. split on '، ' / ', ' into nowrap spans).
- Name overlay on mobile photo: smaller below 390px so it doesn't hit the photo edge.
- Display headings scale up at 2xl.
- Nav: icon buttons min 44x44, header CTA h-11, nav links taller hit area.
- Mobile CV bar -> compact floating pill (h-11, rounded-full, bottom-4 end-4), appears after hero, hides while #contact or footer is in view.
- Hero glow must not create a visible background seam: fade it with a mask/radial falloff; add overflow-x-clip on the page wrapper/main so decorative glows never widen the page.

## P2 Experience + WAKIB (Experience.tsx, experience/*, WakibCaseStudy.tsx, wakib/*, ui/WakibLivePreview.tsx)
- Row title buttons: >= 44px tall hit area.
- Arabic metric/outcome lines mix English runs: wrap text in dir="auto"/<bdi> so order and punctuation render correctly.
- WAKIB preview tabs (Feed English / Arabic / Article): 44px hit targets.
- Tablet 768-1023: avoid company names wrapping awkwardly (give the meta column more room or stack meta above).
- Pause the WAKIB screenshot cycler when off-screen (IntersectionObserver).

## P3 Projects + AI workflow (Projects.tsx, work/*, AIWorkflow.tsx)
- Cards: flex flex-col, metric/stack/link block pinned with mt-auto so "View project" links align across a row.
- md (768-1023): no orphan full-width 16:9 card; the odd card becomes a horizontal split (image start, text end) or grid reshaped.
- Stack line: render as flex-wrap items so a separator never starts a line.
- Carousel dots: 44px hit area, small visual dot.
- AI workflow: all 4 cells same structure (numeral top, title+text aligned at the same baseline via flex-col/mt-auto), equal heights per row; inactive numerals one consistent subtle color, accent cell uses accent numeral.
- NoBound image crop: keep object-left, make sure it looks intentional at 1024.

## P4 Skills + Education (Skills.tsx, Education.tsx, skills/*)
- Remove decorative watermark glyphs (big N, LangGraph mark) and the dot/hatch patterns that compete with pills; keep at most a subtle tint on one tile.
- md (768-1023): 2-col bento: LLM tile spans 2; Backend | Cloud; Frontend | Education.
- Pills consistent: every pill gets an icon (use lucide-react icons for concepts without logos: RAG Database, Prompt caching Zap, Model routing Route, Cost Explorer ChartLine, CI/CD GitBranch, Docker etc keep logos).
- AWS chip text >= 12px. "+6 more" disclosure >= 44px hit.
- Evidence lines in Arabic: bidi-safe (dir="auto"/<bdi>).
- Education card uses rounded-panel.

## P5 Testimonials + Contact + Footer (Testimonials.tsx, testimonials/*, Contact.tsx, contact/*, Footer.tsx)
- Featured quote: fills its card (flex-col justify-between, quote text-2xl md:text-3xl 2xl:text-4xl), no large empty middle.
- Carousel dots: 44px hit area.
- Contact: panel radius rounded-panel (not 28px); at lg grid-cols-[1.1fr_1fr], headline text-4xl lg:text-5xl so columns balance; link pills grid-cols-2 on mobile and drop the duplicate Download CV pill (keep LinkedIn, GitHub); Send button h-12 px-8 text-base like hero CTAs.
- Footer at md: grid-cols-[1.4fr_1fr_1fr], columns top-aligned; social icon buttons 44px.
