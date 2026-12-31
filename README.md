# ExamCram AI

Upload any university lecture. Get exam-ready in 10 minutes.

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- Accounts for: [Clerk](https://clerk.com), [Supabase](https://supabase.com), [Stripe](https://stripe.com), [Anthropic](https://anthropic.com), [OpenAI](https://openai.com)

### Setup

1. **Clone and install:**

```bash
cd examcram-ai
npm install
```

2. **Configure environment variables:**

Copy `.env.local` and fill in your API keys:

| Variable | Source |
|----------|--------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard |
| `CLERK_SECRET_KEY` | Clerk Dashboard |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard |
| `ANTHROPIC_API_KEY` | Anthropic Console |
| `OPENAI_API_KEY` | OpenAI Platform |
| `STRIPE_SECRET_KEY` | Stripe Dashboard |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard |

3. **Set up the database:**

Run every migration in your Supabase SQL editor, in number order. `003` schedules the job that deletes burner sessions after an hour, using the `pg_cron` extension.

```bash
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_examcram_v13.sql
supabase/migrations/003_burner_cleanup.sql
```

4. **Configure Clerk webhooks:**

Point your Clerk webhook to `https://your-domain.com/api/webhooks/clerk` for `user.created` events.

5. **Run the dev server:**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Architecture

```
app/
├── (auth)/            # Clerk sign-in/sign-up
├── (dashboard)/       # Protected pages: dashboard, upload, results, night-before
├── api/               # API routes: upload, classify, process, practice, scrape, webhooks
└── page.tsx           # Landing page

components/
├── ui/                # Base UI: button, card, tabs, accordion, badge, progress
├── upload/            # UploadZone, ProcessingState
├── results/           # ResultsTabs, section components, NightBeforeDisplay
├── dashboard/         # NavHeader, StatsBar, SubjectCard, UpgradeBanner
└── scraper/           # ScrapedQuestionsPanel

lib/
├── ai/                # Claude/OpenAI clients, prompt chains per discipline, pipeline orchestration
├── scraper/           # MIT OCW, Reddit, StudyLib scrapers + quality filter
├── db/                # Supabase client and query layer
├── pdf/               # PDF/DOCX text extraction and chunking
└── stripe/            # Stripe checkout and portal helpers
```

## AI Pipeline

1. **Upload** → Extract text from PDF/DOCX/PPTX
2. **Classify** → Detect discipline (STEM, Law, Business, etc.) using GPT-4o-mini
3. **Process** → Generate 4-section exam breakdown using Claude with discipline-specific prompts
4. **Practice** → Generate calibrated practice questions with solutions
5. **Scrape** → Search web for real past exam questions (async)

## Supported Disciplines

STEM (Math, Physics, Chemistry, Biology, Engineering), Computer Science, Law, Business & Finance, Economics, Medicine, Nursing, Psychology, Humanities (History, Literature, Philosophy), Social Science, Education.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), Tailwind CSS, Radix UI
- **AI:** Anthropic Claude (primary), OpenAI GPT-4o-mini (classification/fallback)
- **Auth:** Clerk
- **Database:** Supabase (PostgreSQL)
- **Payments:** Stripe
- **Scraping:** Cheerio (static), Playwright (dynamic)
