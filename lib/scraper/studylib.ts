import * as cheerio from "cheerio";
import { ScrapeResult, ScraperModule } from "./types";

export const studylibScraper: ScraperModule = {
  name: "StudyLib",

  async scrape(topic: string, keywords: string[]): Promise<ScrapeResult[]> {
    const results: ScrapeResult[] = [];
    const query = encodeURIComponent(`${topic} ${keywords[0] || ""} exam`);
    const url = `https://studylib.net/search?query=${query}`;

    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) return results;

      const html = await response.text();
      const $ = cheerio.load(html);

      $(".search-result-item, .doc-item").each((_, el) => {
        const title = $(el).find("h3, .title, a").first().text().trim();
        const link = $(el).find("a").attr("href");
        const snippet = $(el).find("p, .snippet, .description").text().trim();

        if (title && link) {
          results.push({
            text: snippet || title,
            source_url: link.startsWith("http") ? link : `https://studylib.net${link}`,
            source_name: `StudyLib — ${title.slice(0, 60)}`,
            type: "study_document",
            scraped_at: new Date().toISOString(),
          });
        }
      });
    } catch (error) {
      console.error("StudyLib scraper error:", error);
    }

    return results.slice(0, 5);
  },
};
