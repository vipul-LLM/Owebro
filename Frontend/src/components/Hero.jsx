import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="min-h-[80vh] flex flex-col justify-center items-center text-center px-8">

      <h1 className="text-6xl font-bold">
        Split expenses without
        <span className="text-green-600">
          {" "}awkward conversations.
        </span>
      </h1>

      <p className="text-gray-600 text-xl mt-6 max-w-2xl">
        Manage hostel expenses, trips, rent,
        food bills and everything in between.
      </p>

      <div className="mt-10 flex gap-5">

        <Link
          to="/register"
          className="bg-green-600 text-white px-8 py-4 rounded-lg"
        >
          Get Started
        </Link>

        <Link
          to="/login"
          className="border px-8 py-4 rounded-lg"
        >
          Login
        </Link>

      </div>

    </section>
  );
}

export default Hero;