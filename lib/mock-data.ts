import type {
  ClassificationResult,
  ExamBreakdown,
  PracticeQuestion,
  ScrapedQuestion,
  NightBeforeOutput,
} from "@/types";

export const DEMO_MODE = !process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "sk-ant-your_key_here";

export const mockClassification: ClassificationResult = {
  discipline: "stem_cs",
  confidence: 0.94,
  keywords: ["algorithms", "data structures", "time complexity", "sorting", "binary search", "graphs"],
  promptSet: "exam-cs",
  category: "cs",
};

export const mockBreakdown: ExamBreakdown = {
  readiness_score: {
    overall: 72,
    sections: [
      { name: "Coverage", score: 78, total: 100 },
      { name: "Depth", score: 70, total: 100 },
      { name: "Practice readiness", score: 65, total: 100 },
      { name: "Trap awareness", score: 75, total: 100 },
    ],
  },
  bullshit_meter: {
    items: [
      { content: "Historical anecdote about Donald Knuth writing TAOCP in Stanford in the 1960s", rationale: "Pure history — examiners test the algorithms, not the lineage", sourceCitation: { page: 3 } },
      { content: "Motivational slide comparing programming to jazz improvisation", rationale: "Analogy used to set tone — won't appear on the exam", sourceCitation: { page: 5 } },
      { content: "Tangent on quantum computing at the end of complexity lecture", rationale: "Flagged as 'optional reading' — not part of the examinable syllabus", sourceCitation: { page: 42 } },
    ],
  },
  need_to_know: [
    "Big-O Notation: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ). Always simplify to the dominant term and drop constants. [p.4]",
    "Binary Search requires a SORTED array. Time: O(log n). Compare middle element, eliminate half each step. Off-by-one errors are the #1 exam mistake. [p.7]",
    "Merge Sort: Divide array in half recursively, merge sorted halves. Time: O(n log n) in ALL cases. Space: O(n). Stable sort. [p.9]",
    "Quick Sort: Pick pivot, partition around it. Average O(n log n), worst O(n²) when pivot is min/max. Not stable. In-place. [p.10]",
    "Hash Tables: Average O(1) lookup/insert/delete. Worst case O(n) with collisions. Know chaining vs open addressing. [p.12]",
    "BFS uses a Queue → finds shortest path in unweighted graphs. DFS uses a Stack (or recursion) → good for cycle detection and topological sort. [p.14]",
    "Dijkstra's Algorithm: Shortest path in weighted graphs (non-negative weights). Uses priority queue. Time: O((V+E) log V). [p.15]",
    "Dynamic Programming: Optimal substructure + overlapping subproblems. Top-down (memoization) vs bottom-up (tabulation). [p.18]",
    "Binary Search Tree: Left < Root < Right. Balanced BST (AVL/Red-Black) guarantees O(log n) operations. [p.20]",
    "Graph representations: Adjacency Matrix O(V²) space — good for dense graphs. Adjacency List O(V+E) space — good for sparse graphs. [p.22]",
    "Stack: LIFO — push/pop O(1). Queue: FIFO — enqueue/dequeue O(1). [p.24]",
    "Heap: Complete binary tree. Min-heap: parent ≤ children. Insert/extract-min: O(log n). [p.26]",
    "Recursion: Every recursive solution needs a base case and a recursive case. [p.28]",
    "Amortized Analysis: Average cost per operation over worst-case sequence. [p.30]",
    "NP-Completeness: P ⊆ NP. NP-Complete problems are hardest in NP. [p.35]",
  ],
  how_to_answer: [
    "Complexity Analysis Questions: (1) Identify the input size n. (2) Count the dominant operation. (3) Analyze loops — nested loops multiply, sequential loops add. (4) Express as O(f(n)). [p.4]",
    "Algorithm Trace-Through: (1) Write out the initial state clearly. (2) Step through EACH iteration. (3) Show the state after each major operation. (4) Box your final answer. [p.8]",
    "\"Design an algorithm\" Questions: (1) Plain English approach. (2) Write pseudocode. (3) Analyze time and space complexity. (4) Discuss edge cases. [p.11]",
    "Comparison Questions: Use a table format. Compare on: time complexity, space, stability, in-place, use cases. Conclude with when to use each. [p.13]",
    "Graph Algorithm Questions: (1) Draw the graph. (2) State which algorithm and WHY. (3) Show the order of visited nodes. (4) Track distances/parents in a table. [p.16]",
    "Dynamic Programming Questions: (1) Define the subproblem. (2) Write the recurrence. (3) Identify base cases. (4) Show the DP table. (5) Trace back the solution. [p.19]",
    "Code Output Questions: (1) Track ALL variables. (2) Careful with loop bounds. (3) Watch pre/post-increment. (4) Check termination conditions. [p.25]",
  ],
  traps: [
    "Confusing O(n log n) with O(n²) — QuickSort worst case is O(n²), not O(n log n). Insertion sort is O(n) best case on nearly-sorted input. [p.10]",
    "Off-by-one errors in binary search — use < vs <= correctly. Template: while(left <= right), left = mid+1, right = mid-1. [p.7]",
    "Dijkstra's does NOT work with negative edge weights — use Bellman-Ford. Classic trick question. [p.15]",
    "BFS finds shortest path in UNWEIGHTED graphs only. DFS does NOT find shortest paths. [p.14]",
    "Incorrect space complexity for recursive algorithms — every recursive call adds a frame. Merge sort is O(n) total space. [p.9]",
  ],
  key_terms: [
    { term: "Big-O Notation", definition: "Upper bound on growth rate of time or space as input size grows", priority: "HIGH", sourceCitation: { page: 4 } },
    { term: "Stable Sort", definition: "Preserves relative order of equal elements", priority: "HIGH", sourceCitation: { page: 9 } },
    { term: "In-place Algorithm", definition: "Uses O(1) extra space; modifies input directly", priority: "MEDIUM", sourceCitation: { page: 10 } },
    { term: "Amortized Time", definition: "Average time per operation over a worst-case sequence", priority: "MEDIUM", sourceCitation: { page: 30 } },
    { term: "Adjacency List", definition: "Graph representation using array of linked lists — O(V+E) space", priority: "HIGH", sourceCitation: { page: 22 } },
    { term: "Dynamic Programming", definition: "Solve overlapping subproblems by storing results", priority: "HIGH", sourceCitation: { page: 18 } },
    { term: "Greedy Algorithm", definition: "Makes locally optimal choice at each step", priority: "MEDIUM", sourceCitation: { page: 31 } },
    { term: "Topological Sort", definition: "Linear ordering of DAG vertices such that for every edge (u,v), u appears before v", priority: "MEDIUM", sourceCitation: { page: 17 } },
    { term: "Memoization", definition: "Top-down DP: cache function results to avoid recomputation", priority: "HIGH", sourceCitation: { page: 18 } },
    { term: "NP-Complete", definition: "Decision problems both in NP and NP-hard", priority: "LOW", sourceCitation: { page: 35 } },
  ],
};

