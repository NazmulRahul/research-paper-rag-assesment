import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { OpenAIEmbeddings } from "@langchain/openai";
import log from "../utils/logger.js";

export async function generateEmbeddingsAndStore(chunks, paper,filename) {
    const embeddings = new OpenAIEmbeddings({
        apiKey: process.env.OPENAI_API_KEY,
        model: "text-embedding-3-large",
    });

    const client = new QdrantClient({
        url: process.env.QDRANT_URL,
        apiKey: process.env.QDRANT_API_KEY,
    });

    const enrichedDocs = chunks.map((chunk) => ({
        ...chunk,
        metadata: {
            ...chunk.metadata,
            paper_id: paper._id.toString(),
            paper_title: paper.title,
            fileName:filename
        },
    }));

    // Store all vectors in Qdrant collection
    await QdrantVectorStore.fromDocuments(enrichedDocs, embeddings, {
        client,
        collectionName: "research_papers",
    });

    log.info(`Stored ${chunks.length} chunks for paper: ${paper.title}`);
}
