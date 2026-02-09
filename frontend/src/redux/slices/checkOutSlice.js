import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:3000/api/checkout";

export const processCheckout = createAsyncThunk(
  "checkout/processCheckout",
  async (token, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        API_URL,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Checkout failed. Please try again."
      );
    }
  }
);

const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    loading: false,
    error: null,
    success: false,
    order: null,
  },
  reducers: {
    clearCheckoutState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.order = null;
    },
  },
  extraReducers: (builder) => {
    builder
      
      .addCase(processCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(processCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.order = action.payload.order;
      })
      .addCase(processCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { clearCheckoutState } = checkoutSlice.actions;
export default checkoutSlice.reducer;