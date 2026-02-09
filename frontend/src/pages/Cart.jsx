import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchCart,
  removeFromCart,
  updateCartItem,
  clearCart,
} from "../redux/slices/cartSlice";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";

const Cart = () => {
  const { items, loading, error } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();


  useEffect(() => {
    if (token) {
      dispatch(fetchCart(token));
    }
  }, [dispatch, token]);

  
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error, toast]);


  const totalItems = items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const total = items?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await dispatch(updateCartItem({ productId, quantity: newQuantity, token })).unwrap();
      toast.success("Quantity updated");
    } catch (err) {
      console.error("Failed to update quantity:", err);
    
    }
  };

  const handleRemove = (productId) => {
    toast.info(
      "Remove this item from your cart?",
      0, 
      {
        confirmText: "Remove",
        onConfirm: async () => {
          try {
            await dispatch(removeFromCart({ productId, token })).unwrap();
            toast.success("Item removed from cart");
          } catch (err) {
            console.error("Failed to remove item:", err);
            
          }
        }
      }
    );
  };

  const handleClearCart = () => {
    toast.info(
      "Are you sure you want to clear your cart?",
      0, 
      {
        confirmText: "Clear Cart",
        onConfirm: async () => {
          try {
            await dispatch(clearCart(token)).unwrap();
            toast.success("Cart cleared");
          } catch (err) {
            console.error("Failed to clear cart:", err);
            
          }
        }
      }
    );
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="container py-20 text-center">
        <div className="loading-spinner">Loading cart...</div>
      </div>
    );
  }

  if (!items || totalItems === 0) {
    return (
      <div className="cart-empty-container">
        <div className="cart-empty-content">
          <svg className="cart-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="cart-empty-title">Your cart is empty</h2>
          <p className="cart-empty-text">Add some products to get started!</p>
          <button onClick={() => navigate("/")} className="btn btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <h1 className="cart-title">Shopping Cart</h1>
          <span className="cart-count">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
        </div>

        <div className="cart-content">
        
          <div className="cart-items-section">
            {items.map((item) => {
              const product = item.product;
              
              
              if (!product) return null;

              return (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-image">
                    <img
                      src={product.image || "https://via.placeholder.com/150?text=No+Image"}
                      alt={product.name}
                    />
                  </div>

                  <div className="cart-item-details">
                    <h3 className="cart-item-name">{product.name}</h3>
                    <p className="cart-item-category">{product.category}</p>
                    <p className="cart-item-seller">
                      Sold by: <span>{product.user?.name || 'Unknown'}</span>
                    </p>
                    <p className="cart-item-price">₹{product.price.toFixed(2)}</p>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button
                        onClick={() => handleUpdateQuantity(product._id, item.quantity - 1)}
                        className="qty-btn"
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="qty-display">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(product._id, item.quantity + 1)}
                        className="qty-btn"
                        disabled={item.quantity >= product.stock}
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-item-subtotal">
                      <span className="subtotal-label">Subtotal:</span>
                      <span className="subtotal-price">
                        ₹{(product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleRemove(product._id)}
                      className="btn-remove"
                    >
                      <svg fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        
          <div className="order-summary">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal ({totalItems} items):</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total:</span>
              <span className="total-amount">₹{total.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="btn-checkout"
            >
              Proceed to Checkout
            </button>

            <button
              onClick={handleClearCart}
              className="btn-clear-cart"
            >
              Clear Cart
            </button>

            <button
              onClick={() => navigate("/")}
              className="btn-continue-shopping"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;