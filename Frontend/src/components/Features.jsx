function Features() {
  return (
    <section
      id="features"
      className="py-20 px-10"
    >
      <h2 className="text-4xl font-bold text-center mb-12">
        Features
      </h2>

      <div className="grid md:grid-cols-4 gap-8">

        <div className="shadow p-6 rounded-xl">
          <h3 className="text-xl font-bold">
            Create Groups
          </h3>

          <p className="mt-3">
            Create groups for trips,
            roommates and hostel life.
          </p>
        </div>

        <div className="shadow p-6 rounded-xl">
          <h3 className="text-xl font-bold">
            Track Expenses
          </h3>

          <p className="mt-3">
            Record every payment with ease.
          </p>
        </div>

        <div className="shadow p-6 rounded-xl">
          <h3 className="text-xl font-bold">
            Automatic Balance
          </h3>

          <p className="mt-3">
            Know exactly who owes whom.
          </p>
        </div>

        <div className="shadow p-6 rounded-xl">
          <h3 className="text-xl font-bold">
            UPI Ready
          </h3>

          <p className="mt-3">
            Store UPI IDs for quick settlements.
          </p>
        </div>

      </div>
    </section>
  );
}

export default Features;