import { createSlice } from "@reduxjs/toolkit";

const categoriesSlice = createSlice({
  name: "categories",
  initialState: {
    activeCategory: "all",
    categories: [
      "all",
      "Electronics",
      "Vehicles",
      "Furniture",
      "Clothing",
      "Books",
      "Sports",
      "Mobile Phones",
      "Home Appliances",
    ],
  },
  reducers: {
    setActiveCategory: (state, action) => {
      state.activeCategory = action.payload;
    },
  },
});

export const { setActiveCategory } = categoriesSlice.actions;
export default categoriesSlice.reducer;
