import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL =
  "https://expense-tracker-react-project-default-rtdb.firebaseio.com/cart.json";

export const fetchCartItems = createAsyncThunk("cart/fetchCart", async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Failed to fetch cart items");

  const data = await response.json();

  if (!data) return { items: [], totalQuantity: 0 };

  if (data.items && data.totalQuantity !== undefined) {
    return { items: data.items, totalQuantity: data.totalQuantity };
  }

  if (Array.isArray(data)) return { items: data, totalQuantity: data.length };

  return { items: [], totalQuantity: 0 };
});

export const sendCartItems = createAsyncThunk("cart/sendCart", async (cart) => {
  const response = await fetch(API_URL, {
    method: "PUT",
    body: JSON.stringify({
      items: cart.items,
      totalQuantity: cart.totalQuantity,
    }),
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) throw new Error("Failed to send cart items");

  return cart;
});

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    totalQuantity: 0,
    changed: false,
  },
  reducers: {
    addItemToCart(state, action) {
      const newItem = action.payload;
      const existingItem = state.items.find((item) => item.id === newItem.id);
      state.totalQuantity++;
      state.changed = true;

      if (!existingItem) {
        state.items.push({ ...newItem, quantity: 1 });
      } else {
        existingItem.quantity++;
      }
    },
    removeItemFromCart(state, action) {
      const id = action.payload;
      const existingItem = state.items.find((item) => item.id === id);
      if (!existingItem) return;

      state.totalQuantity--;
      state.changed = true;

      if (existingItem.quantity === 1) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        existingItem.quantity--;
      }
    },
    removeItemCompletely(state, action) {
      const id = action.payload;
      const existingItem = state.items.find((item) => item.id === id);
      if (!existingItem) return;

      state.totalQuantity -= existingItem.quantity;
      state.items = state.items.filter((item) => item.id !== id);
      state.changed = true;
    },
    replaceCart(state, action) {
      state.items = action.payload.items || [];
      state.totalQuantity = action.payload.totalQuantity || 0;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCartItems.fulfilled, (state, action) => {
      state.items = action.payload.items || [];
      state.totalQuantity = action.payload.totalQuantity || 0;
    });
  },
});

export const {
  addItemToCart,
  removeItemFromCart,
  removeItemCompletely,
  replaceCart,
} = cartSlice.actions;

export default cartSlice.reducer;
