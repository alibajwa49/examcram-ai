import * as cheerio from "cheerio";
import { ScrapeResult, ScraperModule } from "./types";

export const mitOcwScraper: ScraperModule = {
  name: "MIT OpenCourseWare",

  async scrape(topic: string, keywords: string[]): Promise<ScrapeResult[]> {
    const results: ScrapeResult[] = [];
    const query = encodeURIComponent(`${topic} ${keywords.slice(0, 2).join(" ")} exam`);
    const url = `https://ocw.mit.edu/search/?q=${query}&t=Exams`;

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

      $(".search-result, .lr-row").each((_, el) => {
        const title = $(el).find("h3, .title").text().trim();
        const link = $(el).find("a").attr("href");
        const description = $(el).find("p, .description").text().trim();

        if (title && link && description.length > 20) {
          results.push({
            text: `${title}: ${description}`,
            source_url: link.startsWith("http") ? link : `https://ocw.mit.edu${link}`,
            source_name: `MIT OCW — ${title}`,
            type: "past_exam",
            scraped_at: new Date().toISOString(),
          });
        }
      });
    } catch (error) {
      console.error("MIT OCW scraper error:", error);
    }

    return results.slice(0, 5);
  },
};
