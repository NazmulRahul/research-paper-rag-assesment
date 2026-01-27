import Redis from "ioredis";
import dotenv from "dotenv";
import log from "../utils/logger.js";

dotenv.config();

const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 3,
});

redis.on("connect", () => log.info("Connected to Redis"));
redis.on("error", (error) => log.error("Redis Error:", error.message));

export default redis;