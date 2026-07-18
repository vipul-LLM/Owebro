function GroupCard() {
  return (
    <div className="shadow-md rounded-xl p-6">

      <h2 className="text-xl font-bold">
        Goa Trip
      </h2>

      <p className="text-red-500 mt-3">
        You owe ₹450
      </p>

      <p className="text-gray-500 mt-2">
        4 Members
      </p>

      <button
        className="mt-5 bg-green-600 text-white px-5 py-2 rounded-lg"
      >
        View Group
      </button>

    </div>
  );
}

export default GroupCard;