const User = require("../models/User");
const Book = require("../models/Book");
const BorrowRecord =
  require("../models/BorrowRecord");

const asyncHandler =
  require("../utils/asyncHandler");


const getDashboard =
  asyncHandler(
    async (req, res) => {
      const now = new Date();

      const [
        totalUsers,
        totalBooks,
        totalCopies,
        availableCopies,
        activeBorrows,
        returnedBooks,
        overdueBooks,
      ] = await Promise.all([
        User.countDocuments(),

        Book.countDocuments(),

        Book.aggregate([
          {
            $group: {
              _id: null,
              total: {
                $sum: "$totalCopies",
              },
            },
          },
        ]),

        Book.aggregate([
          {
            $group: {
              _id: null,
              total: {
                $sum:
                  "$availableCopies",
              },
            },
          },
        ]),

        BorrowRecord.countDocuments({
          status: "BORROWED",
        }),

        BorrowRecord.countDocuments({
          status: "RETURNED",
        }),

        BorrowRecord.countDocuments({
          status: {
            $in: [
              "BORROWED",
              "OVERDUE",
            ],
          },
          dueDate: {
            $lt: now,
          },
        }),
      ]);


      res.json({
        success: true,

        data: {
          users: {
            total: totalUsers,
          },

          books: {
            uniqueTitles:
              totalBooks,

            totalCopies:
              totalCopies[0]
                ?.total || 0,

            availableCopies:
              availableCopies[0]
                ?.total || 0,
          },

          borrows: {
            active: activeBorrows,

            returned:
              returnedBooks,

            overdue:
              overdueBooks,
          },
        },
      });
    }
  );


module.exports = {
  getDashboard,
};