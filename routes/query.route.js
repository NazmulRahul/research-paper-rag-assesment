import express from "express";
import { getQueries, handleQuery } from "../controllers/query.controller.js";

const router = express.Router();
/**
* @swagger
 * /query:
 *   post:
 *     summary: Ask a question about uploaded papers (RAG pipeline)
 *     tags: [Query]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question:
 *                 type: string
 *                 example: What methodology was used in the transformer paper?
 *               top_k:
 *                 type: integer
 *                 example: 5
 *               paper_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["665200e64d7fa06047ecd002"]
 *     responses:
 *       200:
 *         description: Returns the generated answer with citations and confidence score
 *       400:
 *         description: Missing question or invalid payload
 */
router.post("/", handleQuery);
router.get('/history',getQueries)
export default router;