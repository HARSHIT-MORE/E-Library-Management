const express = require("express");

const {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require("../controllers/book.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");

const {
  createBookSchema,
  updateBookSchema,
} = require("../validators/schemas");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Books
 *   description: Book management and search endpoints
 */

/**
 * @swagger
 * /api/books:
 *   get:
 *     summary: Get all books
 *     tags: [Books]
 *     responses:
 *       200:
 *         description: Books returned successfully
 */
router.get("/", getBooks);

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     summary: Get a book by ID
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Book ID
 *     responses:
 *       200:
 *         description: Book returned successfully
 *       404:
 *         description: Book not found
 */
router.get("/:id", getBookById);

/**
 * @swagger
 * /api/books:
 *   post:
 *     summary: Create a new book (Admin only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - author
 *               - totalCopies
 *             properties:
 *               title:
 *                 type: string
 *                 example: Atomic Habits
 *               author:
 *                 type: string
 *                 example: James Clear
 *               isbn:
 *                 type: string
 *                 example: "9780735211292"
 *               description:
 *                 type: string
 *                 example: A book about building good habits through small changes.
 *               content:
 *                 type: string
 *                 example: Small changes in daily behavior can compound into remarkable results over time.
 *               category:
 *                 type: string
 *                 example: Self Help
 *               publishedYear:
 *                 type: integer
 *                 example: 2018
 *               totalCopies:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       201:
 *         description: Book created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 */
router.post(
  "/",
  protect,
  authorize("ADMIN"),
  validate(createBookSchema),
  createBook
);

/**
 * @swagger
 * /api/books/{id}:
 *   patch:
 *     summary: Update a book (Admin only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Book ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               author:
 *                 type: string
 *               description:
 *                 type: string
 *               content:
 *                 type: string
 *               category:
 *                 type: string
 *               publishedYear:
 *                 type: integer
 *               totalCopies:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Book updated successfully
 *       400:
 *         description: Invalid update data
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 *       404:
 *         description: Book not found
 */
router.patch(
  "/:id",
  protect,
  authorize("ADMIN"),
  validate(updateBookSchema),
  updateBook
);

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     summary: Delete a book (Admin only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Book ID
 *     responses:
 *       200:
 *         description: Book deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 *       404:
 *         description: Book not found
 */
router.delete(
  "/:id",
  protect,
  authorize("ADMIN"),
  deleteBook
);

module.exports = router;