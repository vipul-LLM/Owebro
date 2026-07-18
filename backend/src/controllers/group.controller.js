import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { Group } from "../models/group.model.js";

// Create a new group
const createGroup = asyncHandler(async (req, res) => {
  const { name, description, members } = req.body;

  if (!name || name.trim() === "") {
    throw new apiError(400, "Group name is required");
  }

  // members should be an array of user IDs from frontend (optional)
  const groupMembers = Array.isArray(members) ? members : [];

  // Always include the creator as a member
  if (!groupMembers.includes(req.user._id.toString())) {
    groupMembers.push(req.user._id);
  }

  const group = await Group.create({
    name,
    description: description || "",
    createdBy: req.user._id,
    members: groupMembers,
  });

  const createdGroup = await Group.findById(group._id)
    .populate("createdBy", "fullname email avatar")
    .populate("members", "fullname email avatar");

  if (!createdGroup) {
    throw new apiError(500, "Something went wrong while creating the group");
  }

  return res
    .status(201)
    .json(new apiResponse(201, createdGroup, "Group created successfully"));
});

// Get all groups the logged-in user belongs to
const getUserGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.user._id })
    .populate("createdBy", "fullname email avatar")
    .populate("members", "fullname email avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, groups, "Groups fetched successfully"));
});

// Get a single group by ID
const getGroupById = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId)
    .populate("createdBy", "fullname email avatar")
    .populate("members", "fullname email avatar");

  if (!group) {
    throw new apiError(404, "Group not found");
  }

  // Optional: make sure the requesting user is a member
  const isMember = group.members.some(
    (member) => member._id.toString() === req.user._id.toString()
  );

  if (!isMember) {
    throw new apiError(403, "You are not a member of this group");
  }

  return res
    .status(200)
    .json(new apiResponse(200, group, "Group fetched successfully"));
});

// Add a member to a group
const addMemberToGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { memberId } = req.body;

  if (!memberId) {
    throw new apiError(400, "Member ID is required");
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new apiError(404, "Group not found");
  }

  // Only the creator can add members (adjust rule as you like)
  if (group.createdBy.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Only the group creator can add members");
  }

  if (group.members.includes(memberId)) {
    throw new apiError(409, "User is already a member of this group");
  }

  group.members.push(memberId);
  await group.save();

  const updatedGroup = await Group.findById(groupId)
    .populate("createdBy", "fullname email avatar")
    .populate("members", "fullname email avatar");

  return res
    .status(200)
    .json(new apiResponse(200, updatedGroup, "Member added successfully"));
});

// Remove a member from a group
const removeMemberFromGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { memberId } = req.body;

  const group = await Group.findById(groupId);

  if (!group) {
    throw new apiError(404, "Group not found");
  }

  if (group.createdBy.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Only the group creator can remove members");
  }

  group.members = group.members.filter(
    (id) => id.toString() !== memberId
  );
  await group.save();

  const updatedGroup = await Group.findById(groupId)
    .populate("createdBy", "fullname email avatar")
    .populate("members", "fullname email avatar");

  return res
    .status(200)
    .json(new apiResponse(200, updatedGroup, "Member removed successfully"));
});

// Delete a group
const deleteGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId);

  if (!group) {
    throw new apiError(404, "Group not found");
  }

  if (group.createdBy.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Only the group creator can delete this group");
  }

  await Group.findByIdAndDelete(groupId);

  return res
    .status(200)
    .json(new apiResponse(200, {}, "Group deleted successfully"));
});

export {
  createGroup,
  getUserGroups,
  getGroupById,
  addMemberToGroup,
  removeMemberFromGroup,
  deleteGroup,
};