
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchMemberCart,
  saveMemberCart,
} from "../features/cart/cartSlice";

import "../assets/css/home.css";

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { cartId, memberId, cartItems } = useSelector(
    (state) => state.cart
  );

  const [membershipPlans, setMembershipPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState("");

  // CMS content states
  const [homeContent, setHomeContent] = useState({});
  const [contentLoading, setContentLoading] = useState(true);

  const PLAN_API = "http://localhost:3000/plans";
  const PAGE_API = "http://localhost:3000/pages";

  // ======================================
  // FETCH HOME PAGE CMS CONTENT
  // ======================================

  const fetchHomeContent = async () => {
    try {
      setContentLoading(true);

      const response = await axios.get(`${PAGE_API}?slug=home`);

      if (response.data.length > 0) {
        setHomeContent(response.data[0]);
      }
    } catch (error) {
      console.error("Home content error:", error);
    } finally {
      setContentLoading(false);
    }
  };

  // ======================================
  // FETCH MEMBERSHIP PLANS
  // ======================================

  const fetchMembershipPlans = async () => {
    try {
      setPlansLoading(true);
      setPlansError("");

      const response = await axios.get(PLAN_API);

      setMembershipPlans(response.data);
    } catch (error) {
      console.error("Membership plans error:", error);
      setPlansError("Unable to load membership plans.");
    } finally {
      setPlansLoading(false);
    }
  };

  // ======================================
  // INITIAL DATA FETCH
  // ======================================

  useEffect(() => {
    fetchHomeContent();
    fetchMembershipPlans();
  }, []);

  // ======================================
  // SCROLL TO MEMBERSHIP PLANS
  // ======================================

  useEffect(() => {
    if (location.state?.scrollTo !== "membership-plans") {
      return;
    }

    const timer = setTimeout(() => {
      const membershipSection = document.getElementById(
        "membership-plans"
      );

      membershipSection?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      // Clear navigation state after scrolling
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [location, navigate]);

  // ======================================
  // ADD MEMBERSHIP PLAN TO CART
  // ======================================

  const handleAddToCart = async (plan) => {
    try {
      const loggedInUser = sessionStorage.getItem("loggedInUser");
      const loggedInAdmin = sessionStorage.getItem("loggedInAdmin");

      // Prevent admin from purchasing
      if (loggedInAdmin) {
        alert("Admin cannot purchase membership plans.");
        return;
      }

      // Redirect guest to registration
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

      // Fetch the correct member cart
      if (
        !cartId ||
        String(memberId) !== String(member.id)
      ) {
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

      // Increase quantity if plan already exists
      if (existingItem) {
        updatedItems = existingItems.map((item) =>
          String(item.id) === String(plan.id)
            ? {
                ...item,
                quantity: (Number(item.quantity) || 0) + 1,
              }
            : item
        );
      } else {
        // Add new plan
        updatedItems = [
          ...existingItems,
          {
            ...plan,
            quantity: 1,
          },
        ];
      }

      // Save updated cart
      await dispatch(
        saveMemberCart({
          cartId: currentCart.id,
          memberId: member.id,
          items: updatedItems,
        })
      ).unwrap();

      alert("Membership plan added to cart successfully!");
    } catch (error) {
      console.error("Add to cart error:", error);
      alert("Unable to add membership plan to cart.");
    }
  };

  // ======================================
  // DEFAULT HOME PAGE CONTENT
  // ======================================

  const content = {
    heroTag: "WELCOME TO MEMBERCLUB",
    heroTitle: "Experience The Night.",
    heroHighlight: " Live The Moment.",
    heroDescription:
      "Discover amazing nightlife, exclusive club events, premium memberships and unforgettable experiences. Your next great night starts with MemberClub.",

    heroImage:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2000&q=85",

    introImage:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85",

    introTag: "MORE THAN JUST A CLUB",
    introTitle: "Be Part Of Something",
    introHighlight: " Extraordinary.",
    introDescription:
      "MemberClub brings people together through music, exciting events and exclusive membership experiences. Whether you love energetic DJ nights or connecting with new people, there's always something waiting for you here.",

    introSecondDescription:
      "Discover our story and find out what makes MemberClub a special place to belong.",

    ctaTag: "YOUR NIGHT STARTS HERE",
    ctaTitle: "Don't Just Hear About It.",
    ctaHighlight: " Be A Part Of It.",
    ctaDescription:
      "Join MemberClub today and unlock access to exclusive membership plans, special benefits and exciting experiences. Already a member? Sign in and continue your journey.",

    ...homeContent,
  };

  // ======================================
  // HOME PAGE
  // ======================================

  return (
    <main className="home-page">

      {/* HERO BANNER */}
      <section className="home-hero">

        <img
          className="hero-background"
          src={content.heroImage}
          alt="DJ performing at a nightclub"
        />

        <div className="hero-overlay"></div>

        <div className="container hero-content">

          <span className="hero-tag">
            {content.heroTag}
          </span>

          <h1>
            {content.heroTitle}
            <span>{content.heroHighlight}</span>
          </h1>

          <p>
            {content.heroDescription}
          </p>

          <div className="hero-buttons">

            <a
              href="#membership-plans"
              className="hero-btn"
            >
              Explore Membership
            </a>

            <Link
              to="/about"
              className="hero-btn-outline"
            >
              Discover More
            </Link>

          </div>

        </div>

        <div className="hero-bottom-text">
          MUSIC • ENERGY • EXPERIENCE
        </div>

      </section>

      {/* ABOUT MEMBERCLUB */}
      <section className="home-about">

        <div className="container">

          <div className="about-content">

            <div className="about-image">
              <img
                src={content.introImage}
                alt="People enjoying a nightclub event"
              />
            </div>

            <div className="about-text">

              <span className="section-tag">
                {content.introTag}
              </span>

              <h2>
                {content.introTitle}
                <span>{content.introHighlight}</span>
              </h2>

              <p>
                {content.introDescription}
              </p>

              <p>
                {content.introSecondDescription}
              </p>

              <Link
                to="/about"
                className="about-btn"
              >
                Explore About Us
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* REGISTER AND LOGIN CTA */}
      <section className="home-cta">

        <div className="cta-content">

          <span className="cta-tag">
            {content.ctaTag}
          </span>

          <h2>
            {content.ctaTitle}
            <span>{content.ctaHighlight}</span>
          </h2>

          <p>
            {content.ctaDescription}
          </p>

          <div className="cta-buttons">

            <Link
              to="/register"
              className="cta-btn register-btn"
            >
              Create An Account
            </Link>

            <Link
              to="/login"
              className="cta-btn login-btn"
            >
              Member Login
            </Link>

          </div>

        </div>

      </section>

      {/* MEMBERSHIP PLANS */}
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

          {/* LOADING */}
          {plansLoading && (
            <p className="plans-message">
              Loading membership plans...
            </p>
          )}

          {/* ERROR */}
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

          {/* EMPTY PLANS */}
          {!plansLoading &&
            !plansError &&
            membershipPlans.length === 0 && (
              <p className="plans-message">
                No membership plans available currently.
              </p>
            )}

          {/* MEMBERSHIP CARDS */}
          {!plansLoading &&
            !plansError &&
            membershipPlans.length > 0 && (

              <div className="membership-grid">

                {membershipPlans.map((plan) => (

                  <div
                    className={`membership-card ${plan.color || ""}`}
                    key={plan.id}
                  >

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

                    <div className="card-price">

                      <h2>
                        ₹{Number(plan.price).toLocaleString("en-IN")}
                      </h2>

                      <span>
                        {plan.duration || "/ year"}
                      </span>

                    </div>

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

    </main>
  );
};

export default Home;
