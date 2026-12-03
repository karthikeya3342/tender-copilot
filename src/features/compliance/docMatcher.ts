import MiniSearch from "minisearch";

export interface DocMatchResult {
  found: string[];
  missing: string[];
}

export function matchMandatoryDocsLocal(
  documentText: string,
  mandatoryDocs: string[]
): DocMatchResult {
  const lines = documentText
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);

  if (lines.length === 0) {
    return { found: [], missing: mandatoryDocs };
  }

  const miniSearch = new MiniSearch<{ id: number; text: string }>({
    fields: ["text"],
    storeFields: ["text"],
    searchOptions: {
      fuzzy: 0.2,
      prefix: true,
      combineWith: "AND",
    },
  });

  miniSearch.addAll(lines.map((text, id) => ({ id, text })));

  const found: string[] = [];
  const missing: string[] = [];

  for (const docName of mandatoryDocs) {
    const results = miniSearch.search(docName);
    const hasStrongMatch = results.some((r) => r.score >= 1.5);
    if (hasStrongMatch) {
      found.push(docName);
    } else {
      missing.push(docName);
    }
  }

  return { found, missing };
}
