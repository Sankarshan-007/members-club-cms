
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API = "http://localhost:3000/carts";

// Initial Redux state
const initialState = {
  cartId: null,
  memberId: null,
  cartItems: [],
  loading: false,
  error: "",
};

// ======================================
// FETCH MEMBER CART
// ======================================

export const fetchMemberCart = createAsyncThunk(
  "cart/fetchMemberCart",
  async (memberId, { rejectWithValue }) => {
    try {
      const response = await axios.get(API, {
        params: { memberId },
      });

      let cart = response.data[0];

      // Create a new cart if member has no cart
      if (!cart) {
        const newCart = await axios.post(API, {
          memberId,
          items: [],
        });

        cart = newCart.data;
      }

      return cart;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Unable to fetch member cart"
      );
    }
  }
);

// ======================================
// SAVE MEMBER CART
// ======================================

export const saveMemberCart = createAsyncThunk(
  "cart/saveMemberCart",
  async ({ cartId, memberId, items }, { rejectWithValue }) => {
    try {
      let response;

      // Update existing cart
      if (cartId) {
        response = await axios.patch(`${API}/${cartId}`, {
          items,
        });
      }

      // Create cart if cartId is unavailable
      else {
        response = await axios.post(API, {
          memberId,
          items,
        });
      }

      return response.data;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Unable to save member cart"
      );
    }
  }
);

// ======================================
// CART SLICE
// ======================================

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {

    // Add item to Redux cart
    addToCart: (state, action) => {
      const selectedPlan = action.payload;

      const existingItem = state.cartItems.find(
        (item) => String(item.id) === String(selectedPlan.id)
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.cartItems.push({
          ...selectedPlan,
          quantity: 1,
        });
      }
    },

    // Increase quantity
    increaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => String(item.id) === String(action.payload)
      );

      if (item) {
        item.quantity += 1;
      }
    },

    // Decrease quantity
    decreaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => String(item.id) === String(action.payload)
      );

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
    },

    // Remove item
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    // Clear all cart items
    clearCart: (state) => {
      state.cartItems = [];
    },

    // Reset cart on logout
    resetCart: () => ({
      ...initialState,
      cartItems: [],
    }),
  },

  // ======================================
  // ASYNC ACTIONS
  // ======================================

  extraReducers: (builder) => {

    builder

      // FETCH CART - PENDING
      .addCase(fetchMemberCart.pending, (state) => {
        state.loading = true;
        state.error = "";
      })

      // FETCH CART - SUCCESS
      .addCase(fetchMemberCart.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";

        state.cartId = action.payload.id;
        state.memberId = action.payload.memberId;
        state.cartItems = action.payload.items || [];
      })

      // FETCH CART - ERROR
      .addCase(fetchMemberCart.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || action.error.message || "Unable to fetch cart";
      })

      // SAVE CART - PENDING
      .addCase(saveMemberCart.pending, (state) => {
        state.loading = true;
        state.error = "";
      })

      // SAVE CART - SUCCESS
      .addCase(saveMemberCart.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";

        state.cartId = action.payload.id;
        state.memberId = action.payload.memberId;
        state.cartItems = action.payload.items || [];
      })

      // SAVE CART - ERROR
      .addCase(saveMemberCart.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || action.error.message || "Unable to save cart";
      });
  },
});

// ======================================
// EXPORT ACTIONS
// ======================================

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  resetCart,
} = cartSlice.actions;

export default cartSlice.reducer;