export const mockPracticeQuestions: PracticeQuestion[] = [
  {
    question_text: "You are given an unsorted array of n integers. Describe an algorithm to find the kth smallest element in O(n) average time. What is the worst case?",
    type: "design",
    difficulty: 3,
    full_solution: "Use QuickSelect (modified QuickSort):\n1. Pick a random pivot\n2. Partition array around pivot\n3. If pivot index == k-1, return pivot\n4. If pivot index > k-1, recurse on left partition\n5. If pivot index < k-1, recurse on right partition\n\nAverage time: O(n) — each recursive call processes half the array on average.\nWorst case: O(n²) — when pivot is always the minimum or maximum element.\n\nTo guarantee O(n) worst case, use Median of Medians algorithm for pivot selection.",
    reasoning: "Tests understanding of QuickSelect, partitioning, and average vs worst case analysis",
    common_errors: [
      "Sorting first and indexing — this gives O(n log n), not O(n)",
      "Using a max-heap of size k — this is O(n log k), not O(n)",
      "Forgetting to mention the worst case of QuickSelect",
    ],
    likelihood: "very_likely",
    source: "ai",
  },
  {
    question_text: "Trace through BFS on the following graph starting from vertex A:\nA → B, C\nB → D, E\nC → F\nD → (none)\nE → F\nF → (none)\n\nList the order vertices are visited and the contents of the queue at each step.",
    type: "trace_through",
    difficulty: 2,
    full_solution: "Queue: [A], Visited: {A}\nDequeue A → visit A → enqueue B, C\nQueue: [B, C], Visited: {A, B, C}\nDequeue B → visit B → enqueue D, E\nQueue: [C, D, E], Visited: {A, B, C, D, E}\nDequeue C → visit C → enqueue F\nQueue: [D, E, F], Visited: {A, B, C, D, E, F}\nDequeue D → visit D → no new neighbors\nQueue: [E, F]\nDequeue E → visit E → F already visited\nQueue: [F]\nDequeue F → visit F → no new neighbors\nQueue: []\n\nVisit order: A, B, C, D, E, F",
    reasoning: "Tests ability to trace BFS algorithm step by step",
    common_errors: [
      "Not marking vertices as visited when ENQUEUED (not when dequeued) — leads to duplicates",
      "Confusing BFS (queue) with DFS (stack)",
      "Not showing queue contents at each step — partial credit lost",
    ],
    likelihood: "very_likely",
    source: "ai",
  },
  {
    question_text: "What is the time complexity of the following code?\n\nfor (int i = 1; i < n; i *= 2) {\n    for (int j = 0; j < i; j++) {\n        doSomething(); // O(1)\n    }\n}",
    type: "complexity_analysis",
    difficulty: 4,
    full_solution: "Outer loop: i = 1, 2, 4, 8, ..., n → runs log₂(n) times\nInner loop runs i times for each iteration of outer loop.\n\nTotal operations: 1 + 2 + 4 + 8 + ... + n = 2n - 1\n\nThis is a geometric series: Σ(2^k) for k=0 to log₂(n) = 2^(log₂(n)+1) - 1 = 2n - 1\n\nTime complexity: O(n)\n\nCommon wrong answer: O(n log n) — students multiply outer O(log n) by inner O(n), but the inner loop doesn't run n times every iteration.",
    reasoning: "Tests understanding of nested loop analysis where inner loop depends on outer variable",
    common_errors: [
      "Answering O(n log n) by incorrectly assuming inner loop always runs n times",
      "Answering O(n²) by treating it like standard nested loops",
      "Not recognizing the geometric series pattern",
    ],
    likelihood: "likely",
    source: "ai",
  },
  {
    question_text: "Explain the difference between Merge Sort and Quick Sort. When would you choose one over the other? Include time complexity, space complexity, and stability in your comparison.",
    type: "short_answer",
    difficulty: 2,
    full_solution: "| Property | Merge Sort | Quick Sort |\n|----------|------------|------------|\n| Best Case | O(n log n) | O(n log n) |\n| Average Case | O(n log n) | O(n log n) |\n| Worst Case | O(n log n) | O(n²) |\n| Space | O(n) | O(log n) |\n| Stable | Yes | No |\n| In-place | No | Yes |\n\nChoose Merge Sort when:\n- Stability is required (preserving equal element order)\n- Guaranteed O(n log n) is needed\n- Working with linked lists (no random access needed)\n\nChoose Quick Sort when:\n- Average-case performance matters (lower constant factors)\n- Memory is constrained (in-place)\n- Data fits in cache (better locality of reference)",
    reasoning: "Fundamental comparison question testing depth of understanding of two key sorting algorithms",
    common_errors: [
      "Forgetting that Quick Sort worst case is O(n²)",
      "Claiming Quick Sort is stable",
      "Not mentioning that Merge Sort requires O(n) extra space",
    ],
    likelihood: "very_likely",
    source: "ai",
  },
  {
    question_text: "Given a directed graph, describe how you would detect if it contains a cycle. Provide pseudocode and analyze the time complexity.",
    type: "design",
    difficulty: 3,
    full_solution: "Use DFS with three-color marking:\n- WHITE: unvisited\n- GRAY: in current DFS path (being processed)\n- BLACK: fully processed\n\nPseudocode:\n```\nfunction hasCycle(graph):\n    color all vertices WHITE\n    for each vertex v:\n        if color[v] == WHITE:\n            if dfs(v) returns true:\n                return true\n    return false\n\nfunction dfs(v):\n    color[v] = GRAY\n    for each neighbor u of v:\n        if color[u] == GRAY:  // back edge found\n            return true\n        if color[u] == WHITE:\n            if dfs(u) returns true:\n                return true\n    color[v] = BLACK\n    return false\n```\n\nTime: O(V + E) — visits each vertex and edge once\nSpace: O(V) — color array + recursion stack",
    reasoning: "Tests graph algorithm design with DFS, cycle detection, and complexity analysis",
    common_errors: [
      "Using only visited/unvisited — this detects cycles in undirected graphs but not directed",
      "Forgetting to handle disconnected components (need to try DFS from all unvisited vertices)",
      "Not analyzing space complexity (recursion stack can be O(V) in worst case)",
    ],
    likelihood: "likely",
    source: "ai",
  },
];

