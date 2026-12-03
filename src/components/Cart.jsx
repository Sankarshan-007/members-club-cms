
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";

import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  saveMemberCart,
} from "../features/cart/cartSlice";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import "../assets/css/cart.css";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [cartSaving, setCartSaving] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [cartError, setCartError] = useState("");

  // Get cart data from Redux
  const cartItems = useSelector((state) => state.cart.cartItems);
  const cartId = useSelector((state) => state.cart.cartId);
  const reduxMemberId = useSelector((state) => state.cart.memberId);

  // Get logged-in member
  const getLoggedInMember = () => {
    try {
      return JSON.parse(
        sessionStorage.getItem("loggedInUser") || "null"
      );
    } catch {
      return null;
    }
  };

  const user = getLoggedInMember();
  const memberId = user?.id ?? reduxMemberId;

  // Navigate to membership plans on Home page
  const exploreMembershipPlans = () => {
    navigate("/", {
      state: { scrollTo: "membership-plans" },
    });
  };

  // Calculate total quantity
  const totalItems = cartItems.reduce(
    (total, item) =>
      total + (Number(item.quantity) || 0),
    0
  );

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price) * (Number(item.quantity) || 0),
    0
  );

  // Format price
  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  // ======================================
  // SAVE UPDATED CART TO API
  // ======================================

  const persistCart = async (updatedItems) => {
    if (!memberId) {
      navigate("/login", {
        state: { from: "/cart" },
      });
      return false;
    }

    setCartSaving(true);
    setCartError("");

    try {
      await dispatch(
        saveMemberCart({
          cartId,
          memberId,
          items: updatedItems,
        })
      ).unwrap();

      return true;
    } catch (error) {
      console.error("Cart save error:", error);

      setCartError(
        typeof error === "string"
          ? error
          : "Unable to update your cart. Please try again."
      );

      return false;
    } finally {
      setCartSaving(false);
    }
  };

  // ======================================
  // INCREASE QUANTITY
  // ======================================

  const handleIncrease = async (itemId) => {
    if (cartSaving) return;

    const updatedItems = cartItems.map((item) =>
      String(item.id) === String(itemId)
        ? {
            ...item,
            quantity: (Number(item.quantity) || 0) + 1,
          }
        : item
    );

    dispatch(increaseQuantity(itemId));
    await persistCart(updatedItems);
  };

  // ======================================
  // DECREASE QUANTITY
  // ======================================

  const handleDecrease = async (itemId) => {
    if (cartSaving) return;

    const updatedItems = cartItems.map((item) =>
      String(item.id) === String(itemId) && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    );

    dispatch(decreaseQuantity(itemId));
    await persistCart(updatedItems);
  };

  // ======================================
  // REMOVE PRODUCT
  // ======================================

  const handleRemove = async (itemId) => {
    if (cartSaving) return;

    const updatedItems = cartItems.filter(
      (item) => String(item.id) !== String(itemId)
    );

    dispatch(removeFromCart(itemId));
    await persistCart(updatedItems);
  };

  // ======================================
  // CLEAR CART
  // ======================================

  const handleClearCart = async () => {
    if (cartSaving || cartItems.length === 0) return;

    dispatch(clearCart());
    await persistCart([]);
  };

  // ======================================
  // CHECKOUT
  // ======================================

  const handleCheckout = async () => {
    setCheckoutError("");

    const currentUser = getLoggedInMember();

    // Check login
    if (!currentUser) {
      navigate("/login", {
        state: { from: "/cart" },
      });
      return;
    }

    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    if (cartSaving) {
      setCheckoutError(
        "Please wait while your cart is being updated."
      );
      return;
    }

    setCheckoutLoading(true);

    try {
      // Create order data
      const orderData = {
        memberId: currentUser.id,
        memberName: currentUser.name,
        memberEmail: currentUser.email,

        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          color: item.color,
          price: Number(item.price),
          quantity: item.quantity,
        })),

        totalItems,
        totalPrice,
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };

      // Save order in JSON Server
      const orderResponse = await axios.post(
        "http://localhost:3000/orders",
        orderData
      );

      const savedOrder = orderResponse.data;

      // Clear the member's saved cart in JSON Server
      await dispatch(
        saveMemberCart({
          cartId,
          memberId: currentUser.id,
          items: [],
        })
      ).unwrap();

      // Redirect to Thank You page
      navigate(`/thank-you/${savedOrder.id}`, {
        state: { order: savedOrder },
      });
    } catch (error) {
      console.error("Checkout Error:", error);

      setCheckoutError(
        error.response?.data?.message ||
          error.message ||
          "Unable to complete checkout. Please try again."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  // ======================================
  // EMPTY CART
  // ======================================

  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">
              <ShoppingBag size={55} />
            </div>

            <h2>Your Cart is Empty</h2>

            <p>
              You haven't selected any membership plan yet.
              Explore our membership plans and choose the
              perfect one for you.
            </p>

            {cartError && (
              <p className="checkout-error">{cartError}</p>
            )}

            <button
              type="button"
              className="continue-shopping"
              onClick={exploreMembershipPlans}
            >
              <ArrowLeft size={18} />
              Explore Membership Plans
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ======================================
  // CART PAGE
  // ======================================

  return (
    <main className="cart-page">
      <div className="container">

        {/* PAGE HEADING */}
        <div className="cart-heading">
          <div>
            <span className="cart-tag">MEMBERSHIP CART</span>

            <h1>My Shopping Cart</h1>

            <p>
              Review your selected membership plans before
              continuing.
            </p>
          </div>

          <div className="cart-items-count">
            <ShoppingBag size={20} />
            <span>{totalItems} Items</span>
          </div>
        </div>

        <div className="cart-layout">

          {/* CART ITEMS */}
          <div className="cart-products">
            <div className="cart-products-heading">
              <h3>Selected Memberships</h3>

              <button
                type="button"
                className="clear-cart-btn"
                onClick={handleClearCart}
                disabled={cartSaving}
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            </div>

            {/* CART ERROR */}
            {cartError && (
              <p className="checkout-error">{cartError}</p>
            )}

            {cartItems.map((item) => (
              <div className="cart-product" key={item.id}>

                {/* MEMBERSHIP ICON */}
                <div
                  className={`product-icon ${item.color || "default"}`}
                >
                  <ShoppingBag size={30} />
                </div>

                {/* PRODUCT DETAILS */}
                <div className="product-details">
                  <span
                    className={`product-category ${item.color || "default"}`}
                  >
                    {item.category || "MEMBERSHIP"}
                  </span>

                  <h3>{item.name}</h3>

                  <p>Membership Duration: 1 Year</p>

                  <div className="product-price-mobile">
                    {formatPrice(item.price)}
                  </div>

                  {/* QUANTITY */}
                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() => handleDecrease(item.id)}
                      disabled={item.quantity <= 1 || cartSaving}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => handleIncrease(item.id)}
                      disabled={cartSaving}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                {/* PRICE AND REMOVE */}
                <div className="product-actions">
                  <h3>
                    {formatPrice(item.price * item.quantity)}
                  </h3>

                  <span className="unit-price">
                    {formatPrice(item.price)} / year
                  </span>

                  <button
                    type="button"
                    className="remove-product"
                    onClick={() => handleRemove(item.id)}
                    disabled={cartSaving}
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ))}

            {/* CONTINUE SHOPPING */}
            <button
              type="button"
              className="back-shopping"
              onClick={exploreMembershipPlans}
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </button>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Total Items</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="summary-row">
              <span>Membership Plans</span>
              <strong>{cartItems.length}</strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row subtotal">
              <span>Subtotal</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>

            <div className="summary-row">
              <span>Discount</span>
              <strong className="discount">₹0</strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Grand Total</span>
              <h2>{formatPrice(totalPrice)}</h2>
            </div>

            {checkoutError && (
              <p className="checkout-error">{checkoutError}</p>
            )}

            <button
              type="button"
              className="checkout-btn"
              onClick={handleCheckout}
              disabled={checkoutLoading || cartSaving}
            >
              {checkoutLoading
                ? "Processing..."
                : cartSaving
                  ? "Updating Cart..."
                  : "Proceed to Checkout"}
            </button>

            <div className="secure-checkout">
              <ShieldCheck size={19} />
              <span>
                Safe and Secure Membership Checkout
              </span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Cart;
