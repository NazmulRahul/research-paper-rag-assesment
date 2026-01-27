import redis from "../config/redis.js";
import cosineSimilarity from "compute-cosine-similarity";
import log from "./logger.js";
// Retrieve cache answered by semantic search
export async function getSemanticCache(queryEmbedding, threshold = 0.9) {
    const keys = await redis.keys("semantic:vec:*");
    let bestMatchKey = null;
    let bestScore = 0;

    for (const key of keys) {
        const cachedRaw = await redis.get(key);
        if (!cachedRaw) continue;

        const cached = JSON.parse(cachedRaw);
        const sim = cosineSimilarity(queryEmbedding, cached.embedding);

        if (sim > bestScore) {
            bestScore = sim;
            bestMatchKey = key;
        }
    }

    if (bestScore >= threshold && bestMatchKey) {
        log.info(`Semantic cache hit (similarity ${bestScore.toFixed(3)})`)
        const cached = JSON.parse(await redis.get(bestMatchKey));
        return cached.response;
    }
    log.info(`Semantic cache miss,best=${bestScore.toFixed(3)}`)
    return null;
}

// Save new embedding + response
export async function setSemanticCache(question, embedding, response) {
    const key = `semantic:vec:${question.toLowerCase().trim()}`;
    await redis.set(
        key,
        JSON.stringify({
            question,
            embedding,
            response,
        }),
        "EX",
        60 * 60 * 24 // 24-hour expiry
    );
}
