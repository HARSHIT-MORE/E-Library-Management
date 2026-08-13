const Book = require("../models/Book");
const asyncHandler =
  require("../utils/asyncHandler");
const ApiError =
  require("../utils/ApiError");


/*
CREATE BOOK
ADMIN ONLY
*/
const createBook = asyncHandler(
  async (req, res) => {
    const {
      title,
      author,
      isbn,
      description,
      content,
      category,
      publishedYear,
      totalCopies,
    } = req.body;

    const book = await Book.create({
      title,
      author,
      isbn,
      description,
      content,
      category,
      publishedYear,
      totalCopies,
      availableCopies: totalCopies,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: book,
    });
  }
);


/*
GET ALL BOOKS

Features:
- Search
- Category filter
- Author filter
- Pagination
- Sorting
*/
const getBooks = asyncHandler(
  async (req, res) => {
    const {
      search,
      category,
      author,
      page = 1,
      limit = 10,
      sort = "-createdAt",
    } = req.query;

    const query = {};

    if (search) {
      query.$text = {
        $search: search,
      };
    }

    if (category) {
      query.category = {
        $regex: category,
        $options: "i",
      };
    }

    if (author) {
      query.author = {
        $regex: author,
        $options: "i",
      };
    }

    const pageNumber = Math.max(
      Number(page),
      1
    );

    const pageSize = Math.min(
      Math.max(Number(limit), 1),
      100
    );

    const skip =
      (pageNumber - 1) * pageSize;

    const [books, total] =
      await Promise.all([
        Book.find(query)
          .sort(sort)
          .skip(skip)
          .limit(pageSize)
          .select("-content"),

        Book.countDocuments(query),
      ]);

    res.json({
      success: true,
      data: books,

      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        totalPages: Math.ceil(
          total / pageSize
        ),
      },
    });
  }
);


/*
GET SINGLE BOOK
*/
const getBookById = asyncHandler(
  async (req, res) => {
    const book =
      await Book.findById(
        req.params.id
      ).populate(
        "createdBy",
        "name email"
      );

    if (!book) {
      throw new ApiError(
        404,
        "Book not found"
      );
    }

    res.json({
      success: true,
      data: book,
    });
  }
);


/*
UPDATE BOOK
ADMIN ONLY

Important:
availableCopies cannot become greater
than totalCopies.
*/
const updateBook = asyncHandler(
  async (req, res) => {
    const book =
      await Book.findById(
        req.params.id
      );

    if (!book) {
      throw new ApiError(
        404,
        "Book not found"
      );
    }

    const allowedFields = [
      "title",
      "author",
      "isbn",
      "description",
      "content",
      "category",
      "publishedYear",
      "totalCopies",
    ];

    allowedFields.forEach((field) => {
      if (
        req.body[field] !== undefined
      ) {
        book[field] =
          req.body[field];
      }
    });

   const borrowedCopies =
  book.totalCopies -
  book.availableCopies;

if (book.totalCopies < borrowedCopies) {
  throw new ApiError(
    400,
    `totalCopies cannot be less than currently borrowed copies (${borrowedCopies})`
  );
}

book.availableCopies =
  book.totalCopies - borrowedCopies;


/*
INVALIDATE AI CACHE IF BOOK CONTENT
HAS CHANGED
*/
const aiRelevantFields = [
  "title",
  "author",
  "description",
  "content",
  "category",
];

const shouldInvalidateAI =
  aiRelevantFields.some(
    (field) =>
      req.body[field] !== undefined
  );

if (shouldInvalidateAI) {
  book.aiSummary = null;
  book.aiSummaryGeneratedAt = null;
}


await book.save();

    res.json({
      success: true,
      message:
        "Book updated successfully",
      data: book,
    });
  }
);


/*
DELETE BOOK

Cannot delete if copies are currently borrowed.
*/
const deleteBook = asyncHandler(
  async (req, res) => {
    const book =
      await Book.findById(
        req.params.id
      );

    if (!book) {
      throw new ApiError(
        404,
        "Book not found"
      );
    }

    const borrowedCopies =
      book.totalCopies -
      book.availableCopies;

    if (borrowedCopies > 0) {
      throw new ApiError(
        400,
        "Cannot delete a book with active borrow records"
      );
    }

    await book.deleteOne();

    res.json({
      success: true,
      message:
        "Book deleted successfully",
    });
  }
);


module.exports = {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
};