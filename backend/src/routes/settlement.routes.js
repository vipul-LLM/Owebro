import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  createSettlement,
  getGroupSettlements,
  deleteSettlement,
} from "../controllers/settlement.controller.js";

const router = Router();
router.use(verifyJWT);

router.route("/group/:groupId").post(createSettlement).get(getGroupSettlements);
router.route("/:settlementId").delete(deleteSettlement);

export default router;