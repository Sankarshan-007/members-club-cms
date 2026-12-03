
import React from "react";
import { Link } from "react-router-dom";
import "../assets/css/footer.css";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-container">

        {/* Brand */}
        <div className="footer-about">
          <h2>Member<span>Club.</span></h2>
          <p>
            More than just a club. Discover exciting events,
            great music and unforgettable experiences with us.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/register">Become a Member</Link>
          <Link to="/login">Login</Link>
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p>
            <span>Email:</span>
            <a href="mailto:hello@memberclub.demo">
              hello@memberclub.demo
            </a>
          </p>

          <p>
            <span>Phone:</span>
            <a href="tel:+919876543210">
              +91 98765 43210
            </a>
          </p>

          <p>
            <span>Address:</span>
            Kolkata, West Bengal, India
          </p>
        </div>

      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} MemberClub.
          All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
