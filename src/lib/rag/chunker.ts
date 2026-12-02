export function chunkText(text: string, chunkSize = 1000, overlap = 200): string[] {
  const cleaned = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!cleaned) return [];

  const chunks: string[] = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);

    if (end < cleaned.length) {
      const lastBreak = Math.max(
        cleaned.lastIndexOf("\n\n", end),
        cleaned.lastIndexOf(". ", end)
      );
      if (lastBreak > start + chunkSize * 0.5) {
        end = lastBreak + 1;
      }
    }

    const slice = cleaned.slice(start, end).trim();
    if (slice) chunks.push(slice);

    if (end >= cleaned.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}
