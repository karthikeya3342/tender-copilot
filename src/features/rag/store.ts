import fs from "fs/promises";
import path from "path";
import { createAdminClient } from "@/lib/supabase/admin";
import { cosineSimilarity } from "./embeddings";
import { rankChunksBM25, reciprocalRankFusion } from "./hybridSearch";

export interface TenderChunk {
  chunkIndex: number;
  content: string;
  embedding: number[];
}

const RAG_STORE_DIR = path.join(process.cwd(), ".rag-store");
const memoryStore = new Map<string, TenderChunk[]>();

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function getStorePath(tenderId: string): string {
  const safeId = tenderId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(RAG_STORE_DIR, `${safeId}.json`);
}

async function saveChunksLocal(tenderId: string, chunks: TenderChunk[]): Promise<void> {
  memoryStore.set(tenderId, chunks);
  await fs.mkdir(RAG_STORE_DIR, { recursive: true });
  await fs.writeFile(getStorePath(tenderId), JSON.stringify(chunks), "utf-8");
}

async function loadChunksLocal(tenderId: string): Promise<TenderChunk[] | null> {
  const cached = memoryStore.get(tenderId);
  if (cached) return cached;

  try {
    const raw = await fs.readFile(getStorePath(tenderId), "utf-8");
    const parsed = JSON.parse(raw) as TenderChunk[];
    memoryStore.set(tenderId, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function saveChunks(tenderId: string, chunks: TenderChunk[]): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const rows = chunks.map((c) => ({
        tender_id: tenderId,
        chunk_index: c.chunkIndex,
        content: c.content,
        embedding: JSON.stringify(c.embedding),
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from("tender_chunks").insert(rows);
      if (!error) return;
      console.warn("[rag/store] Supabase insert failed, falling back to local:", error.message);
    } catch (err) {
      console.warn("[rag/store] Supabase error, falling back to local:", err);
    }
  }

  await saveChunksLocal(tenderId, chunks);
}

export async function searchChunks(
  tenderId: string,
  queryEmbedding: number[],
  topK = 5,
  queryText = ""
): Promise<string[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any).rpc("match_tender_chunks", {
        query_embedding: JSON.stringify(queryEmbedding),
        match_tender_id: tenderId,
        match_count: topK,
      });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((row: { content: string }) => row.content);
      }
      if (error) {
        console.warn("[rag/store] Supabase RPC failed, falling back to local:", error.message);
      }
    } catch (err) {
      console.warn("[rag/store] Supabase search error, falling back to local:", err);
    }
  }

  const chunks = await loadChunksLocal(tenderId);
  if (!chunks || chunks.length === 0) return [];

  const semantic = chunks
    .map((chunk) => ({
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK * 2);

  if (!queryText.trim()) {
    return semantic.slice(0, topK).map((item) => item.content);
  }

  const lexical = rankChunksBM25(chunks, queryText, topK * 2);
  return reciprocalRankFusion(semantic, lexical, topK);
}