export const mockScrapedQuestions: ScrapedQuestion[] = [
  {
    text: "Suppose you have an array of n elements. You want to find the maximum element. Prove that any comparison-based algorithm requires at least n-1 comparisons in the worst case.",
    source_url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_final/",
    source_name: "MIT OCW — 6.006 Introduction to Algorithms, Final Exam 2020",
    type: "proof",
    scraped_at: new Date().toISOString(),
  },
  {
    text: "You are given a binary search tree with n nodes. Describe an algorithm to find the kth smallest element in O(h) time, where h is the height of the tree. What modification to the BST structure allows O(h) time?",
    source_url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_quiz2/",
    source_name: "MIT OCW — 6.006 Quiz 2, 2020",
    type: "design",
    scraped_at: new Date().toISOString(),
  },
  {
    text: "Consider Dijkstra's algorithm run on a graph with some negative edge weights. Give a small example (4-5 vertices) where Dijkstra's produces an incorrect result. Explain why Bellman-Ford handles this correctly.",
    source_url: "https://www.reddit.com/r/compsci/comments/example/dijkstras_exam_question",
    source_name: "Reddit r/compsci — Past Exam Discussion",
    type: "short_answer",
    scraped_at: new Date().toISOString(),
  },
  {
    text: "Implement a function that determines if a given string of parentheses is balanced. Your solution should run in O(n) time. Trace through your algorithm on the input '(()(()))'.",
    source_url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
    source_name: "MIT OCW — 6.006 Problem Set 3",
    type: "implementation",
    scraped_at: new Date().toISOString(),
  },
];

