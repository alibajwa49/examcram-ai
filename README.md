# ExamCram AI

A web app that turns a lecture into an exam study pack: a study guide with page citations, practice questions and a mind map.

I built this as a prototype for a university assignment. You can try it in a couple of minutes, with no accounts or API keys.

![ExamCram landing page](docs/screenshots/landing.png)

## Try the demo

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/alibajwa49/examcram-ai.git
cd examcram-ai
npm install
npm run dev
```

1. Open [localhost:3000](http://localhost:3000) and choose **Upload a lecture**.
2. Add any PDF, Word, PowerPoint or text file.
3. Choose **Build my study pack**.
4. Look through the tabs, then open **Practice** and choose **Generate questions**.

Don't create a `.env.local` file for the demo. Without an API key, the app runs in demo mode: your file is really read, but the study pack is a built-in example, and the app labels it as a sample.

## Screenshots

These show demo mode.

**Study guide with citations**

![Sample study guide with a readiness score and page citations](docs/screenshots/study-guide.png)

**Practice questions**

![Sample exam-style practice questions](docs/screenshots/practice.png)

**Upload**

![Upload page with a PDF selected](docs/screenshots/upload.png)

## Features

- **Study guide:** what to know, how to answer, common traps and key terms, with prompts for seven subject areas
- **Page citations:** points show the page or timestamp they came from
- **Practice questions:** exam-style questions with worked solutions
- **Mind map:** a diagram of how the topics connect
- **Many file types:** PDF, Word, PowerPoint, text, images, audio, video and YouTube links
- **Read-aloud and image export**
- **Burner mode:** the lecture text isn't stored, and the session is deleted when you leave

## Engineering highlights

- **Citations are checked in code.** Each page is labelled before it goes to the AI. Any citation to a page the AI wasn't shown is removed from the answer. See [`lib/citations.ts`](lib/citations.ts).
- **Private by default.** One shared check decides who can view, process, share or delete a session. See [`lib/session-access.ts`](lib/session-access.ts).
- **It fails honestly.** An unreadable file gives a clear error, never made-up content.
- **Tested.** Automated tests cover citations, uploads, access rules and burner mode.

## Tech used

| Area | Tools |
|---|---|
| App | Next.js 14 (App Router), React 18, TypeScript |
| Design | Tailwind CSS, Radix UI, Framer Motion |
| AI | Anthropic Claude for study guides and image text, OpenAI for subject detection and transcription |
| Data and sign-in | Supabase (PostgreSQL), Clerk |
| Files and diagrams | pdf-parse, Mammoth, JSZip, Mermaid |
| Tests | Vitest |

## How it works

1. **Upload:** extract the text and keep track of its pages or timestamps.
2. **Classify:** detect the subject and pick a matching prompt.
3. **Generate:** send the labelled text to the AI and ask for a structured study guide.
4. **Check:** remove citations to pages that weren't in the source.
5. **Show:** display the study pack, then create practice questions and a mind map on request.

```
app/          Pages and API routes
components/   Upload, results and dashboard interface
lib/          AI pipeline, citations, file reading, access rules, database
supabase/     Database migrations
tests/        Automated tests
```

## Run the tests

```bash
npm run test:run
```

## Current limits

This is a prototype, not a finished product.

- It has been tested in demo mode and with automated tests, not yet with live AI, sign-in or database accounts.
- Study guides use roughly the first 12,000 characters of a lecture.
- Page citations are most precise for PDFs. Word files are treated as a single page.
- The flashcards page has no cards yet, and searching online for related questions doesn't return results.
- Paid plans aren't available.

<details>
<summary><strong>Running it with real services</strong></summary>

1. Copy `.env.example` to `.env.local`, then replace every placeholder you need with your own Anthropic, OpenAI, Clerk and Supabase keys.
2. Run the files in `supabase/migrations` in number order. `003` needs the `pg_cron` extension, and deletes leftover burner sessions after about an hour.
3. Point a Clerk webhook for `user.created` at `/api/webhooks/clerk`.

Never commit `.env.local`. It's already ignored by Git.

</details>
