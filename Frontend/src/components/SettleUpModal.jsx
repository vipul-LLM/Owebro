import { useState, useEffect } from "react";
import { createSettlement } from "../api/settlementService";

function SettleUpModal({ isOpen, onClose, groupId, groupMembers, currentUserId, onSettled }) {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const otherMembers = groupMembers.filter((m) => m._id !== currentUserId);

  useEffect(() => {
    if (isOpen) {
      setTo(otherMembers[0]?._id || "");
      setAmount("");
      setNote("");
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const numAmount = parseFloat(amount);
    if (!to) {
      setError("Select who you paid");
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setError("Enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      const res = await createSettlement(groupId, {
        to,
        amount: numAmount,
        note,
      });
      onSettled(res.data.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record settlement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 w-[420px] shadow-lg">
        <h2 className="text-2xl font-bold mb-6">Settle Up</h2>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label className="block text-sm font-medium mb-1">You paid</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full border p-3 rounded-lg mb-4"
          >
            {otherMembers.map((member) => (
              <option key={member._id} value={member._id}>
                {member.fullname}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border p-3 rounded-lg mb-4"
          />

          <input
            type="text"
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full border p-3 rounded-lg mb-6"
          />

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
              className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-60"
            >
              {loading ? "Recording..." : "Settle Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SettleUpModal;