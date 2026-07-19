import { Link } from "react-router-dom";

function DashboardNavbar({ onCreateGroupClick }) {
  return (
    <nav className="w-full h-20 border-b bg-white shadow-sm">
      <div className="max-w-7xl mx-auto h-full flex justify-between items-center px-8">

        {/* Logo */}
        <Link to="/dashboard">
          <h1 className="text-3xl font-bold text-green-600">
            OweBro
          </h1>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-8">

          <Link
            to="/dashboard"
            className="font-medium hover:text-green-600 transition"
          >
            Dashboard
          </Link>

          <button
            onClick={onCreateGroupClick}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg transition"
          >
            + Create Group
          </button>

          {/* Avatar */}
          <Link to="/profile">
            <div className="w-11 h-11 rounded-full bg-green-600 text-white flex justify-center items-center text-lg font-semibold cursor-pointer">
              V
            </div>
          </Link>

        </div>

      </div>
    </nav>
  );
}

export default DashboardNavbar;