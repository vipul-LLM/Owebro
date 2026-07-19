import mongoose, { Schema } from "mongoose";

const expenseSchema = new Schema(
  {
    group: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    participants: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },

        share: {
          type: Number,
        },
      },
    ],
  },
  { timestamps: true }
);

export const Expense = mongoose.model("Expense", expenseSchema);