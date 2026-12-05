
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../assets/css/footer.css";

const Footer = () => {
  const [siteSettings, setSiteSettings] = useState({
    brandName: "Member",
    brandHighlight: "Club",
    footerDescription:
      "More than just a club. Discover exciting events, great music and unforgettable experiences with us.",
    quickLinks: [
      { label: "Home", url: "/" },
      { label: "About Us", url: "/about" },
      { label: "Shopping Cart", url: "/cart" },
      { label: "Become a Member", url: "/register" },
      { label: "Login", url: "/login" },
    ],
    contactEmail: "hello@memberclub.demo",
    contactPhone: "+91 98765 43210",
    contactAddress: "Kolkata, West Bengal, India",
    copyrightText: "All Rights Reserved.",
  });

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
        console.error("Footer settings error:", error);
      }
    };

    fetchSiteSettings();
  }, []);

  return (
    <footer className="site-footer">
      <div className="footer-container">

        {/* Brand */}
        <div className="footer-about">
          <h2>
            {siteSettings.brandName}
            <span>{siteSettings.brandHighlight}.</span>
          </h2>

          <p>{siteSettings.footerDescription}</p>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h3>Quick Links</h3>

          {siteSettings.quickLinks.map((link, index) => (
            <Link to={link.url} key={index}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p>
            <span>Email:</span>
            <a href={`mailto:${siteSettings.contactEmail}`}>
              {siteSettings.contactEmail}
            </a>
          </p>

          <p>
            <span>Phone:</span>
            <a
              href={`tel:${siteSettings.contactPhone.replace(/\s/g, "")}`}
            >
              {siteSettings.contactPhone}
            </a>
          </p>

          <p>
            <span>Address:</span>
            {siteSettings.contactAddress}
          </p>
        </div>

      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {siteSettings.brandName}
          {siteSettings.brandHighlight}. {siteSettings.copyrightText}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
