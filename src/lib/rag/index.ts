import { PDFParse } from "pdf-parse";
import { chunkText } from "./chunker";
import { embedBatch, embedText } from "./embeddings";
import { saveChunks, searchChunks, TenderChunk } from "./store";

export type { TenderChunk };

export async function indexTenderDocument(
  tenderId: string,
  fileBase64: string
): Promise<{ chunkCount: number; error?: string }> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return { chunkCount: 0, error: "GOOGLE_AI_API_KEY not configured" };

  try {
    const buffer = Buffer.from(fileBase64, "base64");
    const parser = new PDFParse({ data: buffer });
    const pdfData = await parser.getText();
    await parser.destroy();

    const rawChunks = chunkText(pdfData.text || "");
    if (rawChunks.length === 0) {
      return { chunkCount: 0, error: "No text extracted from PDF" };
    }

    const embeddings = await embedBatch(rawChunks, apiKey);
    const chunks: TenderChunk[] = rawChunks.map((content, idx) => ({
      chunkIndex: idx,
      content,
      embedding: embeddings[idx],
    }));

    await saveChunks(tenderId, chunks);
    return { chunkCount: chunks.length };
  } catch (err) {
    console.error("[rag] indexTenderDocument error:", err);
    return {
      chunkCount: 0,
      error: err instanceof Error ? err.message : "Failed to index tender document",
    };
  }
}

export async function retrieveTenderContext(
  tenderId: string,
  query: string,
  topK = 5
): Promise<string[]> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey || !query.trim()) return [];

  try {
    const queryEmbedding = await embedText(query, apiKey);
    return await searchChunks(tenderId, queryEmbedding, topK);
  } catch (err) {
    console.error("[rag] retrieveTenderContext error:", err);
    return [];
  }
}
