import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {type: String, required: true},
    price: {type: Number, required: true},
    description: {type: String, required: true},
    category: {type: String, required: true},
    stock: {type: Number, required: true},
    image: {type: String, required: true},
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
     sold: { 
    type: Boolean, 
    default: false 
  },
  soldTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  soldAt: {
    type: Date,
    default: null
  }

},{timestamps: true})
    
// Index for faster queries
productSchema.index({ sold: 1, category: 1, price: 1 });
export default mongoose.model("Products", productSchema);