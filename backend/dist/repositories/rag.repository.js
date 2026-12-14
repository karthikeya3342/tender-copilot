import fs from "fs/promises";
import os from "os";
import path from "path";
import { logger } from "../lib/logger.js";
import { cosineSimilarity, rankChunksBM25, reciprocalRankFusion } from "../lib/ragUtils.js";
import { createAdminClient } from "../lib/supabase.js";
const RAG_STORE_DIR = path.join(os.tmpdir(), "tender-copilot-rag");
const memoryStore = new Map();
function getStorePath(tenderId) {
    const safeId = tenderId.replace(/[^a-zA-Z0-9_-]/g, "_");
    return path.join(RAG_STORE_DIR, `${safeId}.json`);
}
async function saveChunksLocal(tenderId, chunks) {
    memoryStore.set(tenderId, chunks);
    try {
        await fs.mkdir(RAG_STORE_DIR, { recursive: true });
        await fs.writeFile(getStorePath(tenderId), JSON.stringify(chunks), "utf-8");
    }
    catch {
        // Ephemeral / read-only filesystem fallback stays in memoryStore
    }
}
async function loadChunksLocal(tenderId) {
    const cached = memoryStore.get(tenderId);
    if (cached)
        return cached;
    try {
        const raw = await fs.readFile(getStorePath(tenderId), "utf-8");
        const parsed = JSON.parse(raw);
        memoryStore.set(tenderId, parsed);
        return parsed;
    }
    catch {
        return null;
    }
}
export class RagRepository {
    async saveChunks(tenderId, chunks) {
        try {
            const supabase = createAdminClient();
            const rows = chunks.map((c) => ({
                tender_id: tenderId,
                chunk_index: c.chunkIndex,
                content: c.content,
                embedding: JSON.stringify(c.embedding),
            }));
            const { error } = await supabase.from("tender_chunks").insert(rows);
            if (!error)
                return;
            logger.warn("Supabase tender_chunks insert failed, falling back to tmp store", {
                reason: error.message,
            });
        }
        catch (err) {
            logger.warn("Supabase tender_chunks error, falling back to tmp store", {
                reason: err instanceof Error ? err.message : "unknown",
            });
        }
        await saveChunksLocal(tenderId, chunks);
    }
    async searchChunks(tenderId, queryEmbedding, topK = 5, queryText = "") {
        try {
            const supabase = createAdminClient();
            const { data, error } = await supabase.rpc("match_tender_chunks", {
                query_embedding: JSON.stringify(queryEmbedding),
                match_tender_id: tenderId,
                match_count: topK,
            });
            if (!error && Array.isArray(data) && data.length > 0) {
                return data.map((row) => row.content);
            }
            if (error) {
                logger.warn("Supabase match_tender_chunks failed, falling back to tmp store", {
                    reason: error.message,
                });
            }
        }
        catch (err) {
            logger.warn("Supabase match_tender_chunks error, falling back to tmp store", {
                reason: err instanceof Error ? err.message : "unknown",
            });
        }
        const chunks = await loadChunksLocal(tenderId);
        if (!chunks || chunks.length === 0)
            return [];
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
}
//# sourceMappingURL=rag.repository.js.map