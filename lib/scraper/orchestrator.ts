import { mitOcwScraper } from "./mit-ocw";
import { redditScraper } from "./reddit";
import { studylibScraper } from "./studylib";
import type { ScrapeResult } from "./types";

const scrapers = [mitOcwScraper, redditScraper, studylibScraper];

export async function scrapeAllSources(
  topic: string,
  discipline: string,
  keywords: string[],
  maxResults: number = 10
): Promise<ScrapeResult[]> {
  const results = await Promise.allSettled(
    scrapers.map((scraper) => 
      scraper.scrape(topic, keywords).catch((err) => {
        console.error(`Scraper ${scraper.name} failed:`, err);
        return [] as ScrapeResult[];
      })
    )
  );

  const allResults: ScrapeResult[] = [];
  for (const result of results) {
    if (result.status === "fulfilled" && Array.isArray(result.value)) {
      allResults.push(...result.value);
    }
  }

  // Deduplicate by source_url
  const seen = new Set<string>();
  const unique = allResults.filter((r) => {
    if (seen.has(r.source_url)) return false;
    seen.add(r.source_url);
    return true;
  });

  return unique.slice(0, maxResults);
}
