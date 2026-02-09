import Cart from "../models/cartSchema.js";
import Product from "../models/productSchema.js";

export const checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.product',
        populate: { path: 'user', select: 'name email' }
      });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ 
        error: "Your cart is empty" 
      });
    }

    let totalAmount = 0;
    const purchasedItems = [];
    const errors = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);

      if (!product) {
        errors.push(`Product not found`);
        continue;
      }

      if (product.sold) {
        errors.push(`${product.name} is already sold`);
        continue;
      }

      if (product.stock < item.quantity) {
        errors.push(`Only ${product.stock} units of ${product.name} available`);
        continue;
      }

      if (product.user.toString() === req.user.id) {
        errors.push(`You cannot buy your own product: ${product.name}`);
        continue;
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      product.stock -= item.quantity;
      
      if (product.stock === 0) {
        product.sold = true;
        product.soldTo = req.user.id;
        product.soldAt = new Date();
      }

      await product.save();

      purchasedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    if (errors.length > 0 && purchasedItems.length === 0) {
      return res.status(400).json({ 
        error: errors.join(', '),
        details: errors 
      });
    }

    cart.items = [];
    await cart.save();

    const orderSummary = {
      userId: req.user.id,
      items: purchasedItems,
      total: totalAmount,
      purchasedAt: new Date(),
    };

    const response = {
      message: "Checkout successful!",
      order: orderSummary,
      total: totalAmount,
    };

    if (errors.length > 0) {
      response.warnings = errors;
    }

    res.status(200).json(response);

  } catch (error) {
    console.error("Checkout error:", error);
    res.status(500).json({ 
      error: "Server error during checkout. Please try again." 
    });
  }
};