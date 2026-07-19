import { Link } from "react-router-dom";

function GroupCard({ group }) {
  return (
    
    <div className="bg-white rounded-xl shadow-sm p-6 border">
      <h3 className="text-xl font-bold">{group.name}</h3>

      {group.description && (
        <p className="text-gray-500 mt-1 text-sm">{group.description}</p>
      )}

      <p className="text-gray-500 mt-3">
        {group.members?.length || 0} Members
      </p>

      <Link to={`/groups/${group._id}`}>
        <button className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg w-full hover:bg-green-700 transition">
          View Group
        </button>
      </Link>
    </div>
  );
}

export default GroupCard;