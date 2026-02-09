import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./slices/authSlice";
import categoriesSlice from "./slices/categoriesSlice";
import productsSlice from "./slices/productsSlice";
import cartSlice from "./slices/cartSlice";
import checkoutSlice from "./slices/checkOutSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice,
    categories: categoriesSlice,
    products: productsSlice,
    cart: cartSlice,
    checkout: checkoutSlice,
  },
});