export const mockNightBefore: NightBeforeOutput = {
  top_concepts: [
    { rank: 1, concept: "Big-O complexity analysis — know how to analyze nested loops, recursive functions, and amortized operations", confidence: 0.96 },
    { rank: 2, concept: "BFS vs DFS — when to use each, trace through examples, know BFS gives shortest path in unweighted graphs", confidence: 0.93 },
    { rank: 3, concept: "Sorting algorithms — Merge Sort (stable, O(n log n) always) vs Quick Sort (in-place, O(n²) worst case)", confidence: 0.91 },
    { rank: 4, concept: "Binary Search — exact implementation with correct bounds, O(log n), requires sorted input", confidence: 0.89 },
    { rank: 5, concept: "Dynamic Programming — define subproblem, write recurrence, fill table, trace back solution", confidence: 0.87 },
    { rank: 6, concept: "Hash Tables — O(1) average ops, collision resolution (chaining vs open addressing), worst case O(n)", confidence: 0.84 },
    { rank: 7, concept: "Dijkstra's Algorithm — shortest path with non-negative weights, uses priority queue, O((V+E) log V)", confidence: 0.82 },
    { rank: 8, concept: "Binary Search Trees — insert/search/delete O(h), balanced BSTs guarantee O(log n)", confidence: 0.78 },
    { rank: 9, concept: "Heaps and Priority Queues — insert/extract O(log n), build O(n), used in Dijkstra's and heap sort", confidence: 0.74 },
    { rank: 10, concept: "Graph representations — adjacency matrix vs adjacency list, trade-offs in space and time", confidence: 0.70 },
  ],
  likely_questions: [
    { question: "Analyze the time complexity of a given code snippet with nested/dependent loops", answer_framework: "Identify loop bounds → count iterations of inner loop per outer iteration → sum total ops → simplify to Big-O" },
    { question: "Trace BFS or DFS on a given graph, showing queue/stack contents at each step", answer_framework: "Draw graph → initialize data structure → dequeue/pop → enqueue/push unvisited neighbors → mark visited → repeat until empty" },
    { question: "Compare two sorting algorithms (e.g. Merge Sort vs Quick Sort) with table format", answer_framework: "Table columns: best/avg/worst time, space, stable?, in-place? → state when to prefer each → mention real-world considerations" },
    { question: "Design a DP solution for an optimization problem (e.g. coin change, LCS, knapsack)", answer_framework: "Define subproblem in words → write recurrence → identify base cases → show table → give time/space complexity" },
    { question: "Detect a cycle in a directed graph or find shortest path in a weighted graph", answer_framework: "State algorithm choice and justify → provide pseudocode → trace through example → analyze time O(V+E) and space O(V)" },
  ],
  formula_sheet: [
    "Binary Search: O(log n) time, O(1) space — while(left <= right), mid = left + (right-left)/2",
    "Merge Sort: O(n log n) time, O(n) space — stable",
    "Quick Sort: O(n log n) avg, O(n²) worst — in-place, not stable",
    "Heap Insert/Extract: O(log n) — Build Heap: O(n)",
    "BFS/DFS: O(V + E) time, O(V) space",
    "Dijkstra's: O((V+E) log V) with binary heap — non-negative weights only",
    "Bellman-Ford: O(V·E) — handles negative weights, detects negative cycles",
    "Hash Table: O(1) avg, O(n) worst for insert/search/delete",
    "Geometric Series: 1 + 2 + 4 + ... + 2^k = 2^(k+1) - 1",
    "Master Theorem: T(n) = aT(n/b) + O(n^d) → compare log_b(a) with d",
  ],
  avoid_these: [
    "DO NOT say BFS finds shortest path in weighted graphs — use Dijkstra's or Bellman-Ford.",
    "DO NOT multiply nested loop complexities blindly — if the inner loop depends on the outer variable, sum the actual iterations.",
    "DO NOT forget edge cases in algorithm design questions — empty input, single element, duplicates, already sorted.",
  ],
  readiness_score: {
    overall: 78,
    sections: [
      { name: "Coverage", score: 82, total: 100 },
      { name: "Depth", score: 76, total: 100 },
      { name: "Practice readiness", score: 72, total: 100 },
      { name: "Trap awareness", score: 82, total: 100 },
    ],
  },
};
