import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { OpenAIEmbeddings } from "@langchain/openai";
import OpenAI from "openai";
import { QueryHistory } from "../models/QueryHistory.js";
import log from "../utils/logger.js";
import dotenv from "dotenv";
import { ExtractTopicList } from "../utils/utils.js";
import { TopicList } from "../models/Topics.js";
import redis from "../config/redis.js";
import { getSemanticCache, setSemanticCache } from "../utils/semanticCache.js";
dotenv.config();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// log.info('here1')
// Intelligent query with RAG
export async function intelligentQuery(question, topK = 5, paperIds = []) {
   
    const client = new QdrantClient({
        url: process.env.QDRANT_URL,
        apiKey: process.env.QDRANT_API_KEY,
    });

    const embeddings = new OpenAIEmbeddings({
        apiKey: process.env.OPENAI_API_KEY,
        model: "text-embedding-3-large",
    });

    //redis
    //  Generate embedding vector for the new question
    const queryEmbedding = await embeddings.embedQuery(question);

    //  Try fetching a semantically similar cached answer
    const cachedResponse = await getSemanticCache(queryEmbedding);
    if (cachedResponse) {
        log.info(`🧠 Retrieved from semantic cache for: "${question}"`);
        return cachedResponse;
    }

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
        embeddings,
        {
            client,
            collectionName: "research_papers",
        }
    );
    let filter = undefined;
    if (paperIds && paperIds.length > 0) {
        filter = {
            must: [
                {
                    key: "metadata.paper_id",
                    match: { any: paperIds.map(String) },
                },
            ],
        };
    }

    const results = await vectorStore.similaritySearchWithScore(question, topK);
    const docs = results.map(([doc, score]) => {
        doc.metadata = {
            ...doc.metadata,
            score, // store relevance score for later
        };
        return doc;
    });

    // Build context for the model
    const context = docs
        .map(
            (d, i) =>
                `Source ${i + 1} (Page ${d.metadata?.page || "?"}, Score: ${
                    d.metadata?.score?.toFixed(3) || "?"
                }): ${d.pageContent}`
        )
        .join("\n\n");

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.3,
        messages: [
            {
                role: "system",
                content:
                    "You are an AI research assistant. Use the provided academic paper context to answer questions precisely. Always cite your sources.",
            },
            {
                role: "user",
                content: `Context:\n${context}\n\nQuestion: ${question}`,
            },
        ],
    });

    log.info("here8");

    const answer = completion.choices[0].message.content;

    const citations = docs.map((doc) => ({
        paperTitle: doc.metadata?.paper_title || "Unknown Paper",
        page: doc.metadata?.page || null,
        relevanceScore: doc.metadata?.score || 0.0, // now real value
    }));
    log.info(citations);
    const sources_used = [
        ...new Set(docs.map((doc) => doc.metadata?.fileName || "Unknown PDF")),
    ];

    // Compute confidence as the mean of top k scorces
    const avgScore =
        docs.reduce((sum, d) => sum + (d.metadata?.score || 0), 0) /
        docs.length;
    const confidence = Math.min(1, avgScore);
    let topics = await ExtractTopicList(docs[0].pageContent, question);
    log.info(topics);
    log.info(typeof topics);
    topics = topics?.length > 5 ? topics.slice(0, 5) : topics;
    try {
        await updateTopics(topics);
        log.info("TopiList updated");
    } catch (error) {
        log.error("Topic update failed");
    }
    await QueryHistory.create({
        question,
        answer,
        citations,
        sourcesUsed: sources_used,
        confidence,
        responseTimeMs: 0,
    });
    const response = {
        answer,
        citations,
        sources_used,
        confidence,
    };

    await setSemanticCache(question, queryEmbedding, response);
    log.info(`Semantic cache stored for "${question}"`);

    return {
        answer,
        citations,
        sources_used,
        confidence,
    };
}
// Update topiclist after each query.
async function updateTopics(newTopics) {
    // log.info('inside')
    let topicDoc = await TopicList.findOne({});

    if (!topicDoc) throw new Error("Topic list not found");
    // log.info(topicDoc)
    topicDoc.TopicList.push(...newTopics);

    // Step 3: If list exceeds 100, randomly remove extras
    if (topicDoc.TopicList.length > 100) {
        // Shuffle the array randomly
        topicDoc.TopicList = topicDoc.TopicList.sort(() => 0.5 - Math.random());
        // Keep only first 100
        topicDoc.TopicList = topicDoc.TopicList.slice(0, 100);
    }

    await topicDoc.save();

    return topicDoc;
}


