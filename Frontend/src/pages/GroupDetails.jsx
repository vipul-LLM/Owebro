import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardNavbar from "../components/DashboardNavbar";
import AddExpenseModal from "../components/AddExpenseModal";
import { findUserByEmail, getCurrentUser } from "../api/userService";
import {
  getGroupById,
  addMember,
  removeMember,
  deleteGroup,
} from "../api/groupService";
import { getGroupExpenses, getGroupBalances, deleteExpense } from "../api/expenseService";
import SettleUpModal from "../components/SettleUpModal";
import { getGroupSettlements, deleteSettlement } from "../api/settlementService";

function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [memberIdInput, setMemberIdInput] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [currentUserId, setCurrentUserId] = useState(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenses, setExpenses] = useState([]);
const [balances, setBalances] = useState([]);

const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
const [settlements, setSettlements] = useState([]);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await getCurrentUser();
        setCurrentUserId(res.data.data._id);
      } catch (err) {
        console.error("Failed to fetch current user", err);
      }
    };
    fetchCurrentUser();
  }, []);

  const fetchGroup = async () => {
    try {
      const res = await getGroupById(groupId);
      setGroup(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load group");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, [groupId]);
 const fetchExpenseData = async () => {
  try {
    const [expensesRes, balancesRes, settlementsRes] = await Promise.all([
      getGroupExpenses(groupId),
      getGroupBalances(groupId),
      getGroupSettlements(groupId),
    ]);
    setExpenses(expensesRes.data.data);
    setBalances(balancesRes.data.data);
    setSettlements(settlementsRes.data.data);
  } catch (err) {
    console.error("Failed to fetch expense data", err);
  }
};

const handleDeleteExpense = async (expenseId) => {
  const confirmed = window.confirm("Delete this expense?");
  if (!confirmed) return;

  try {
    await deleteExpense(expenseId);
    fetchExpenseData(); // refresh both expenses and balances
  } catch (err) {
    setError(err.response?.data?.message || "Failed to delete expense");
  }
};
const handleDeleteSettlement = async (settlementId) => {
  const confirmed = window.confirm("Delete this settlement record?");
  if (!confirmed) return;

  try {
    await deleteSettlement(settlementId);
    fetchExpenseData();
  } catch (err) {
    setError(err.response?.data?.message || "Failed to delete settlement");
  }
};
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberIdInput.trim()) return;

    setActionLoading(true);
    setError(null);
    try {
      const userRes = await findUserByEmail(memberIdInput.trim());
      const foundUser = userRes.data.data;

      const res = await addMember(groupId, foundUser._id);
      setGroup(res.data.data);
      setMemberIdInput("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await removeMember(groupId, memberId);
      setGroup(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteGroup = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this group? This cannot be undone."
    );
    if (!confirmed) return;

    setActionLoading(true);
    try {
      await deleteGroup(groupId);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete group");
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <DashboardNavbar />
        <div className="max-w-4xl mx-auto px-8 py-10">
          <p className="text-gray-500">Loading group...</p>
        </div>
      </>
    );
  }

  if (error && !group) {
    return (
      <>
        <DashboardNavbar />
        <div className="max-w-4xl mx-auto px-8 py-10">
          <p className="text-red-600">{error}</p>
        </div>
      </>
    );
  }

  const isCreator = group?.createdBy?._id === currentUserId;

  return (
    <>
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{group.name}</h1>
            {group.description && (
              <p className="text-gray-500 mt-2">{group.description}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition"
              onClick={() => setIsExpenseModalOpen(true)}
            >
              + Add Expense
            </button>

          <button
  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg transition"
  onClick={() => setIsSettleModalOpen(true)}
>
  Settle Up
</button>
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-sm mt-4">{error}</p>
        )}

        {/* Members list */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">
            Members ({group.members.length})
          </h2>

          <div className="space-y-3">
            {group.members.map((member) => (
              <div
                key={member._id}
                className="flex justify-between items-center bg-white border rounded-lg p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-600 text-white flex justify-center items-center font-semibold">
                    {member.fullname?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-medium">{member.fullname}</p>
                    <p className="text-gray-500 text-sm">{member.email}</p>
                  </div>
                  {member._id === group.createdBy._id && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      Creator
                    </span>
                  )}
                </div>

                {isCreator && member._id !== group.createdBy._id && (
                  <button
                    onClick={() => handleRemoveMember(member._id)}
                    disabled={actionLoading}
                    className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        {/* Balances */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Balances</h2>
          {balances.length === 0 ? (
            <p className="text-gray-500">No balances yet.</p>
          ) : (
            <div className="space-y-2">
              {balances.map((b) => (
                <div
                  key={b.user._id}
                  className="flex justify-between items-center bg-white border rounded-lg p-4"
                >
                  <span className="font-medium">{b.user.fullname}</span>
                  <span
                    className={
                      b.balance > 0
                        ? "text-green-600 font-semibold"
                        : b.balance < 0
                        ? "text-red-600 font-semibold"
                        : "text-gray-500"
                    }
                  >
                    {b.balance > 0
                      ? `is owed ₹${b.balance}`
                      : b.balance < 0
                      ? `owes ₹${Math.abs(b.balance)}`
                      : "settled up"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expenses */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Expenses</h2>
          {expenses.length === 0 ? (
            <p className="text-gray-500">No expenses yet.</p>
          ) : (
            <div className="space-y-3">
              {expenses.map((exp) => (
                <div
                  key={exp._id}
                  className="flex justify-between items-center bg-white border rounded-lg p-4"
                >
                  <div>
                    <p className="font-medium">{exp.description}</p>
                    <p className="text-gray-500 text-sm">
                      Paid by {exp.paidBy.fullname} · ₹{exp.amount}
                    </p>
                  </div>
                  {exp.paidBy._id === currentUserId && (
                    <button
                      onClick={() => handleDeleteExpense(exp._id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Settlements */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Settlements</h2>
          {settlements.length === 0 ? (
            <p className="text-gray-500">No settlements recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {settlements.map((s) => (
                <div
                  key={s._id}
                  className="flex justify-between items-center bg-white border rounded-lg p-4"
                >
                  <div>
                    <p className="font-medium">
                      {s.from.fullname} paid {s.to.fullname} ₹{s.amount}
                    </p>
                    {s.note && (
                      <p className="text-gray-500 text-sm">{s.note}</p>
                    )}
                  </div>
                  {s.from._id === currentUserId && (
                    <button
                      onClick={() => handleDeleteSettlement(s._id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add member — creator only */}
        {isCreator && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-3">Add Member</h3>
            <form onSubmit={handleAddMember} className="flex gap-3">
              <input
                type="email"
                placeholder="Enter member's email"
                value={memberIdInput}
                onChange={(e) => setMemberIdInput(e.target.value)}
                className="flex-1 border p-3 rounded-lg"
              />
              <button
                type="submit"
                disabled={actionLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg transition disabled:opacity-50"
              >
                Add
              </button>
            </form>
            <p className="text-gray-400 text-xs mt-2">
              Ask your friend for their email id.
            </p>
          </div>
        )}

        {/* Delete group — creator only */}
        {isCreator && (
          <div className="mt-12 pt-6 border-t">
            <button
              onClick={handleDeleteGroup}
              disabled={actionLoading}
              className="text-red-600 border border-red-600 px-5 py-2 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
            >
              Delete Group
            </button>
          </div>
        )}
      </div>

    <AddExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        groupId={groupId}
        groupMembers={group.members}
        currentUserId={currentUserId}
        onExpenseAdded={() => fetchExpenseData()}
      />

      <SettleUpModal
        isOpen={isSettleModalOpen}
        onClose={() => setIsSettleModalOpen(false)}
        groupId={groupId}
        groupMembers={group.members}
        currentUserId={currentUserId}
        onSettled={() => fetchExpenseData()}
      />
    </>
  );
}

export default GroupDetails;