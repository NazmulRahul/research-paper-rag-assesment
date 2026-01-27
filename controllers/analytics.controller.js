import { getSemanticTopics } from "../services/analytics.service.js";
import log from "../utils/logger.js";
export async function analyticsController(req,res) {
  try {
    log.info("Getting Popular Topics")
    const topics = await getSemanticTopics(); // top 5 topics
    res.status(200).json({ popular_topics: topics });
  } catch (err) {
    log.error("Semantic Topic Error:", err);
    res.status(500).json({ error: err.message });
  }
}
