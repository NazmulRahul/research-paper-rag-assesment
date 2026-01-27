import { intelligentQuery } from "../services/query.service.js";
import { QueryHistory } from "../models/QueryHistory.js";
import log from "../utils/logger.js";
export async function handleQuery(req, res) {
    try {
      //question, number top chunks, paper_ids 
        const { question, top_k = 5, paper_ids = [] } = req.body;
        log.info(question);
        if (!question)
            return res.status(400).json({ error: "Question is required." });

        const response = await intelligentQuery(question, top_k, paper_ids);

        res.status(200).json(response);
    } catch (err) {
        log.error("Query Error:", err);
        res.status(500).json({ error: err.message });
    }
}

export async function getQueries(req, res) {
    try {
        const limit=5
        // Find all, sort by createdAt descending
        log.info('Fetching Recent Queries')
        const history = await QueryHistory.find()
            .sort({ createdAt: -1 })
            .limit(limit)      
            .lean();
        // log.info(history[0])
        log.info('Recent queries successfully fetched')
        res.status(200).json({
            count: history.length,
            queries: history.map((q) => ({
                id: q._id,
                question: q.question,
                answer: q.answer,
                confidence: q.confidence,
                citations: q.citations,
                sourcesUsed: q.sourcesUsed,
                createdAt: q.createdAt,
            })),
        });
    } catch (error) {
        log.error("Failed to fetch query history:");
        res.status(500).json({ error: "Internal Server Error" });
    }
}
