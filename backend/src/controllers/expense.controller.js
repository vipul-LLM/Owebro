import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { Expense } from "../models/expense.model.js";
import { Group } from "../models/group.model.js";
import { Settlement } from "../models/settlement.model.js";

// Create a new expense in a group
const createExpense = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { description, amount, paidBy, participants } = req.body;

  if (!description || !amount) {
    throw new apiError(400, "Description and amount are required");
  }

  if (amount <= 0) {
    throw new apiError(400, "Amount must be greater than 0");
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new apiError(404, "Group not found");
  }

  // Only members of the group can add expenses
  const isMember = group.members.some(
    (memberId) => memberId.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new apiError(403, "You are not a member of this group");
  }

  // Default paidBy to the logged-in user if not specified
  const payerId = paidBy || req.user._id;

  // Validate payer is a group member
  const payerIsMember = group.members.some(
    (memberId) => memberId.toString() === payerId.toString()
  );
  if (!payerIsMember) {
    throw new apiError(400, "Payer must be a member of this group");
  }

  let finalParticipants = [];

  if (participants && participants.length > 0) {
    // Custom split provided by the client
    const totalShare = participants.reduce((sum, p) => sum + p.share, 0);

    if (Math.abs(totalShare - amount) > 0.01) {
      throw new apiError(
        400,
        `Participant shares (${totalShare}) must add up to the total amount (${amount})`
      );
    }

    // Validate every participant is a group member
    for (const p of participants) {
      const valid = group.members.some(
        (memberId) => memberId.toString() === p.user.toString()
      );
      if (!valid) {
        throw new apiError(400, "All participants must be group members");
      }
    }

    finalParticipants = participants;
  } else {
    // No participants provided -> split equally among all group members
    const splitAmount = Number((amount / group.members.length).toFixed(2));

    finalParticipants = group.members.map((memberId) => ({
      user: memberId,
      share: splitAmount,
    }));
  }

  const expense = await Expense.create({
    group: groupId,
    paidBy: payerId,
    description,
    amount,
    participants: finalParticipants,
  });

  const populatedExpense = await Expense.findById(expense._id)
    .populate("paidBy", "fullname email avatar")
    .populate("participants.user", "fullname email avatar");

  return res
    .status(201)
    .json(new apiResponse(201, populatedExpense, "Expense added successfully"));
});

// Get all expenses for a group
const getGroupExpenses = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId);
  if (!group) {
    throw new apiError(404, "Group not found");
  }

  const isMember = group.members.some(
    (memberId) => memberId.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new apiError(403, "You are not a member of this group");
  }

  const expenses = await Expense.find({ group: groupId })
    .populate("paidBy", "fullname email avatar")
    .populate("participants.user", "fullname email avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, expenses, "Expenses fetched successfully"));
});

// Get a single expense by ID
const getExpenseById = asyncHandler(async (req, res) => {
  const { expenseId } = req.params;

  const expense = await Expense.findById(expenseId)
    .populate("paidBy", "fullname email avatar")
    .populate("participants.user", "fullname email avatar");

  if (!expense) {
    throw new apiError(404, "Expense not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, expense, "Expense fetched successfully"));
});

// Delete an expense
const deleteExpense = asyncHandler(async (req, res) => {
  const { expenseId } = req.params;

  const expense = await Expense.findById(expenseId);
  if (!expense) {
    throw new apiError(404, "Expense not found");
  }

  // Only the person who paid (or added) the expense can delete it
  if (expense.paidBy.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Only the person who paid can delete this expense");
  }

  await Expense.findByIdAndDelete(expenseId);

  return res
    .status(200)
    .json(new apiResponse(200, {}, "Expense deleted successfully"));
});

// Get balance summary for a group (who owes whom)
const getGroupBalances = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId).populate("members", "fullname email avatar");
  if (!group) {
    throw new apiError(404, "Group not found");
  }

  const isMember = group.members.some(
    (member) => member._id.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new apiError(403, "You are not a member of this group");
  }

  const expenses = await Expense.find({ group: groupId });
  const settlements = await Settlement.find({ group: groupId, status: "completed" });

  const netBalance = {};
  group.members.forEach((member) => {
    netBalance[member._id.toString()] = 0;
  });

  expenses.forEach((expense) => {
    const payerId = expense.paidBy.toString();
    netBalance[payerId] = (netBalance[payerId] || 0) + expense.amount;

    expense.participants.forEach((p) => {
      const userId = p.user.toString();
      netBalance[userId] = (netBalance[userId] || 0) - p.share;
    });
  });

  // Settlements: "from" paid "to", so from's debt decreases, to's credit decreases
  settlements.forEach((s) => {
    const fromId = s.from.toString();
    const toId = s.to.toString();
    netBalance[fromId] = (netBalance[fromId] || 0) + s.amount;
    netBalance[toId] = (netBalance[toId] || 0) - s.amount;
  });

  const balances = group.members.map((member) => ({
    user: member,
    balance: Number((netBalance[member._id.toString()] || 0).toFixed(2)),
  }));

  return res
    .status(200)
    .json(new apiResponse(200, balances, "Balances calculated successfully"));
});

export {
  createExpense,
  getGroupExpenses,
  getExpenseById,
  deleteExpense,
  getGroupBalances,
};