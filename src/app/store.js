
import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "../features/cart/cartSlice";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

// Save cart data in localStorage
store.subscribe(() => {
  const cartItems = store.getState().cart.cartItems;

  localStorage.setItem(
    "cartItems",
    JSON.stringify(cartItems)
  );
});
