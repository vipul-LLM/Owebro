import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  createGroup,
  getUserGroups,
  getGroupById,
  addMemberToGroup,
  removeMemberFromGroup,
  deleteGroup,
} from "../controllers/group.controller.js";

const router = Router();

// All group routes require authentication
router.use(verifyJWT);

router.route("/").post(createGroup).get(getUserGroups);
router.route("/:groupId").get(getGroupById).delete(deleteGroup);
router.route("/:groupId/add-member").post(addMemberToGroup);
router.route("/:groupId/remove-member").post(removeMemberFromGroup);

export default router;