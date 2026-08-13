const express = require("express");

const {
  borrow,
  returnBorrowedBook,
  getMyBorrowHistory,
  getAllBorrowRecords,
} = require("../controllers/borrow.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");

const {
  borrowBookSchema,
} = require("../validators/schemas");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Borrowing
 *   description: Borrow and return books, and view borrowing history
 */

router.use(protect);

/**
 * @swagger
 * /api/borrows/books/{bookId}:
 *   post:
 *     summary: Borrow a book
 *     tags: [Borrowing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Book ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               borrowingDays:
 *                 type: integer
 *                 example: 14
 *     responses:
 *       201:
 *         description: Book borrowed successfully
 *       400:
 *         description: Book unavailable or invalid borrowing period
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Book not found
 */
router.post(
  "/books/:bookId",
  validate(borrowBookSchema),
  borrow
);

/**
 * @swagger
 * /api/borrows/{borrowId}/return:
 *   patch:
 *     summary: Return a borrowed book
 *     tags: [Borrowing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: borrowId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Borrow Record ID
 *     responses:
 *       200:
 *         description: Book returned successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Active borrow record not found
 */
router.patch(
  "/:borrowId/return",
  returnBorrowedBook
);

/**
 * @swagger
 * /api/borrows/my-history:
 *   get:
 *     summary: Get current user's borrowing history
 *     tags: [Borrowing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Borrowing history returned successfully
 *       401:
 *         description: Authentication required
 */
router.get(
  "/my-history",
  getMyBorrowHistory
);

/**
 * @swagger
 * /api/borrows:
 *   get:
 *     summary: Get all borrowing records (Admin only)
 *     tags: [Borrowing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All borrowing records returned successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 */
router.get(
  "/",
  authorize("ADMIN"),
  getAllBorrowRecords
);

module.exports = router;