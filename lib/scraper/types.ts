export interface ScrapeResult {
  text: string;
  source_url: string;
  source_name: string;
  type: string;
  scraped_at: string;
}

export interface ScraperModule {
  name: string;
  scrape(topic: string, keywords: string[]): Promise<ScrapeResult[]>;
}
