import { ScrapeResult, ScraperModule } from "./types";

const SUBREDDIT_MAP: Record<string, string[]> = {
  stem: ["learnmath", "AskPhysics", "chemhelp", "biology", "AskEngineers"],
  cs: ["learnprogramming", "compsci", "algorithms"],
  law: ["LawSchool", "LawStudents"],
  business: ["Accounting", "finance", "MBA"],
  humanities: ["AskHistorians", "philosophy", "literature"],
  health: ["medicalschool", "nursing", "pharmacy"],
};

export const redditScraper: ScraperModule = {
  name: "Reddit",

  async scrape(topic: string, keywords: string[], category?: string): Promise<ScrapeResult[]> {
    const results: ScrapeResult[] = [];
    const subreddits = SUBREDDIT_MAP[category || "stem"] || ["college", "studying"];
    const query = encodeURIComponent(`${topic} exam questions`);

    for (const subreddit of subreddits.slice(0, 2)) {
      try {
        const url = `https://www.reddit.com/r/${subreddit}/search.json?q=${query}&restrict_sr=1&limit=5&sort=relevance`;
        const response = await fetch(url, {
          headers: {
            "User-Agent": "ExamCramBot/1.0 (Educational Tool)",
          },
          signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) continue;

        const data = await response.json();
        const posts = data?.data?.children || [];

        for (const post of posts) {
          const { title, selftext, permalink, score } = post.data || {};
          if (title && score > 2) {
            const text = selftext
              ? `${title}\n${selftext.slice(0, 500)}`
              : title;
            results.push({
              text,
              source_url: `https://reddit.com${permalink}`,
              source_name: `Reddit r/${subreddit}`,
              type: "community",
              scraped_at: new Date().toISOString(),
            });
          }
        }

        await new Promise((r) => setTimeout(r, 1000));
      } catch (error) {
        console.error(`Reddit scraper error (r/${subreddit}):`, error);
      }
    }

    return results.slice(0, 5);
  },
};
