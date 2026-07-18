import { useState } from "react";;
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/userService";

function Register() {
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(null);

  const navigate = useNavigate();

 const handleSubmit = async (e) => {
    e.preventDefault();

    try {

        const formData = new FormData();

        formData.append("fullname", fullname);
        formData.append("username", username);
        formData.append("email", email);
        formData.append("password", password);

        if (avatar) {
            formData.append("avatar", avatar);
        }

        const response = await registerUser(formData);

        console.log(response);

        alert("Registration Successful");

        navigate("/login");

    } catch (error) {

        console.log(error);

        alert(error.response?.data?.message || "Registration Failed");

    }
};

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-8 w-[420px]"
      >

        <h1 className="text-3xl font-bold text-center mb-8">
          Create Account
        </h1>

        <input
          type="text"
          placeholder="Full Name"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-3 rounded-lg mb-4"
        />

        <label className="block mb-2 font-medium">
          Avatar (Optional)
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setAvatar(e.target.files[0])}
          className="mb-6"
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
        >
          Register
        </button>

      </form>

    </div>
  );
}

export default Register;