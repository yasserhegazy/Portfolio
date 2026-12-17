# Content Source of Truth (from LinkedIn + letters, 2026-12-17)

Agents: use ONLY these facts. No em-dashes in visible copy. Never publish recommenders' phone numbers or emails.

## Experience (newest first)
1. **Teaching Assistant**, Islamic University of Gaza (IUG) · Part-time · Aug 2026 to present · Hybrid
   - Teaches Assembly Language and Computer & Network Security labs; mentors students; prepares lab material with faculty.
2. **Software Engineer (Freelance, AWS cloud assessment)**, DogLibre (UAE, Web3) · Sep 2026 to Nov 2026 · Remote. **NEW, not yet on the site**
   - End-to-end AWS assessment (EKS, RDS PostgreSQL, EC2, CloudFront, serverless, multi-region) via read-only IAM Identity Center access. Production was never touched.
   - Mapped and documented the full architecture for the first time.
   - Used Cost Explorer, CloudWatch and Compute Optimizer to find **~49% potential monthly AWS savings**, with a phased plan.
   - Security and reliability review: IAM, stale keys, MFA, exposed ports, CI/CD roles, backups. Found a time-critical EKS version risk and designed the upgrade path. **The client started acting on it** by removing high-privilege legacy IAM users.
3. **AI Product Engineer**, Alif Ventures (Saudi Arabia) · Contract · Jun 2026 to Sep 2026 · Remote. **Title change: the site says "AI Engineer"**
   - End-to-end owner of **WAKIB.ai**, a bilingual AI intelligence platform taken to production with **1,000+ daily users**.
   - Multi-agent pipeline: semantic clustering, evidence selection, model routing, prompt caching, automated validation, human-in-the-loop review.
   - Self-healing background processing: durable queues, retries, recovery workers, monitoring and alerts.
   - Next.js SSR/ISR, edge caching, WebP, CI/CD and integration tests. **~93% less image storage**.
   - Also contributed to **NoBound Hires** (per the CEO's letter).
4. **Software Engineer (Intern)**, Approved Technologies W.L.L · Oct 2025 to Jun 2026 · Hybrid
   - Laravel SaaS: **+18% API reliability**; an API-first workflow; TDD that took test coverage on new features from **~30% to ~80%**; services handling 1,000+ daily requests.
5. **Full Stack Engineer (Intern)**, TAQAT · Aug 2025 to Jan 2026 · Hybrid
   - Led the backend of a healthcare SaaS for Gaza clinics (the **Clinics** project) with a 4-member team. Laravel/MySQL APIs, **500+ daily active users**.
6. **Frontend Developer**, LearnMore · Part-time · Nov 2022 to Apr 2023 (optional; can be dropped from the main timeline)

## Positioning
**Headline: "AI Product Engineer".** Range: applied AI, backend, cloud/AWS, forward-deployed. The theme is building for business impact, with metrics: 1,000+ DAU, ~49% AWS savings, ~93% storage cut, +18% reliability, 30% to 80% coverage, 500+ DAU.

## Testimonials (excerpts, 3 lines or fewer when rendered)
Show 3 of them. Use the shortened excerpts; the full text stays in the source letters.
1. **Eng. Ahmed Ramahi**, CEO & Founder, ALIF Ventures (letter, Nov 19 2026):
   "He approached engineering problems with a product-first mindset, proactively identifying bottlenecks, proposing practical architectural improvements, and delivering reliable solutions ahead of schedule."
   (The original sentence has an em-dash. The excerpt above replaces it with a comma.)
2. **Lee Lin Liew**, client, DogLibre / Tech for Good (LinkedIn, Nov 26 2026):
   "His recommendations were grounded in actual usage and billing data, rather than generic best practices. A knowledgeable, thorough and commercially minded AWS and cloud infrastructure specialist."
3. **Dr.-Ing. Ahmed Mahdi**, Assistant Professor, Computer Engineering, IUG (graduation project supervisor):
   "I was impressed by his holistic approach to system design, which is uncommon at the undergraduate level."
4. Alternatives: Dr. Ahmad Abudabbousa (IUG, "among the strongest students I have taught"); Tariq Nabulsi (career coach; leave this one out, since recruiters weigh coach quotes less).

## Academic facts
- B.Eng. Computer Engineering, IUG. GPA 92.54, ranked 4th.
- **BridgeAI** graduation project: team lead of 4 and AI engineer. Multi-agent system with LangChain and LangGraph plus a vector database. Project grade 92.
- Course grades: DSA 95, Assembly 95, DBMS 91.

## Conflicts to resolve
- **Alif title.** The CEO letter says "AI Product Engineer **Intern**"; LinkedIn says "Contract". Recommend "AI Product Engineer · Contract" to match LinkedIn and the CV.
- **Name spelling.** The letters use "Yaser Hijazi"; the site uses "Yasser Hegazy". Keep the site spelling, but add "Yaser Hijazi" to the JSON-LD `alternateName` for search.
- **"NoBound Hires" origin.** It came from the Alif work, so its project card should name Alif Ventures as the context.
