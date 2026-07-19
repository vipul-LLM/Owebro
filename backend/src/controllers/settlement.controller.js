import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { Settlement } from "../models/settlement.model.js";
import { Group } from "../models/group.model.js";

// Record a settlement (someone paid someone else)
const createSettlement = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { to, amount, note } = req.body;

  if (!to || !amount) {
    throw new apiError(400, "Recipient and amount are required");
  }
  if (amount <= 0) {
    throw new apiError(400, "Amount must be greater than 0");
  }
  if (to === req.user._id.toString()) {
    throw new apiError(400, "You cannot settle up with yourself");
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new apiError(404, "Group not found");
  }

  const isFromMember = group.members.some(
    (m) => m.toString() === req.user._id.toString()
  );
  const isToMember = group.members.some((m) => m.toString() === to);

  if (!isFromMember || !isToMember) {
    throw new apiError(400, "Both users must be members of this group");
  }

  const settlement = await Settlement.create({
    group: groupId,
    from: req.user._id,
    to,
    amount,
    note: note || "",
    status: "completed",
  });

  const populatedSettlement = await Settlement.findById(settlement._id)
    .populate("from", "fullname email avatar")
    .populate("to", "fullname email avatar");

  return res
    .status(201)
    .json(new apiResponse(201, populatedSettlement, "Settlement recorded successfully"));
});

// Get all settlements for a group
const getGroupSettlements = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId);
  if (!group) {
    throw new apiError(404, "Group not found");
  }

  const isMember = group.members.some(
    (m) => m.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new apiError(403, "You are not a member of this group");
  }

  const settlements = await Settlement.find({ group: groupId })
    .populate("from", "fullname email avatar")
    .populate("to", "fullname email avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, settlements, "Settlements fetched successfully"));
});

// Delete a settlement (undo — only the person who logged it)
const deleteSettlement = asyncHandler(async (req, res) => {
  const { settlementId } = req.params;

  const settlement = await Settlement.findById(settlementId);
  if (!settlement) {
    throw new apiError(404, "Settlement not found");
  }

  if (settlement.from.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Only the person who recorded this settlement can delete it");
  }

  await Settlement.findByIdAndDelete(settlementId);

  return res
    .status(200)
    .json(new apiResponse(200, {}, "Settlement deleted successfully"));
});

export { createSettlement, getGroupSettlements, deleteSettlement };