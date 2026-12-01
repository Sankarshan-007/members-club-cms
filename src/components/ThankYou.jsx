import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, ShoppingBag } from "lucide-react";

import "../assets/css/thank-you.css";

const ThankYou = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const user = JSON.parse(
          sessionStorage.getItem("loggedInUser") || "null"
        );

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await axios.get(
          `http://localhost:3000/orders/${orderId}`
        );

        const savedOrder = response.data;

        // Only the member who placed the order can view it
        if (String(savedOrder.memberId) !== String(user.id)) {
          setError("You are not authorized to view this order.");
          return;
        }

        setOrder(savedOrder);
      } catch (err) {
        console.error("Order Fetch Error:", err);
        setError("Unable to find your order. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <main className="thank-you-page">
        <div className="thank-you-card">
          <p>Loading your order...</p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="thank-you-page">
        <div className="thank-you-card">
          <h2>Order Not Found</h2>
          <p>{error || "We couldn't find this order."}</p>
          <Link to="/" className="thank-you-home-btn">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="thank-you-page">
      <div className="thank-you-card">
        <div className="thank-you-success-icon">
          <CheckCircle2 size={58} />
        </div>

        <span className="thank-you-label">
          ORDER CONFIRMED
        </span>

        <h1>Thank You, {order.memberName}!</h1>

        <p className="thank-you-message">
          Your membership purchase has been completed
          successfully. Welcome to MemberClub!
        </p>

        <div className="thank-you-order-info">
          <div>
            <span>Order ID</span>
            <strong>{order.id}</strong>
          </div>

          <div>
            <span>Member Email</span>
            <strong>{order.memberEmail}</strong>
          </div>

          <div>
            <span>Order Date</span>
            <strong>
              {new Date(order.createdAt).toLocaleString("en-IN")}
            </strong>
          </div>

          <div>
            <span>Order Status</span>
            <strong className="order-confirmed">
              {order.status}
            </strong>
          </div>
        </div>

        <div className="thank-you-products">
          <h3>
            <ShoppingBag size={20} />
            Purchased Memberships
          </h3>

          {order.items.map((item, index) => (
            <div
              className="thank-you-product"
              key={`${item.id}-${index}`}
            >
              <div>
                <h4>{item.name}</h4>
                <span>
                  Quantity: {item.quantity}
                </span>
              </div>

              <strong>
                {formatPrice(item.price * item.quantity)}
              </strong>
            </div>
          ))}
        </div>

        <div className="thank-you-total">
          <span>Grand Total</span>
          <h2>{formatPrice(order.totalPrice)}</h2>
        </div>

        <Link to="/profile" className="thank-you-home-btn">
          Go to My Profile
        </Link>

        <Link to="/" className="thank-you-continue-link">
          Continue Exploring Memberships
        </Link>
      </div>
    </main>
  );
};

export default ThankYou;