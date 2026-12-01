
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";

// Redux cart
import {
  fetchMemberCart,
  resetCart,
} from "../features/cart/cartSlice";

// Style
import "../assets/css/auth.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // =====================================
  // MEMBER LOGIN STATES
  // =====================================

  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberMessage, setMemberMessage] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);

  // =====================================
  // ADMIN LOGIN STATES
  // =====================================

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  // =====================================
  // MEMBER LOGIN FUNCTION
  // =====================================

  const loginMember = async (e) => {
    e.preventDefault();

    setMemberLoading(true);
    setMemberMessage("");

    try {
      const response = await axios.get(
        "http://localhost:3000/members"
      );

      const matchedUser = response.data.find(
        (user) =>
          user.email === memberEmail.trim().toLowerCase() &&
          user.password === memberPassword
      );

      if (!matchedUser) {
        setMemberMessage("Invalid Email or Password");
        return;
      }

      // Clear previous sessions
      sessionStorage.removeItem("loggedInAdmin");
      sessionStorage.removeItem("loggedInUser");

      // Reset previous cart
      dispatch(resetCart());

      // Save member session
      sessionStorage.setItem(
        "loggedInUser",
        JSON.stringify({
          id: matchedUser.id,
          name: matchedUser.name,
          email: matchedUser.email,
        })
      );

      // Fetch member's saved cart
      await dispatch(
        fetchMemberCart(matchedUser.id)
      ).unwrap();

      // Notify Header
      window.dispatchEvent(new Event("memberLogin"));

      // Redirect
      const redirectPath = location.state?.from || "/";

      navigate(redirectPath, { replace: true });

    } catch (error) {
      console.error("Member Login Error:", error);

      setMemberMessage(
        "Unable to load your account or cart. Please try again."
      );
    } finally {
      setMemberLoading(false);
    }
  };

  // =====================================
  // ADMIN LOGIN FUNCTION
  // =====================================

  const loginAdmin = async (e) => {
    e.preventDefault();

    setAdminLoading(true);
    setAdminMessage("");

    try {
      const response = await axios.get(
        "http://localhost:3000/admins"
      );

      const matchedAdmin = response.data.find(
        (admin) =>
          admin.email === adminEmail.trim().toLowerCase() &&
          admin.password === adminPassword
      );

      if (!matchedAdmin) {
        setAdminMessage("Invalid Admin Email or Password");
        return;
      }

      // Clear previous sessions
      sessionStorage.removeItem("loggedInUser");
      sessionStorage.removeItem("loggedInAdmin");

      // Reset member cart
      dispatch(resetCart());

      // Save admin session
      sessionStorage.setItem(
        "loggedInAdmin",
        JSON.stringify({
          id: matchedAdmin.id,
          name: matchedAdmin.name,
          email: matchedAdmin.email,
        })
      );

      // Notify Header
      window.dispatchEvent(new Event("adminLogin"));

      // Redirect to Admin Dashboard
      navigate("/admin-dashboard", { replace: true });

    } catch (error) {
      console.error("Admin Login Error:", error);

      setAdminMessage("Something went wrong. Please try again.");
    } finally {
      setAdminLoading(false);
    }
  };

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="auth-pages login-pages">

      {/* MEMBER LOGIN */}
      <section className="login">
        <div className="container">
          <div className="login-wrapper">

            <h1>Member Login</h1>

            <form onSubmit={loginMember}>
              <input
                type="email"
                placeholder="Enter Member Email"
                value={memberEmail}
                onChange={(e) =>
                  setMemberEmail(e.target.value)
                }
                required
              />

              <input
                type="password"
                placeholder="Enter Member Password"
                value={memberPassword}
                onChange={(e) =>
                  setMemberPassword(e.target.value)
                }
                required
              />

              <button
                type="submit"
                disabled={memberLoading}
              >
                {memberLoading
                  ? "Logging in..."
                  : "Member Login"}
              </button>
            </form>

            {memberMessage && (
              <p className="error-message">
                {memberMessage}
              </p>
            )}

          </div>
        </div>
      </section>

      {/* ADMIN LOGIN */}
      <section className="login admin-login">
        <div className="container">
          <div className="login-wrapper">

            <h1>Admin Login</h1>

            <form onSubmit={loginAdmin}>
              <input
                type="email"
                placeholder="Enter Admin Email"
                value={adminEmail}
                onChange={(e) =>
                  setAdminEmail(e.target.value)
                }
                required
              />

              <input
                type="password"
                placeholder="Enter Admin Password"
                value={adminPassword}
                onChange={(e) =>
                  setAdminPassword(e.target.value)
                }
                required
              />

              <button
                type="submit"
                disabled={adminLoading}
              >
                {adminLoading
                  ? "Logging in..."
                  : "Admin Login"}
              </button>
            </form>

            {adminMessage && (
              <p className="error-message">
                {adminMessage}
              </p>
            )}

          </div>
        </div>
      </section>

    </div>
  );
};

export default Login;
