import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="w-full flex justify-between items-center px-10 py-5 shadow-sm">

      <h1 className="text-3xl font-bold text-green-600">
        OweBro
      </h1>

      <div className="flex gap-6 items-center">

        <a href="#features">Features</a>

        <a href="#how">How it Works</a>

        <Link
          to="/login"
          className="px-5 py-2 border rounded-lg"
        >
          Login
        </Link>

        <Link
          to="/register"
          className="bg-green-600 text-white px-5 py-2 rounded-lg"
        >
          Get Started
        </Link>

      </div>
    </nav>
  );
}

export default Navbar;