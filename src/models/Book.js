const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    author: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    isbn: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 10000,
    },

    content: {
      type: String,
      maxlength: 50000,
    },

    category: {
      type: String,
      trim: true,
      index: true,
    },

    publishedYear: {
      type: Number,
      min: 0,
    },

    totalCopies: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    /*
    AI SUMMARY CACHE
    */
    aiSummary: {
      type: String,
      default: null,
    },

    aiSummaryGeneratedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({
  title: "text",
  author: "text",
  description: "text",
});

bookSchema.pre("validate", function () {
  if (
    this.isNew &&
    this.availableCopies === undefined
  ) {
    this.availableCopies = this.totalCopies;
  }
});

module.exports = mongoose.model(
  "Book",
  bookSchema
);