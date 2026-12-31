import { callClaude } from "./client";

const MIND_MAP_PROMPT = `You generate Mermaid.js mind map definitions for university students studying for exams.

Given lecture material, produce a 'mindmap' Mermaid diagram with:
- 1 root node (the overall topic)
- 4-8 primary branches (major themes)
- 2-5 children per branch (specific concepts / cases / formulas)
- Keep node labels SHORT (max 6 words each)
- Use only alphanumeric and basic punctuation in node labels
- Wrap labels in parentheses ( ) or double quotes if they contain spaces

Output ONLY the Mermaid code, no preamble, no code fence.

Example:
mindmap
  root((Algorithms))
    Sorting
      QuickSort
      MergeSort
      HeapSort
    Searching
      Binary search
      Linear search
    Graphs
      BFS
      DFS
      Dijkstra
`;

export async function generateMindMapMermaid(text: string): Promise<string> {
  const truncated = text.slice(0, 10000);
  const response = await callClaude(MIND_MAP_PROMPT, truncated, {
    maxTokens: 1500,
    temperature: 0.3,
  });
  let cleaned = response.trim();
  const codeBlock = cleaned.match(/```(?:mermaid)?\s*([\s\S]*?)```/);
  if (codeBlock) cleaned = codeBlock[1].trim();
  if (!cleaned.startsWith("mindmap")) {
    cleaned = "mindmap\n" + cleaned;
  }
  return cleaned;
}
