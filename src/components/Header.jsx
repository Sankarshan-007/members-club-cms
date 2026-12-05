
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingCart, Menu, X } from "lucide-react";

import { resetCart } from "../features/cart/cartSlice";
import "../assets/css/header.css";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Mobile menu state
  const [menuOpen, setMenuOpen] = useState(false);

  // Sticky header state
  const [isSticky, setIsSticky] = useState(false);

  // Website settings
  const [siteSettings, setSiteSettings] = useState({
    logoUrl: "",
    brandName: "Member",
    brandHighlight: "Club",
  });

  // Member session
  const [member, setMember] = useState(() => {
    try {
      const user = sessionStorage.getItem("loggedInUser");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  });

  // Admin session
  const [admin, setAdmin] = useState(() => {
    try {
      const user = sessionStorage.getItem("loggedInAdmin");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  });

  // Get current member's cart
  const { cartItems, memberId } = useSelector((state) => state.cart);

  // Cart count
  const cartCount =
    member && String(member.id) === String(memberId)
      ? cartItems.reduce(
          (total, item) => total + (Number(item.quantity) || 0),
          0,
        )
      : 0;

  // Close mobile menu
  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Fetch website settings
  useEffect(() => {
    const fetchSiteSettings = async () => {
      try {
        const response = await fetch(
          "http://localhost:3000/siteSettings"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch website settings");
        }

        const data = await response.json();

        if (data.length > 0) {
          setSiteSettings((previous) => ({
            ...previous,
            ...data[0],
          }));
        }
      } catch (error) {
        console.error("Website settings error:", error);
      }
    };

    fetchSiteSettings();
  }, []);

  // Update login sessions
  useEffect(() => {
    const updateSession = () => {
      try {
        const memberData = sessionStorage.getItem("loggedInUser");
        const adminData = sessionStorage.getItem("loggedInAdmin");

        const loggedMember = memberData ? JSON.parse(memberData) : null;
        const loggedAdmin = adminData ? JSON.parse(adminData) : null;

        setMember(loggedMember);
        setAdmin(loggedAdmin);

        if (!loggedMember) {
          dispatch(resetCart());
        }
      } catch {
        setMember(null);
        setAdmin(null);
        dispatch(resetCart());
      }
    };

    window.addEventListener("memberLogin", updateSession);
    window.addEventListener("adminLogin", updateSession);

    return () => {
      window.removeEventListener("memberLogin", updateSession);
      window.removeEventListener("adminLogin", updateSession);
    };
  }, [dispatch]);

  // Sticky header on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menu when route changes
  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  // Plans navigation
  const handlePlansClick = (e) => {
    e.preventDefault();
    closeMenu();

    const scrollToPlans = () => {
      document.getElementById("membership-plans")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    };

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scrollToPlans, 300);
    } else {
      scrollToPlans();
    }
  };

  // Logout
  const handleLogout = () => {
    // Clear both sessions
    sessionStorage.removeItem("loggedInUser");
    sessionStorage.removeItem("loggedInAdmin");

    // Reset Redux cart
    dispatch(resetCart());

    // Reset states
    setMember(null);
    setAdmin(null);

    // Close mobile menu
    closeMenu();

    // Redirect to Login page
    navigate("/login", { replace: true });
  };

  // First letter of member name
  const firstLetter = member?.name?.trim()?.charAt(0).toUpperCase();

  // Active login check
  const isLoggedIn = member || admin;

  return (
    <header className={`site-header ${isSticky ? "is-sticky" : ""}`}>
      <div className="header-container">

        {/* Dynamic Logo */}
        <Link to="/" className="logo" onClick={closeMenu}>
          {siteSettings.logoUrl ? (
            <img
              src={siteSettings.logoUrl}
              alt={`${siteSettings.brandName} ${siteSettings.brandHighlight}`}
              className="header-logo-image"
            />
          ) : (
            <>
              {siteSettings.brandName}
              <span>{siteSettings.brandHighlight}</span>
            </>
          )}
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="header-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Navigation */}
        <nav
          id="header-navigation"
          className={`header-nav ${menuOpen ? "active" : ""}`}
        >
          <Link
            to="/"
            className={location.pathname === "/" ? "active" : ""}
            onClick={closeMenu}
          >
            Home
          </Link>

          <Link
            to="/about"
            className={location.pathname === "/about" ? "active" : ""}
            onClick={closeMenu}
          >
            About
          </Link>

          {/* Plans */}
          <a
            href="/#membership-plans"
            className="plans-link"
            onClick={handlePlansClick}
          >
            Plans
          </a>

          {/* Cart - Members only */}
          {!admin && (
            <Link
              to="/cart"
              className="cart-link"
              onClick={closeMenu}
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingCart size={23} strokeWidth={2} />
              <span className="cart-count">{cartCount}</span>
            </Link>
          )}
        </nav>

        {/* User Section */}
        <div className={`header-user ${menuOpen ? "active" : ""}`}>
          {isLoggedIn ? (
            <>
              {/* Member Profile */}
              {member && !admin && (
                <Link
                  to="/profile"
                  className="member-avatar"
                  title="My Profile"
                  onClick={closeMenu}
                >
                  {firstLetter}
                </Link>
              )}

              {/* Admin Dashboard Link */}
              {admin && (
                <Link
                  to="/admin-dashboard"
                  className={`admin-label ${
                    location.pathname === "/admin-dashboard" ? "active" : ""
                  }`}
                  title="Go to Admin Dashboard"
                  onClick={closeMenu}
                >
                  Admin
                </Link>
              )}

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="logout-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Login */}
              <Link to="/login" className="login-btn" onClick={closeMenu}>
                Login
              </Link>

              {/* Registration */}
              <Link to="/register" className="register-btn" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
