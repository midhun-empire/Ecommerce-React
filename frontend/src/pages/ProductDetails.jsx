import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { addToCart } from "../redux/slices/cartSlice";
import axios from "axios";
import { useToast } from "../context/ToastContext";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const toast = useToast();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`http://localhost:3000/api/products/${id}`);
        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch product:", error);
        toast.error("Product not found");
        setTimeout(() => navigate("/"), 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate, toast]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please login to add items to cart");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    setAdding(true);
    try {
      await dispatch(addToCart({ productId: id, quantity, token })).unwrap();
      toast.success(`${product.name} added to cart!`);
      setQuantity(1); 
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error || "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Please login to purchase");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    setBuying(true);
    try {
   
      await dispatch(addToCart({ productId: id, quantity, token })).unwrap();
      toast.success("Proceeding to checkout...");
   
      setTimeout(() => navigate("/checkout"), 500);
    } catch (error) {
      console.error("Buy now error:", error);
      toast.error(error || "Failed to proceed to checkout");
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="loading-container">
        <p>Product not found</p>
      </div>
    );
  }

  const isOwner = user && product.user && (
    product.user._id === user.id || product.user === user.id
  );

  const isSold = product.sold || product.stock === 0;

  return (
    <div className="details-page-wrapper">
      <div className="details-container">
       
        <div className="details-image-box">
          <img src={product.image} alt={product.name} />
        </div>

        
        <div className="details-info-box">
          <nav className="breadcrumb">Products / {product.category}</nav>
          <h1 className="details-title">{product.name}</h1>
          <p className="details-seller">Listed by <span>{product.user?.name}</span></p>
          
          <div className="details-price-row">
            <span className="details-price">₹{product.price.toFixed(2)}</span>
            <span className={`stock-tag ${isSold ? 'out' : 'in'}`}>
              {isSold ? 'Sold Out' : `${product.stock} Units Left`}
            </span>
          </div>

          <div className="details-description">
            <h3>About this item</h3>
            <p>{product.description}</p>
          </div>

          {!isOwner && !isSold && (
            <div className="details-interaction-card">
              <div className="qty-selector">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={adding || buying}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={adding || buying}
                >
                  +
                </button>
              </div>
              <div className="details-buttons">
                <button 
                  onClick={handleAddToCart} 
                  className="btn-cart"
                  disabled={adding || buying}
                >
                  {adding ? (
                    <>
                      <span className="button-spinner"></span>
                      Adding...
                    </>
                  ) : (
                    <>
                      <svg className="cart-icon" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </button>
                <button 
                  onClick={handleBuyNow} 
                  className="btn-buy"
                  disabled={adding || buying}
                >
                  {buying ? (
                    <>
                      <span className="button-spinner"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg className="bolt-icon" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                      </svg>
                      Buy Now
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {isOwner && (
            <div className="owner-alert">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              You are the seller of this product.
            </div>
          )}

          {isSold && !isOwner && (
            <div className="sold-alert">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              This product is sold out.
            </div>
          )}
        </div>
      </div>
      
     
      <div className="related-section">
        <h2>You might also like</h2>
        <div className="related-products-grid">
       
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;