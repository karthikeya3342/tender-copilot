import MiniSearch from "minisearch";

export interface RankedChunk {
  chunkIndex: number;
  content: string;
  score: number;
}

export function rankChunksBM25(
  chunks: { chunkIndex: number; content: string }[],
  query: string,
  topK = 10
): RankedChunk[] {
  if (chunks.length === 0 || !query.trim()) return [];

  const miniSearch = new MiniSearch<{ id: number; content: string }>({
    fields: ["content"],
    storeFields: ["content"],
    searchOptions: {
      fuzzy: 0.2,
      prefix: true,
      combineWith: "OR",
    },
  });

  miniSearch.addAll(chunks.map((c) => ({ id: c.chunkIndex, content: c.content })));

  return miniSearch
    .search(query)
    .slice(0, topK)
    .map((r) => ({
      chunkIndex: r.id,
      content: r.content as string,
      score: r.score,
    }));
}

export function reciprocalRankFusion(
  semantic: RankedChunk[],
  lexical: RankedChunk[],
  topK = 5,
  k = 60
): string[] {
  const scores = new Map<number, { content: string; rrf: number }>();

  semantic.forEach((item, rank) => {
    const prev = scores.get(item.chunkIndex);
    const add = 1 / (k + rank + 1);
    scores.set(item.chunkIndex, {
      content: item.content,
      rrf: (prev?.rrf ?? 0) + add,
    });
  });

  lexical.forEach((item, rank) => {
    const prev = scores.get(item.chunkIndex);
    const add = 1 / (k + rank + 1);
    scores.set(item.chunkIndex, {
      content: item.content,
      rrf: (prev?.rrf ?? 0) + add,
    });
  });

  return Array.from(scores.values())
    .sort((a, b) => b.rrf - a.rrf)
    .slice(0, topK)
    .map((item) => item.content);
}
