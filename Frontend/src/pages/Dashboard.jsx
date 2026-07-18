
import SearchBar from "../components/SearchBar";
import GroupCard from "../components/GroupCard";
import DashboardNavbar from "../components/DashboardNavbar";

function Dashboard() {
  return (
    <>
    <DashboardNavbar/>

      <div className="max-w-6xl mx-auto px-8 py-10">

        <h1 className="text-4xl font-bold">
          Good Evening 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Manage your groups and expenses.
        </p>

        <div className="mt-8">
          <SearchBar />
        </div>

        <h2 className="text-2xl font-semibold mt-10 mb-6">
          Your Groups
        </h2>

        <div className="grid md:grid-cols-2 gap-6">

          <GroupCard />

          <GroupCard />

          <GroupCard />

        </div>

      </div>
    </>
  );
}

export default Dashboard;