import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE } from "@/lib/mock-data";

const scrapeSchema = z.object({
  topic: z.string().min(3),
  discipline: z.string(),
  keywords: z.array(z.string()),
  count: z.number().min(1).max(10).default(5),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = scrapeSchema.parse(body);

    // Demo mode does no real scraping, so there are no real questions to show.
    if (DEMO_MODE) {
      return NextResponse.json({ success: true, data: [], cached: false });
    }

    const { generateContentHash } = await import("@/lib/utils");
    const { getCachedScrape, cacheScrapeResults } = await import("@/lib/db/queries");
    const { scrapeAllSources } = await import("@/lib/scraper/orchestrator");

    const topicHash = generateContentHash(
      `${parsed.topic}-${parsed.discipline}-${parsed.keywords.join(",")}`
    );

    const cached = await getCachedScrape(topicHash);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    let questions: unknown[] = [];

    try {
      const scraped = await scrapeAllSources(
        parsed.topic,
        parsed.discipline,
        parsed.keywords,
        parsed.count
      );
      questions = scraped.map((s) => ({
        text: s.text,
        source_url: s.source_url,
        source_name: s.source_name,
        type: s.type,
        scraped_at: s.scraped_at,
      }));
    } catch (err) {
      console.error("Scraper pipeline failed:", err);
    }

    // Finding nothing is a valid answer. Never fill the gap with AI-written
    // questions: their source links would be invented.
    if (questions.length > 0) {
      await cacheScrapeResults(topicHash, parsed.discipline, questions);
    }

    return NextResponse.json({ success: true, data: questions, cached: false });
  } catch (error) {
    console.error("Scrape error:", error);
    return NextResponse.json(
      { success: false, error: { code: "SCRAPE_FAILED", message: "Question scraping failed" } },
      { status: 500 }
    );
  }
}
