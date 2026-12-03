
import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "../features/cart/cartSlice";

// ======================================
// LOAD CART FROM LOCAL STORAGE
// ======================================

const getSavedCart = () => {
  try {
    const savedCart = localStorage.getItem("cartData");

    if (savedCart) {
      return JSON.parse(savedCart);
    }

    return undefined;
  } catch (error) {
    console.error("Unable to load cart from localStorage:", error);
    return undefined;
  }
};

// Get saved cart before creating Redux store
const savedCart = getSavedCart();

// ======================================
// REDUX STORE
// ======================================

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },

  preloadedState: savedCart
    ? {
        cart: {
          cartId: savedCart.cartId ?? null,
          memberId: savedCart.memberId ?? null,
          cartItems: savedCart.cartItems ?? [],
          loading: false,
          error: "",
        },
      }
    : undefined,
});

// ======================================
// SAVE CART TO LOCAL STORAGE
// ======================================

store.subscribe(() => {
  const cart = store.getState().cart;

  const cartData = {
    cartId: cart.cartId,
    memberId: cart.memberId,
    cartItems: cart.cartItems,
  };

  try {
    localStorage.setItem("cartData", JSON.stringify(cartData));
  } catch (error) {
    console.error("Unable to save cart to localStorage:", error);
  }
});
