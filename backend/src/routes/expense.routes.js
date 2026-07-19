import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  createExpense,
  getGroupExpenses,
  getExpenseById,
  deleteExpense,
  getGroupBalances,
} from "../controllers/expense.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/group/:groupId").post(createExpense).get(getGroupExpenses);
router.route("/group/:groupId/balances").get(getGroupBalances);
router.route("/:expenseId").get(getExpenseById).delete(deleteExpense);

export default router;