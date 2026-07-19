import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardNavbar from "../components/DashboardNavbar";
import {
  getCurrentUser,
  logoutUser,
  changePassword,
  updateAccountDetails,
  updateAvatar,
} from "../api/userService";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // account details form
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountMessage, setAccountMessage] = useState(null);
  const [accountError, setAccountError] = useState(null);

  // password form
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  // avatar form
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState(null);

  const fetchUser = async () => {
    try {
      const res = await getCurrentUser();
      setUser(res.data.data);
      setFullname(res.data.data.fullname);
      setEmail(res.data.data.email);
    } catch (err) {
      console.error("Failed to fetch user", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setAccountMessage(null);
    setAccountError(null);
    setAccountLoading(true);
    try {
      const res = await updateAccountDetails({ fullname, email });
      setUser(res.data.data);
      setAccountMessage("Account details updated successfully");
    } catch (err) {
      setAccountError(err.response?.data?.message || "Failed to update account");
    } finally {
      setAccountLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);
    setPasswordLoading(true);
    try {
      await changePassword({ oldPassword, newPassword });
      setPasswordMessage("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Failed to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    e.preventDefault();
    setAvatarError(null);
    if (!avatarFile) {
      setAvatarError("Please select an image first");
      return;
    }

    setAvatarLoading(true);
    try {
      const formData = new FormData();
      formData.append("avatar", avatarFile);
      const res = await updateAvatar(formData);
      setUser(res.data.data);
      setAvatarFile(null);
    } catch (err) {
      setAvatarError(err.response?.data?.message || "Failed to update avatar");
    } finally {
      setAvatarLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <DashboardNavbar />
        <div className="max-w-2xl mx-auto px-8 py-10">
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardNavbar />

      <div className="max-w-2xl mx-auto px-8 py-10">
        <h1 className="text-3xl font-bold mb-8">Profile Settings</h1>

        {/* Avatar */}
        <div className="bg-white border rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Profile Picture</h2>

          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-green-600 text-white flex justify-center items-center text-2xl font-semibold overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                user.fullname?.[0]?.toUpperCase() || "U"
              )}
            </div>

            <form onSubmit={handleAvatarUpload} className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files[0])}
                className="text-sm"
              />
              <button
                type="submit"
                disabled={avatarLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
              >
                {avatarLoading ? "Uploading..." : "Upload"}
              </button>
            </form>
          </div>
          {avatarError && <p className="text-red-600 text-sm mt-3">{avatarError}</p>}
        </div>

        {/* Account details */}
        <div className="bg-white border rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Account Details</h2>

          {accountMessage && <p className="text-green-600 text-sm mb-3">{accountMessage}</p>}
          {accountError && <p className="text-red-600 text-sm mb-3">{accountError}</p>}

          <form onSubmit={handleUpdateAccount}>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <button
              type="submit"
              disabled={accountLoading}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
            >
              {accountLoading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="bg-white border rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Change Password</h2>

          {passwordMessage && <p className="text-green-600 text-sm mb-3">{passwordMessage}</p>}
          {passwordError && <p className="text-red-600 text-sm mb-3">{passwordError}</p>}

          <form onSubmit={handleChangePassword}>
            <label className="block text-sm font-medium mb-1">Current Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <label className="block text-sm font-medium mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <button
              type="submit"
              disabled={passwordLoading}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
            >
              {passwordLoading ? "Updating..." : "Change Password"}
            </button>
          </form>
        </div>

        {/* Logout */}
        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Logout</h2>
          <button
            onClick={handleLogout}
            className="text-red-600 border border-red-600 px-5 py-2 rounded-lg hover:bg-red-50 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </>
  );
}

export default Profile;