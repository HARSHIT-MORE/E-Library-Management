const mongoose = require("mongoose");

const borrowRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true
    },

    borrowedAt: {
      type: Date,
      default: Date.now
    },

    dueDate: {
      type: Date,
      required: true
    },

    returnedAt: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["BORROWED", "RETURNED", "OVERDUE"],
      default: "BORROWED"
    }
  },
  {
    timestamps: true
  }
);

borrowRecordSchema.index({
  user: 1,
  book: 1,
  status: 1
});

module.exports = mongoose.model(
  "BorrowRecord",
  borrowRecordSchema
);