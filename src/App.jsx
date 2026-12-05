import React from "react";
import "./assets/css/main.css";

import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import ScrollToTop from "./components/ScrollToTop";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Registration from "./components/Registration";
import Login from "./components/Login";
import Profile from "./components/Profile";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import Cart from "./components/Cart";
import ThankYou from "./components/ThankYou";
import Archive from "./components/Archive";
import About from "./components/About";

// AI Assistant
import AIAssistant from "./components/AIAssistant";

const App = () => {
  return (
    <BrowserRouter>
    <ScrollToTop />
      <Header />

      <Routes>
        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Member Routes */}
        <Route path="/register" element={<Registration />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<About />} />

        {/* Cart and Checkout */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/thank-you/:orderId" element={<ThankYou />} />

        {/* Admin Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-archive" element={<Archive />} />

        {/* 404 Page */}
        <Route path="*" element={<h2>404 - Page Not Found</h2>} />
      </Routes>

      <Footer />

      {/* Floating AI Assistant */}
      <AIAssistant />
    </BrowserRouter>
  );
};

export default App;
