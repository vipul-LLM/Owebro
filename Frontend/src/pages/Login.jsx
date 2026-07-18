import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/userService";

function Login() {
  const navigate = useNavigate();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");

 const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const loginData = { password };

if (emailOrUsername.includes("@")) {
    loginData.email = emailOrUsername;
} else {
    loginData.username = emailOrUsername;
}

const response = await loginUser(loginData);
        console.log(response);

        alert("Login Successful");

        navigate("/dashboard");

    } catch (error) {

        console.log(error);

        alert(error.response?.data?.message || "Login Failed");

    }
};

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-8 w-[420px]"
      >

        <h1 className="text-3xl font-bold text-center mb-8">
          Welcome Back
        </h1>

        <input
          type="text"
          placeholder="Email or Username"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-3 rounded-lg mb-6"
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
        >
          Login
        </button>

        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{" "}
          <a
            href="/register"
            className="text-green-600 font-semibold"
          >
            Register
          </a>
        </p>

      </form>

    </div>
  );
}

export default Login;