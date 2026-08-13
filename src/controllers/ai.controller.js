const Book = require("../models/Book");

const asyncHandler =
  require("../utils/asyncHandler");

const ApiError =
  require("../utils/ApiError");

const {
  generateBookSummary,
  getAIUsage,
} = require("../services/ai.service");


const summarizeBook = asyncHandler(
  async (req, res) => {
    const book =
      await Book.findById(
        req.params.bookId
      );

    if (!book) {
      throw new ApiError(
        404,
        "Book not found"
      );
    }

    /*
    RETURN CACHED SUMMARY
    */
    if (book.aiSummary) {
      return res.json({
        success: true,
        cached: true,
        data: {
          bookId: book._id,
          title: book.title,
          summary: book.aiSummary,
          generatedAt:
            book.aiSummaryGeneratedAt,
        },
      });
    }

    /*
    VALIDATE BOOK DATA
    */
    if (
      !book.description &&
      !book.content
    ) {
      throw new ApiError(
        400,
        "Book requires a description or content before it can be summarized"
      );
    }

    /*
    CALL AI SERVICE
    */
    const aiResponse =
      await generateBookSummary(book);

    const summary =
      aiResponse?.choices?.[0]
        ?.message?.content;

    if (!summary) {
      throw new ApiError(
        502,
        "AI service returned an invalid response"
      );
    }

    /*
    SAVE SUMMARY IN CACHE
    */
    book.aiSummary = summary;

    book.aiSummaryGeneratedAt =
      new Date();

    await book.save();

    res.json({
      success: true,
      cached: false,
      data: {
        bookId: book._id,
        title: book.title,
        summary,
        generatedAt:
          book.aiSummaryGeneratedAt,
      },
    });
  }
);


const usage = asyncHandler(
  async (req, res) => {
    const usageData =
      await getAIUsage();

    res.json({
      success: true,
      data: usageData,
    });
  }
);


module.exports = {
  summarizeBook,
  usage,
};