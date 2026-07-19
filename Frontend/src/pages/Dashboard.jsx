import { useState, useEffect } from "react";
import SearchBar from "../components/SearchBar";
import GroupCard from "../components/GroupCard";
import DashboardNavbar from "../components/DashboardNavbar";
import CreateGroupModal from "../components/CreateGroupModal";
import { getUserGroups } from "../api/groupService";

function Dashboard() {
  
  const [groups, setGroups] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
 const fetchGroups = async () => {
  try {
    const res = await getUserGroups();
    console.log("FULL GROUPS DATA:", JSON.stringify(res.data.data, null, 2));
    setGroups(Array.isArray(res.data.data) ? res.data.data : []);
  } catch (err) {
    console.error("Failed to fetch groups:", err);
    setGroups([]);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchGroups();
}, []);

  const handleGroupCreated = (newGroup) => {
    setGroups((prev) => [newGroup, ...prev]);
  };

  return (
    <>
      <DashboardNavbar onCreateGroupClick={() => setIsModalOpen(true)} />

      <div className="max-w-6xl mx-auto px-8 py-10">
        <h1 className="text-4xl font-bold">Good Evening 👋</h1>
        <p className="text-gray-500 mt-2">Manage your groups and expenses.</p>

        <div className="mt-8">
          <SearchBar />
        </div>

        <h2 className="text-2xl font-semibold mt-10 mb-6">Your Groups</h2>

        {loading ? (
          <p className="text-gray-500">Loading groups...</p>
        ) : groups.length === 0 ? (
          <p className="text-gray-500">No groups yet. Create one to get started.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <GroupCard key={group._id} group={group} />
            ))}
          </div>
        )}
      </div>

      <CreateGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGroupCreated={handleGroupCreated}
      />
    </>
  );
}

export default Dashboard;