import Cart from "../models/cartSchema.js";
import Product from "../models/productSchema.js";

export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.product',
        populate: { path: 'user', select: 'name email'}
      });
    
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    // taking out if any sold products or products with no stock
    cart.items = cart.items.filter(item => 
      item.product && !item.product.sold && item.product.stock > 0
    );
    
    await cart.save();
    
    res.status(200).json(cart);
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    
    if (!product){
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.sold){
      return res.status(400).json({ error: "Product is sold out" });
    }

    if (product.stock < quantity){
      return res.status(400).json({ 
        error: `Only ${product.stock} items available` 
      });
    }

    if (product.user.toString() === req.user.id){
      return res.status(400).json({ 
        error: "You cannot add your own product to cart" 
      });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      if (newQuantity > product.stock) {
        return res.status(400).json({ 
          error: `Only ${product.stock} items available` 
        });
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;

    } else {
  
      cart.items.push({ product: productId, quantity });
      
    }

    await cart.save();
    

    cart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.product',
        populate: { path: 'user', select: 'name email' }
      });

    res.status(200).json(cart);
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ 
      error: error.message || "Failed to add to cart" 
    });
  }
};


export const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ error: "Item not in cart" });
    }


    const product = await Product.findById(productId);
    if (quantity > product.stock) {
      return res.status(400).json({ 
        error: `Only ${product.stock} items available` 
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();


    const updatedCart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.product',
        populate: { path: 'user', select: 'name email' }
      });

    res.status(200).json(updatedCart);
  } catch (error) {
    console.error("Error updating cart:", error);
    res.status(500).json({ error: "Failed to update cart" });
  }
};


export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    await cart.save();


    const updatedCart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.product',
        populate: { path: 'user', select: 'name email' }
      });

    res.status(200).json(updatedCart);
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ error: "Failed to remove from cart" });
  }
};


export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    console.error("Error clearing cart:", error);
    res.status(500).json({ error: "Failed to clear cart" });
  }
};


export const checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const purchasedItems = [];
    const errors = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      
      if (!product) {
        errors.push(`Product ${item.product.name} not found`);
        continue;
      }

      if (product.sold) {
        errors.push(`${product.name} is already sold`);
        continue;
      }

      if (product.stock < item.quantity) {
        errors.push(`${product.name}: only ${product.stock} available`);
        continue;
      }


      product.stock -= item.quantity;
      
      if (product.stock === 0) {
        product.sold = true;
        product.soldTo = req.user.id;
        product.soldAt = new Date();
      }

      await product.save();
      purchasedItems.push({
        product: product.name,
        quantity: item.quantity,
        price: product.price
      });
    }


    cart.items = [];
    await cart.save();

    if (errors.length > 0 && purchasedItems.length === 0) {
      return res.status(400).json({ 
        error: "Checkout failed",
        details: errors 
      });
    }

    res.status(200).json({
      message: "Checkout successful",
      purchasedItems,
      errors: errors.length > 0 ? errors : undefined,
      total: purchasedItems.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
      )
    });
  } catch (error) {
    console.error("Error during checkout:", error);
    res.status(500).json({ 
      error: error.message || "Checkout failed" 
    });
  }
};