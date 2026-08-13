const BorrowRecord =
  require("../models/BorrowRecord");

const asyncHandler =
  require("../utils/asyncHandler");

const {
  borrowBook,
  returnBook,
} = require("../services/borrow.service");


const borrow = asyncHandler(
  async (req, res) => {
    const { borrowingDays } =
      req.body;

    const borrowRecord =
      await borrowBook({
        userId: req.user._id,
        bookId: req.params.bookId,
        borrowingDays:
          borrowingDays || 14,
      });

    res.status(201).json({
      success: true,
      message:
        "Book borrowed successfully",
      data: borrowRecord,
    });
  }
);


const returnBorrowedBook =
  asyncHandler(
    async (req, res) => {
      const borrowRecord =
        await returnBook({
          userId: req.user._id,
          borrowId: req.params.borrowId,
        });

      res.json({
        success: true,
        message:
          "Book returned successfully",
        data: borrowRecord,
      });
    }
  );


const getMyBorrowHistory =
  asyncHandler(
    async (req, res) => {
      const records =
        await BorrowRecord.find({
          user: req.user._id,
        })
          .populate(
            "book",
            "title author category"
          )
          .sort({
            createdAt: -1,
          });

      const now = new Date();

      /*
      Dynamically identify overdue books.
      */
      const updatedRecords =
        records.map((record) => {
          if (
            record.status ===
              "BORROWED" &&
            record.dueDate < now
          ) {
            record.status =
              "OVERDUE";
          }

          return record;
        });

      res.json({
        success: true,
        data: updatedRecords,
      });
    }
  );


/*
ADMIN: GET ALL BORROW RECORDS
*/
const getAllBorrowRecords =
  asyncHandler(
    async (req, res) => {
      const records =
        await BorrowRecord.find()
          .populate(
            "user",
            "name email"
          )
          .populate(
            "book",
            "title author"
          )
          .sort({
            createdAt: -1,
          });

      res.json({
        success: true,
        data: records,
      });
    }
  );


module.exports = {
  borrow,
  returnBorrowedBook,
  getMyBorrowHistory,
  getAllBorrowRecords,
};