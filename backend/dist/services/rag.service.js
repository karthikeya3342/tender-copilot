import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { EMBEDDING_MODEL, isGeminiConfigured } from "../lib/gemini.js";
import { logger } from "../lib/logger.js";
import { extractPdfText } from "../lib/pdfText.js";
import { chunkText } from "../lib/ragUtils.js";
import { RagRepository } from "../repositories/rag.repository.js";
export class RagService {
    repo;
    constructor(repo = new RagRepository()) {
        this.repo = repo;
    }
    async embedText(text) {
        const genAI = new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);
        const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
        const result = await model.embedContent(text);
        return result.embedding.values;
    }
    async embedBatch(texts, batchSize = 20) {
        const genAI = new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);
        const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
        const embeddings = [];
        for (let i = 0; i < texts.length; i += batchSize) {
            const batch = texts.slice(i, i + batchSize);
            const res = await model.batchEmbedContents({
                requests: batch.map((content) => ({
                    content: { role: "user", parts: [{ text: content }] },
                })),
            });
            for (const emb of res.embeddings) {
                embeddings.push(emb.values);
            }
        }
        return embeddings;
    }
    async indexTenderDocument(tenderId, fileBase64) {
        if (!isGeminiConfigured()) {
            return { chunkCount: 0, error: "GOOGLE_AI_API_KEY not configured" };
        }
        try {
            const rawText = await extractPdfText(fileBase64);
            const rawChunks = await chunkText(rawText);
            if (rawChunks.length === 0) {
                return { chunkCount: 0, error: "No text extracted from PDF" };
            }
            const embeddings = await this.embedBatch(rawChunks);
            const chunks = rawChunks.map((content, idx) => ({
                chunkIndex: idx,
                content,
                embedding: embeddings[idx],
            }));
            await this.repo.saveChunks(tenderId, chunks);
            return { chunkCount: chunks.length };
        }
        catch (err) {
            logger.warn("RAG indexTenderDocument failed", {
                tenderId,
                reason: err instanceof Error ? err.message : "unknown",
            });
            return {
                chunkCount: 0,
                error: err instanceof Error ? err.message : "Failed to index tender document",
            };
        }
    }
    async retrieveTenderContext(tenderId, query, topK = 5) {
        if (!isGeminiConfigured() || !query.trim())
            return [];
        try {
            const queryEmbedding = await this.embedText(query);
            return await this.repo.searchChunks(tenderId, queryEmbedding, topK, query);
        }
        catch (err) {
            logger.warn("RAG retrieveTenderContext failed", {
                tenderId,
                reason: err instanceof Error ? err.message : "unknown",
            });
            return [];
        }
    }
}
//# sourceMappingURL=rag.service.js.map