import { useState, useEffect } from "react";
import { createExpense } from "../api/expenseService";

function AddExpenseModal({ isOpen, onClose, groupId, groupMembers, currentUserId, onExpenseAdded }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(currentUserId || "");
  const [splitType, setSplitType] = useState("equal"); // "equal" or "custom"
  const [customShares, setCustomShares] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setDescription("");
      setAmount("");
      setPaidBy(currentUserId || "");
      setSplitType("equal");
      setCustomShares({});
      setError(null);
    }
  }, [isOpen, currentUserId]);

  if (!isOpen) return null;

  const handleCustomShareChange = (memberId, value) => {
    setCustomShares((prev) => ({ ...prev, [memberId]: value }));
  };

  const customTotal = Object.values(customShares).reduce(
    (sum, val) => sum + (parseFloat(val) || 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!description.trim()) {
      setError("Description is required");
      return;
    }
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setError("Enter a valid amount");
      return;
    }
    if (!paidBy) {
      setError("Select who paid");
      return;
    }

    let payload = {
      description,
      amount: numAmount,
      paidBy,
    };

    if (splitType === "custom") {
      if (Math.abs(customTotal - numAmount) > 0.01) {
        setError(
          `Custom shares (₹${customTotal}) must add up to the total amount (₹${numAmount})`
        );
        return;
      }
      payload.participants = groupMembers.map((member) => ({
        user: member._id,
        share: parseFloat(customShares[member._id]) || 0,
      }));
    }
    // if "equal", we don't send participants — backend auto-splits equally

    setLoading(true);
    try {
      const res = await createExpense(groupId, payload);
      onExpenseAdded(res.data.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 w-[460px] shadow-lg max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6">Add Expense</h2>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="What was this expense for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-3 rounded-lg mb-4"
          />

          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border p-3 rounded-lg mb-4"
          />

          <label className="block text-sm font-medium mb-1">Paid by</label>
          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="w-full border p-3 rounded-lg mb-4"
          >
            {groupMembers.map((member) => (
              <option key={member._id} value={member._id}>
                {member.fullname} {member._id === currentUserId ? "(You)" : ""}
              </option>
            ))}
          </select>

          <label className="block text-sm font-medium mb-2">Split</label>
          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={splitType === "equal"}
                onChange={() => setSplitType("equal")}
              />
              Equally
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={splitType === "custom"}
                onChange={() => setSplitType("custom")}
              />
              Custom amounts
            </label>
          </div>

          {splitType === "custom" && (
            <div className="mb-6 space-y-2">
              {groupMembers.map((member) => (
                <div key={member._id} className="flex items-center gap-3">
                  <span className="flex-1 text-sm">{member.fullname}</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={customShares[member._id] || ""}
                    onChange={(e) =>
                      handleCustomShareChange(member._id, e.target.value)
                    }
                    className="w-24 border p-2 rounded-lg text-sm"
                  />
                </div>
              ))}
              <p className="text-xs text-gray-500">
                Total: ₹{customTotal.toFixed(2)} {amount && `/ ₹${amount}`}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border py-3 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Adding..." : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddExpenseModal;