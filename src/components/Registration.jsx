
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

// style
import "../assets/css/auth.css";

const Registration = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const createUser = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setMessage("All fields are required");
      return;
    }

    setLoading(true);
    setMessage("");

    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password
    };

    try {
      // Check existing registered users
      const checkResponse = await axios.get(
        "http://localhost:3000/members"
      );

      const users = checkResponse.data;

      const existingUser = users.find(
        (user) =>
          user.email?.toLowerCase() === userData.email
      );

      if (existingUser) {
        setMessage("Email already registered");
        return;
      }

      // Register new user
      const response = await axios.post(
        "http://localhost:3000/members",
        userData,
        {
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(userData)
        }
      );

      console.log("User Created:", response.data);

      setName("");
      setEmail("");
      setPassword("");

      alert("Registration Successful");

      navigate("/login");

    } catch (error) {
      console.error("Registration Error:", error);
      setMessage(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="registration auth-pages">
      <div className="container">
        <div className="reg-wrapper">
          <h1>Register Here</h1>

          <form onSubmit={createUser}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="User Name"
              required
            />
            <br />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email"
              required
            />
            <br />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              minLength={6}
              required
            />
            <br />

            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Sign Up"}
            </button>
          </form>

          <p>{message}</p>

          <p>
            Already have an account?{" "}
            <Link to="/login">Login Here</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Registration;
