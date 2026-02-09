import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { deleteProduct } from "../redux/slices/productsSlice";
import { useState } from "react";

const ProductCard = ({ product }) => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = user && product.user && (
    product.user._id === user.id || 
    product.user === user.id
  );

  const handleCardClick = () => {
    navigate(`/product/${product._id}`);
  };

  const handleEdit = (e) => {
    e.stopPropagation(); 
    navigate(`/edit-product/${product._id}`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation(); 
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteProduct({ id: product._id, token })).unwrap();
      setShowDeleteModal(false);
    } catch (error) {
      console.error("Delete failed:", error);
      alert(error || "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="product-card" onClick={handleCardClick}>
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
        />
        <div className="product-info">
          <h3 className="product-title">{product.name}</h3>
          <p className="product-price">₹{product.price.toFixed(2)}</p>
          <p className="product-category">{product.category}</p>
          
         
          {isOwner && (
            <div className="product-actions" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={handleEdit}
                className="btn-edit"
              >
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                Edit
              </button>
              <button 
                onClick={handleDeleteClick}
                className="btn-delete"
              >
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

   
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Delete Product</h3>
            <p className="modal-text">
              Are you sure you want to delete "{product.name}"? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary-outline"
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="btn btn-danger"
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;