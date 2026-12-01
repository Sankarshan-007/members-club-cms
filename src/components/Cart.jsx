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
  const [checkoutError, setCheckoutError] = useState("");

  // Get cart data from Redux
  const cartItems = useSelector((state) => state.cart.cartItems);
  const cartId = useSelector((state) => state.cart.cartId);

  // Calculate total quantity
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  // Format price
  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  // Checkout function
  const handleCheckout = async () => {
    setCheckoutError("");

    // Get logged-in member
    let user = null;

    try {
      user = JSON.parse(
        sessionStorage.getItem("loggedInUser") || "null"
      );
    } catch {
      user = null;
    }

    // Check login
    if (!user) {
      navigate("/login", {
        state: { from: "/cart" },
      });
      return;
    }

    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    setCheckoutLoading(true);

    try {
      // Create order data
      const orderData = {
        memberId: user.id,
        memberName: user.name,
        memberEmail: user.email,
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
      try {
        await dispatch(
          saveMemberCart({
            cartId,
            memberId: user.id,
            items: [],
          })
        ).unwrap();
      } catch (cartError) {
        console.error("Cart update error:", cartError);

        // The order is already saved, so clear the local cart too.
        dispatch(clearCart());
      }

      // Redirect to Thank You page
      navigate(`/thank-you/${savedOrder.id}`, {
        state: { order: savedOrder },
      });
    } catch (error) {
      console.error("Checkout Error:", error);

      setCheckoutError(
        error.response?.data?.message ||
          "Unable to complete checkout. Please try again."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Empty cart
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

            <Link to="/" className="continue-shopping">
              <ArrowLeft size={18} />
              Explore Membership Plans
            </Link>
          </div>
        </div>
      </main>
    );
  }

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
                onClick={() => dispatch(clearCart())}
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            </div>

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
                      onClick={() =>
                        dispatch(decreaseQuantity(item.id))
                      }
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        dispatch(increaseQuantity(item.id))
                      }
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
                    onClick={() =>
                      dispatch(removeFromCart(item.id))
                    }
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ))}

            {/* CONTINUE SHOPPING */}
            <Link to="/" className="back-shopping">
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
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
              <p className="checkout-error">
                {checkoutError}
              </p>
            )}

            <button
              type="button"
              className="checkout-btn"
              onClick={handleCheckout}
              disabled={checkoutLoading}
            >
              {checkoutLoading
                ? "Processing..."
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