const Book = require("../models/Book");
const BorrowRecord =
  require("../models/BorrowRecord");

const ApiError =
  require("../utils/ApiError");


const borrowBook = async ({
  userId,
  bookId,
  borrowingDays = 14,
}) => {
  // Check duplicate active borrowing
  const existingBorrow =
    await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: {
        $in: [
          "BORROWED",
          "OVERDUE",
        ],
      },
    });

  if (existingBorrow) {
    throw new ApiError(
      409,
      "You already have an active borrow record for this book"
    );
  }


  /*
  ATOMIC UPDATE

  This prevents availableCopies
  from going below zero.
  */
  const book =
    await Book.findOneAndUpdate(
      {
        _id: bookId,
        availableCopies: {
          $gt: 0,
        },
      },
      {
        $inc: {
          availableCopies: -1,
        },
      },
      {
        new: true,
      }
    );


  if (!book) {
    throw new ApiError(
      409,
      "Book is currently unavailable"
    );
  }


  const dueDate = new Date();

  dueDate.setDate(
    dueDate.getDate() +
      Number(borrowingDays)
  );


  try {
    const borrowRecord =
      await BorrowRecord.create({
        user: userId,
        book: bookId,
        dueDate,
        status: "BORROWED",
      });

    return borrowRecord;

  } catch (error) {
    /*
    COMPENSATING UPDATE

    If borrow record creation fails,
    restore the book copy.
    */
    await Book.findByIdAndUpdate(
      bookId,
      {
        $inc: {
          availableCopies: 1,
        },
      }
    );

    throw error;
  }
};


const returnBook = async ({
  userId,
  borrowId,
}) => {
  const borrowRecord =
    await BorrowRecord.findOne({
      _id: borrowId,
      user: userId,
      status: {
        $in: [
          "BORROWED",
          "OVERDUE",
        ],
      },
    });


  if (!borrowRecord) {
    throw new ApiError(
      404,
      "Active borrow record not found"
    );
  }


  borrowRecord.status =
    "RETURNED";

  borrowRecord.returnedAt =
    new Date();

  await borrowRecord.save();


  await Book.findByIdAndUpdate(
    borrowRecord.book,
    {
      $inc: {
        availableCopies: 1,
      },
    }
  );


  return borrowRecord;
};


module.exports = {
  borrowBook,
  returnBook,
};