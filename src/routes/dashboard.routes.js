const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const {
  getDashboard,
} = require("../controllers/dashboard.controller");

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Administrative library statistics
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Get library dashboard statistics (Admin only)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics returned successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 */
router.get(
  "/",
  protect,
  authorize("ADMIN"),
  getDashboard
);

module.exports = router;