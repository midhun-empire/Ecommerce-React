import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchCart } from "../redux/slices/cartSlice";
import { processCheckout, clearCheckoutState } from "../redux/slices/checkOutSlice";
import { useToast } from "../context/ToastContext";

const Checkout = () => {
  const { items } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);
  const { loading, error, success, order } = useSelector((state) => state.checkout);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [processingCheckout, setProcessingCheckout] = useState(false);

  
  useEffect(() => {
    if (token) {
      dispatch(fetchCart(token));
    } else {
      toast.error("Please login to checkout");
      navigate("/login");
    }
  }, [dispatch, token, navigate, toast]);


  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error, toast]);

 
  useEffect(() => {
    if (success && order) {
      toast.success(`Order placed successfully! 🎉`);
      setTimeout(() => {
        dispatch(clearCheckoutState());
        navigate("/");
      }, 2000);
    }
  }, [success, order, navigate, dispatch, toast]);


  const totalItems = items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const subtotal = items?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const shipping = totalItems > 0 ? 10.00 : 0; 
  const tax = subtotal * 0.08; 
  const total = subtotal + shipping + tax;

  const handlePlaceOrder = () => {
    if (!items || items.length === 0) {
      toast.error("Your cart is empty");
      navigate("/cart");
      return;
    }

    toast.info(
      `Place order for $${total.toFixed(2)}? This will purchase ${totalItems} item${totalItems > 1 ? 's' : ''}.`,
      0,
      {
        confirmText: "Place Order",
        onConfirm: async () => {
          setProcessingCheckout(true);
          try {
            await dispatch(processCheckout(token)).unwrap();
        
          } catch (err) {
            console.error("Checkout failed:", err);
            setProcessingCheckout(false);
          }
        }
      }
    );
  };

  if (!items || items.length === 0) {
    return (
      <div className="cart-empty-container">
        <div className="cart-empty-content">
          <svg className="cart-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="cart-empty-title">Your cart is empty</h2>
          <p className="cart-empty-text">Add some products before checking out!</p>
          <button onClick={() => navigate("/")} className="btn btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <button onClick={() => navigate("/cart")} className="back-button">
            <svg fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to Cart
          </button>
          <h1 className="checkout-title">Checkout</h1>
        </div>

        <div className="checkout-content">
   
          <div className="checkout-summary-section">
            <h2 className="section-title">
              <svg className="section-icon" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
              </svg>
              Order Summary
            </h2>

            <div className="order-items">
              {items.map((item) => {
                const product = item.product;
                if (!product) return null;

                return (
                  <div key={item._id} className="checkout-item">
                    <div className="checkout-item-image">
                      <img
                        src={product.image || "https://via.placeholder.com/80?text=No+Image"}
                        alt={product.name}
                      />
                      <span className="item-quantity-badge">{item.quantity}</span>
                    </div>
                    <div className="checkout-item-details">
                      <h3 className="checkout-item-name">{product.name}</h3>
                      <p className="checkout-item-category">{product.category}</p>
                      <p className="checkout-item-seller">
                        Seller: {product.user?.name || 'Unknown'}
                      </p>
                    </div>
                    <div className="checkout-item-price">
                      ₹{(product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

  
          <div className="checkout-payment-section">
            <div className="payment-card">
              <h2 className="payment-title">Payment Summary</h2>

              <div className="payment-breakdown">
                <div className="payment-row">
                  <span>Subtotal ({totalItems} items)</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="payment-row">
                  <span>Shipping</span>
                  <span>₹{shipping.toFixed(2)}</span>
                </div>

                <div className="payment-row">
                  <span>Tax (8%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>

                <div className="payment-divider"></div>

                <div className="payment-total">
                  <span>Total</span>
                  <span className="total-amount">₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading || processingCheckout}
                className="btn-place-order"
              >
                {loading || processingCheckout ? (
                  <>
                    <svg className="spinner" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Place Order
                  </>
                )}
              </button>

              <div className="checkout-info">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <p>By placing your order, you agree that the selected products will be marked as sold.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;