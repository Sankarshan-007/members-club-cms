
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchMemberCart,
  saveMemberCart,
} from "../features/cart/cartSlice";

import "../assets/css/home.css";

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartId, memberId, cartItems } = useSelector(
    (state) => state.cart
  );

  const [membershipPlans, setMembershipPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState("");

  const PLAN_API = "http://localhost:3000/plans";

  // Fetch membership plans
  const fetchMembershipPlans = async () => {
    try {
      setPlansLoading(true);
      setPlansError("");

      const response = await axios.get(PLAN_API);
      setMembershipPlans(response.data);
    } catch (error) {
      console.error(error);
      setPlansError("Unable to load membership plans.");
    } finally {
      setPlansLoading(false);
    }
  };

  useEffect(() => {
    fetchMembershipPlans();
  }, []);

  // Add membership plan to cart
  const handleAddToCart = async (plan) => {
    try {
      const loggedInUser = sessionStorage.getItem("loggedInUser");
      const loggedInAdmin = sessionStorage.getItem("loggedInAdmin");

      if (loggedInAdmin) {
        alert("Admin cannot purchase membership plans.");
        return;
      }

      if (!loggedInUser) {
        navigate("/register", {
          state: { selectedPlan: plan },
        });
        return;
      }

      const member = JSON.parse(loggedInUser);

      if (!member?.id) {
        alert("Please login again.");
        navigate("/login");
        return;
      }

      let currentCart;

      if (!cartId || String(memberId) !== String(member.id)) {
        currentCart = await dispatch(
          fetchMemberCart(member.id)
        ).unwrap();
      } else {
        currentCart = {
          id: cartId,
          memberId,
          items: cartItems,
        };
      }

      const existingItems = currentCart?.items || [];

      const existingItem = existingItems.find(
        (item) => String(item.id) === String(plan.id)
      );

      let updatedItems;

      if (existingItem) {
        updatedItems = existingItems.map((item) =>
          String(item.id) === String(plan.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [
          ...existingItems,
          {
            ...plan,
            quantity: 1,
          },
        ];
      }

      await dispatch(
        saveMemberCart({
          cartId: currentCart.id,
          memberId: member.id,
          items: updatedItems,
        })
      ).unwrap();

      alert("Membership plan added to cart successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to add membership plan to cart.");
    }
  };

  return (
    <main className="home-page">

      {/* HERO SECTION */}

      <section className="home-hero">
        <div className="container">

          <span className="hero-tag">
            WELCOME TO MEMBERCLUB
          </span>

          <h1>
            Membership That Gives You <span>More Benefits</span>
          </h1>

          <p>
            Become a member and enjoy exclusive benefits,
            special discounts, premium services and much more.
            Choose the membership plan that suits you best.
          </p>

          <a
            href="#membership-plans"
            className="hero-btn"
          >
            Explore Membership
          </a>

        </div>
      </section>

      {/* MEMBERSHIP SECTION */}

      <section
        className="membership-section"
        id="membership-plans"
      >
        <div className="container">

          <div className="section-heading">
            <span>OUR MEMBERSHIPS</span>

            <h2>Choose Your Perfect Plan</h2>

            <p>
              Find the right membership and unlock exclusive
              benefits designed for you.
            </p>
          </div>

          {plansLoading && (
            <p className="plans-message">
              Loading membership plans...
            </p>
          )}

          {!plansLoading && plansError && (
            <div className="plans-message">
              <p>{plansError}</p>

              <button
                type="button"
                onClick={fetchMembershipPlans}
              >
                Try Again
              </button>
            </div>
          )}

          {!plansLoading &&
            !plansError &&
            membershipPlans.length === 0 && (
              <p className="plans-message">
                No membership plans available currently.
              </p>
            )}

          {!plansLoading &&
            !plansError &&
            membershipPlans.length > 0 && (
              <div className="membership-grid">

                {membershipPlans.map((plan) => (
                  <div
                    className={`membership-card ${plan.color || ""}`}
                    key={plan.id}
                  >

                    {/* CARD TOP */}

                    <div className="card-top">

                      <span className="plan-category">
                        {plan.category}
                      </span>

                      <div className="card-symbol">
                        {plan.color === "gold"
                          ? "🏆"
                          : plan.color === "silver"
                          ? "💎"
                          : "🌿"}
                      </div>

                      <h3>{plan.name}</h3>

                      <p>{plan.description}</p>

                    </div>

                    {/* CARD PRICE */}

                    <div className="card-price">
                      <h2>
                        ₹{Number(plan.price).toLocaleString("en-IN")}
                      </h2>

                      <span>
                        {plan.duration || "/ year"}
                      </span>
                    </div>

                    {/* CARD BENEFITS */}

                    <div className="card-benefits">

                      <h4>Plan Benefits</h4>

                      <ul>
                        {plan.benefits?.map((benefit, index) => (
                          <li key={`${plan.id}-${index}`}>
                            <span className="benefit-check">
                              ✓
                            </span>

                            {benefit}
                          </li>
                        ))}
                      </ul>

                    </div>

                    {/* BUTTON */}

                    <button
                      type="button"
                      className="membership-btn"
                      onClick={() => handleAddToCart(plan)}
                    >
                      Add to Cart
                    </button>

                  </div>
                ))}

              </div>
            )}

        </div>
      </section>

      {/* FOOTER */}

      <footer className="home-footer">
        <div className="container">
          <p>
            © {new Date().getFullYear()} MemberClub.
            All Rights Reserved.
          </p>
        </div>
      </footer>

    </main>
  );
};

export default Home;
