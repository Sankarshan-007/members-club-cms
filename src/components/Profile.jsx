import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaCheckCircle, FaCreditCard } from "react-icons/fa";

// Style
import "../assets/css/profile.css";

const Profile = () => {
  const navigate = useNavigate();

  const [ownedCards, setOwnedCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get logged-in user
  let user = null;

  try {
    user = JSON.parse(
      sessionStorage.getItem("loggedInUser") || "null"
    );
  } catch {
    user = null;
  }

  const firstLetter = user?.name?.trim()?.charAt(0).toUpperCase();

  // Fetch purchased cards
  useEffect(() => {
    const fetchOwnedCards = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "http://localhost:3000/orders",
          {
            params: {
              memberId: user.id,
            },
          }
        );

        // Collect purchased items from all member orders
        const cards = response.data.flatMap((order) =>
          (order.items || []).map((item) => ({
            ...item,
            orderId: order.id,
            purchaseDate: order.createdAt,
            orderStatus: order.status,
          }))
        );

        setOwnedCards(cards);
      } catch (error) {
        console.error("Owned Cards Error:", error);
        setError("Unable to load your purchased cards.");
      } finally {
        setLoading(false);
      }
    };

    fetchOwnedCards();
  }, [user?.id]);

  // Logout
  const logout = () => {
    sessionStorage.removeItem("loggedInUser");
    window.dispatchEvent(new Event("memberLogin"));
    navigate("/login");
  };

  // Login check
  if (!user) {
    return (
      <section className="profile-login">
        <div className="profile-login-card">
          <div className="profile-login-icon">!</div>
          <h2>Please Login First</h2>
          <p>You need to log in to access your member profile.</p>

          <button onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="profile-section">
      <div className="profile-container">

        {/* Profile Banner */}
        <div className="profile-banner">
          <div className="profile-banner-content">
            <span className="profile-tag">MEMBER DASHBOARD</span>

            <h1>
              Welcome Back, <span>{user.name}!</span>
            </h1>

            <p>
              Manage your account and enjoy your MemberClub experience.
            </p>
          </div>

          <div className="banner-avatar">
            {firstLetter}
          </div>
        </div>

        <div className="profile-content">

          {/* Personal Information */}
          <div className="profile-card personal-card">
            <div className="profile-card-heading">
              <div>
                <span className="section-label">ACCOUNT DETAILS</span>
                <h2>Personal Information</h2>
              </div>

              <div className="profile-status">
                <span></span> Logged In
              </div>
            </div>

            <div className="profile-user-info">
              <div className="profile-user-avatar">
                {firstLetter}
              </div>

              <div>
                <h3>{user.name}</h3>
                <p>Member Account</p>
              </div>
            </div>

            <div className="profile-details">
              <div className="detail-item">
                <span>Full Name</span>
                <h4>{user.name}</h4>
              </div>

              <div className="detail-item">
                <span>Email Address</span>
                <h4>{user.email}</h4>
              </div>

              <div className="detail-item">
                <span>Member ID</span>
                <h4>{user.id}</h4>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="profile-card action-card">
            <span className="section-label">QUICK ACCESS</span>
            <h2>Manage Account</h2>

            <Link to="/" className="profile-action">
              <div>
                <h4>Explore Membership</h4>
                <p>Discover our membership plans</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/cart" className="profile-action">
              <div>
                <h4>My Cart</h4>
                <p>View your selected plans</p>
              </div>
              <span>→</span>
            </Link>

            <button className="profile-logout" onClick={logout}>
              Logout from Account
            </button>
          </div>
        </div>

        {/* My Owned Cards */}
        <div className="owned-cards-section">
          <div className="owned-cards-heading">
            <div>
              <span className="section-label">MY MEMBERSHIP</span>
              <h2>My Owned Cards</h2>
              <p>All membership cards you have purchased.</p>
            </div>

            <FaCreditCard />
          </div>

          {loading ? (
            <p className="owned-message">Loading your cards...</p>
          ) : error ? (
            <p className="owned-message error">{error}</p>
          ) : ownedCards.length === 0 ? (
            <div className="owned-empty">
              <FaCreditCard />
              <h3>No Cards Purchased Yet</h3>
              <p>Your purchased membership cards will appear here.</p>
              <Link to="/">Explore Membership Plans</Link>
            </div>
          ) : (
            <div className="owned-cards-grid">
              {ownedCards.map((card, index) => (
                <div
                  className="owned-card"
                  key={`${card.orderId}-${card.id}-${index}`}
                >
                  <div className="owned-card-top">
                    <span>MEMBERCLUB</span>
                    <FaCreditCard />
                  </div>

                  <h3>{card.name}</h3>
                  <p className="owned-card-category">
                    {card.category || "Membership Plan"}
                  </p>

                  <div className="owned-card-details">
                    <div>
                      <span>Card Holder</span>
                      <strong>{user.name}</strong>
                    </div>

                    <div>
                      <span>Quantity</span>
                      <strong>{card.quantity}</strong>
                    </div>

                    <div>
                      <span>Price</span>
                      <strong>
                        ₹{Number(card.price || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>

                  <div className="owned-card-footer">
                    <span>
                      <FaCheckCircle /> Purchased
                    </span>
                    <small>
                      {card.purchaseDate
                        ? new Date(card.purchaseDate).toLocaleDateString()
                        : ""}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="profile-footer">
          <h3>Thank you for being a MemberClub member!</h3>
          <p>We're happy to have you with us.</p>
        </div>

      </div>
    </section>
  );
};

export default Profile;