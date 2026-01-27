import express from "express";
import {
    getAllPapers,
    getPaper,
    deletePaper,
    getStats,
} from "../../research-paper-rag2/controllers/paper.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/papers/getAll:
 *   get:
 *     summary: Get all uploaded papers
 *     description: Fetches all papers in the database with metadata and download links.
 *     responses:
 *       200:
 *         description: Successfully fetched papers.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: "671f2c14e1234abcde123456"
 *                   title:
 *                     type: string
 *                     example: "Blockchain Applications and Sustainability Issues"
 *                   authors:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["Roberto Leonardo Rana", "Pasquale Giungato"]
 *                   year:
 *                     type: integer
 *                     example: 2024
 *                   cloudinaryUrl:
 *                     type: string
 *                     example: "https://res.cloudinary.com/your-cloud/pdf123.pdf"
 *                   qdrantCollection:
 *                     type: string
 *                     example: "blockchain_papers"
 *                   views:
 *                     type: integer
 *                     example: 12
 */
router.get("/getAll", getAllPapers);

/**
 * @swagger
 * /api/papers/getById/{id}:
 *   get:
 *     summary: Get a single paper by ID
 *     description: Returns metadata, author info, and Cloudinary download link for the specified paper.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the paper
 *     responses:
 *       200:
 *         description: Paper found and returned successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 title:
 *                   type: string
 *                 authors:
 *                   type: array
 *                   items:
 *                     type: string
 *                 cloudinaryUrl:
 *                   type: string
 *                 views:
 *                   type: integer
 *       404:
 *         description: Paper not found.
 */
router.get("/getById/:id", getPaper);

/**
 * @swagger
 * /api/papers/deleteById/{id}:
 *   delete:
 *     summary: Delete a paper by ID
 *     description: Deletes a paper from MongoDB, Cloudinary, and Qdrant (if applicable).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the paper to delete
 *     responses:
 *       200:
 *         description: Paper deleted successfully.
 *       404:
 *         description: Paper not found.
 */
router.delete("/deleteById/:id", deletePaper);

/**
 * @swagger
 * /api/papers/{id}/stats:
 *   get:
 *     summary: Get paper statistics
 *     description: Returns statistics like view count and other analytics for a given paper.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Paper ID
 *     responses:
 *       200:
 *         description: Successfully fetched paper stats.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 views:
 *                   type: integer
 *                   example: 45
 *                 lastViewedAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Paper not found.
 */
router.get("/:id/stats", getStats);

export default router;
