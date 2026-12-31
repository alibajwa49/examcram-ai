import pdfParse from "pdf-parse";

export interface ExtractedPage {
  pageNumber: number;
  content: string;
  /** Set for audio and video, which are cited by time instead of page. */
  timestamp?: string;
}

export interface ExtractionResult {
  text: string;
  pages: ExtractedPage[];
  kind: "pdf" | "docx" | "pptx" | "txt" | "image" | "audio" | "video" | "unknown";
}

interface PdfPage {
  pageNumber: number;
  getTextContent(options: object): Promise<{
    items: { str: string; transform: number[] }[];
  }>;
}

async function readPdfPage(page: PdfPage): Promise<string> {
  const { items } = await page.getTextContent({
    normalizeWhitespace: false,
    disableCombineTextItems: false,
  });
  let text = "";
  let lastY: number | undefined;
  for (const item of items) {
    const y = item.transform[5];
    text += lastY === undefined || lastY === y ? item.str : `\n${item.str}`;
    lastY = y;
  }
  return text;
}

export async function extractTextFromPDF(buffer: Buffer): Promise<ExtractionResult> {
  try {
    // pdf-parse joins all pages into one string with no page markers, so keep
    // each page's text as it is read. This is what makes page numbers exact.
    const pages: ExtractedPage[] = [];
    const pagerender = async (page: PdfPage) => {
      const content = (await readPdfPage(page)).trim();
      if (content) pages.push({ pageNumber: page.pageNumber, content });
      return content;
    };
    // The library awaits this callback, but its types only allow a string.
    // pdf-parse rejects valid PDFs ("bad XRef entry") when given a Node Buffer
    // on current Node versions, but reads the same bytes as a Uint8Array.
    const bytes = new Uint8Array(buffer) as Buffer;
    const data = await pdfParse(bytes, {
      pagerender: pagerender as unknown as (page: unknown) => string,
    });
    return { text: data.text, pages, kind: "pdf" };
  } catch (error) {
    throw new Error(
      `PDF parsing failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function extractTextFromFile(
  buffer: Buffer,
  filename: string
): Promise<ExtractionResult> {
  const ext = filename.toLowerCase().split(".").pop();

  switch (ext) {
    case "pdf":
      return extractTextFromPDF(buffer);
    case "txt": {
      const text = buffer.toString("utf-8");
      // Decoding never fails, so check for signs that this is not really text.
      const badChars = text.match(/[\u0000\uFFFD]/g)?.length ?? 0;
      if (badChars > text.length * 0.1) throw new Error("File is not UTF-8 text");
      return { text, pages: [{ pageNumber: 1, content: text }], kind: "txt" };
    }
    case "docx":
      return extractTextFromDocx(buffer);
    case "pptx":
      return extractTextFromPptx(buffer);
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}

async function extractTextFromDocx(buffer: Buffer): Promise<ExtractionResult> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return {
    text: result.value,
    pages: [{ pageNumber: 1, content: result.value }],
    kind: "docx",
  };
}

async function extractTextFromPptx(buffer: Buffer): Promise<ExtractionResult> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);

  const slideFiles: { name: string; num: number }[] = [];
  zip.forEach((relPath) => {
    const match = relPath.match(/^ppt\/slides\/slide(\d+)\.xml$/);
    if (match) {
      slideFiles.push({ name: relPath, num: parseInt(match[1], 10) });
    }
  });
  slideFiles.sort((a, b) => a.num - b.num);

  const pages: ExtractedPage[] = [];
  let combined = "";
  for (const slide of slideFiles) {
    const file = zip.file(slide.name);
    if (!file) continue;
    const xml = await file.async("string");
    const text = extractTextFromPptxXml(xml);
    if (text.trim().length > 0) {
      pages.push({ pageNumber: slide.num, content: text });
      combined += (combined ? "\n\n" : "") + `[Slide ${slide.num}]\n${text}`;
    }
  }

  if (pages.length === 0) {
    throw new Error("PPTX contains no extractable text");
  }
  return { text: combined, pages, kind: "pptx" };
}

function extractTextFromPptxXml(xml: string): string {
  const runs: string[] = [];
  const regex = /<a:t[^>]*>([^<]*)<\/a:t>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const decoded = match[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
    if (decoded.trim().length > 0) runs.push(decoded);
  }
  return runs.join(" ").trim();
}

export function chunkText(text: string, maxChunkSize: number = 4000): string[] {
  if (text.length <= maxChunkSize) return [text];

  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  let currentChunk = "";

  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length > maxChunkSize) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = paragraph;
    } else {
      currentChunk += "\n\n" + paragraph;
    }
  }

  if (currentChunk.trim()) chunks.push(currentChunk.trim());
  return chunks;
}

export function citationLabel(page: ExtractedPage): string {
  return page.timestamp ? `[${page.timestamp}]` : `[p.${page.pageNumber}]`;
}

export function pagesToCitationBlock(pages: ExtractedPage[]): string {
  return pages
    .map((p) => `${citationLabel(p)}\n${p.content}`)
    .join("\n\n---\n\n");
}
