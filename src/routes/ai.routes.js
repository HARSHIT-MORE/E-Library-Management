const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  summarizeBook,
  usage,
} = require("../controllers/ai.controller");

/**
 * @swagger
 * tags:
 *   name: AI
 *   description: AI-powered book summaries and AI API quota usage
 */

/**
 * @swagger
 * /api/ai/usage:
 *   get:
 *     summary: Get remaining AI API quota
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AI API usage returned successfully
 *       401:
 *         description: Authentication required
 */
router.get("/usage", protect, usage);

/**
 * @swagger
 * /api/ai/books/{bookId}/summary:
 *   post:
 *     summary: Generate an AI summary for a book
 *     description: Generates and caches a summary. Repeated requests return the cached summary without consuming another AI API call.
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Book ID
 *     responses:
 *       200:
 *         description: Summary generated or returned from cache
 *       400:
 *         description: Book has no description or content to summarize
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Book not found
 *       502:
 *         description: AI service returned an invalid response
 */
router.post(
  "/books/:bookId/summary",
  protect,
  summarizeBook
);

module.exports = router;