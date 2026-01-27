import express from 'express'
import { analyticsController } from '../controllers/analytics.controller.js'

const router=express.Router()
/**
 * @swagger
 * /api/analytics:
 *   get:
 *     summary: Get system-wide analytics
 *     description: |
 *       Returns global analytics about papers — including total number of uploaded papers,
 *       total views across all papers, and optionally the most-viewed or recently added papers.
 *     responses:
 *       200:
 *         description: Successfully fetched analytics data.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalPapers:
 *                   type: integer
 *                   example: 42
 *                 totalViews:
 *                   type: integer
 *                   example: 1834
 *                 mostViewedPapers:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       title:
 *                         type: string
 *                         example: "Blockchain Applications and Sustainability Issues"
 *                       views:
 *                         type: integer
 *                         example: 123
 *                       cloudinaryUrl:
 *                         type: string
 *                         example: "https://res.cloudinary.com/demo/paper123.pdf"
 */
router.get('/',analyticsController)

export default router