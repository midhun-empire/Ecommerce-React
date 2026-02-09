import { useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { updateProduct } from "../redux/slices/productsSlice";
import { useEffect, useState, useRef } from "react";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import axios from "axios";
import { useToast } from "../context/ToastContext";

const EditProduct = () => {
  const { id } = useParams();
  const { user, token } = useSelector((state) => state.auth);
  const { error, loading } = useSelector((state) => state.products);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [showCropModal, setShowCropModal] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState();
  const [croppedImageBlob, setCroppedImageBlob] = useState(null);
  const [croppedImageUrl, setCroppedImageUrl] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [productLoading, setProductLoading] = useState(true);
  const imgRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:3000/api/products/${id}`,
        );

        if (data.user._id !== user.id && data.user !== user.id) {
          toast.error("You are not authorized to edit this product");
          navigate("/");
          return;
        }

        reset({
          name: data.name,
          price: data.price,
          category: data.category,
          description: data.description,
          stock: data.stock,
        });

        setCurrentImage(data.image);
        setProductLoading(false);
      } catch (error) {
        console.error("Failed to fetch product:", error);
        toast.error("Failed to load product");
        navigate("/");
      }
    };

    if (user && token) {
      fetchProduct();
    } else {
      toast.error("Please login to edit products");
      navigate("/login");
    }
  }, [id, user, token, navigate, reset, toast]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error, toast]);

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop({ unit: "%", width: 70 }, 1, width, height),
      width,
      height,
    );
    setCrop(crop);
  };

  const onSelectFile = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please upload a valid image file");
        return;
      }

      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result?.toString() || "");
        setShowCropModal(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const getCroppedImage = async () => {
    if (!completedCrop || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const outputSize = 400;
    canvas.width = outputSize;
    canvas.height = outputSize;

    const cropWidth = completedCrop.width * scaleX;
    const cropHeight = completedCrop.height * scaleY;

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      cropWidth,
      cropHeight,
      0,
      0,
      outputSize,
      outputSize,
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setCroppedImageBlob(blob);
            setCroppedImageUrl(url);
            setShowCropModal(false);
            toast.success("Image cropped successfully!");
            resolve(blob);
          }
        },
        "image/jpeg",
        0.92,
      );
    });
  };

  const cancelCrop = () => {
    setShowCropModal(false);
    setImageSrc(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("price", data.price);
      formData.append("category", data.category);
      formData.append("description", data.description);
      formData.append("stock", data.stock || 1);

      if (croppedImageBlob) {
        formData.append("image", croppedImageBlob, "product-image.jpg");
      }

      await dispatch(updateProduct({ id, formData, token })).unwrap();

      toast.success("Product updated successfully! 🎉");

      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      console.error("Product update failed:", err);
    }
  };

  const resetImage = () => {
    setCroppedImageUrl(null);
    setCroppedImageBlob(null);
    toast.info("Image removed");
  };

  if (productLoading) {
    return <div className="loading">Loading product...</div>;
  }

  return (
    <>
      <div className="sell-page">
        <div className="sell-header">
          <h1 className="sell-main-title">Edit Your Product</h1>
          <p className="sell-subtitle">Update the details below</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="sell-form">
          <div className="form-section">
            <div className="section-header">
              <svg
                className="section-icon"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                  clipRule="evenodd"
                />
              </svg>
              <h2 className="section-title">Product Image</h2>
            </div>

            <div className="image-upload-container">
              <div className="upload-area">
                <input
                  type="file"
                  accept="image/*"
                  onChange={onSelectFile}
                  id="file-upload"
                  className="file-input-hidden"
                />
                <label htmlFor="file-upload" className="upload-label">
                  {croppedImageUrl ? (
                    <div className="image-preview-wrapper">
                      <img
                        src={croppedImageUrl}
                        alt="Product preview"
                        className="uploaded-image"
                      />
                      <div className="image-overlay">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            resetImage();
                          }}
                          className="overlay-button change-btn"
                        >
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                          Change Image
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            resetImage();
                          }}
                          className="overlay-button delete-btn"
                        >
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : currentImage ? (
                    <div className="image-preview-wrapper">
                      <img
                        src={currentImage}
                        alt="Current product"
                        className="uploaded-image"
                      />
                      <div className="image-overlay">
                        <button
                          type="button"
                          onClick={(e) => e.preventDefault()}
                          className="overlay-button change-btn"
                        >
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                          Change Image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <svg
                        className="upload-icon"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <p className="upload-text">Click to upload new image</p>
                      <p className="upload-subtext">
                        Leave unchanged to keep current image
                      </p>
                    </div>
                  )}
                </label>
              </div>
              <div className="image-tips">
                <h4 className="tips-title">📸 Photo Tips</h4>
                <ul className="tips-list">
                  <li>Upload new image or keep existing</li>
                  <li>Square format • 400x400px • Max 5MB</li>
                  <li>High quality images attract more buyers</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-header">
              <svg
                className="section-icon"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                  clipRule="evenodd"
                />
              </svg>
              <h2 className="section-title">Product Details</h2>
            </div>

            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label">
                  Product Name <span className="required">*</span>
                </label>
                <input
                  {...register("name", {
                    required: "Product name is required",
                  })}
                  placeholder="e.g. iPhone 14 Pro Max 256GB"
                  className={`form-input ${errors.name ? "input-error" : ""}`}
                />
                {errors.name && (
                  <span className="error-text">{errors.name.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Price <span className="required">*</span>
                </label>
                <div className="input-with-prefix">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    {...register("price", {
                      required: "Price is required",
                      min: { value: 0.01, message: "Price must be positive" },
                    })}
                    placeholder="199.99"
                    className={`form-input with-prefix ${errors.price ? "input-error" : ""}`}
                  />
                </div>
                {errors.price && (
                  <span className="error-text">{errors.price.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Category <span className="required">*</span>
                </label>
                <select
                  {...register("category", {
                    required: "Category is required",
                  })}
                  className={`form-select ${errors.category ? "input-error" : ""}`}
                >
                  <option value="">Select category</option>
                  <option value="Electronics">📱 Electronics</option>
                  <option value="Vehicles">🚗 Vehicles</option>
                  <option value="Furniture">🛋️ Furniture</option>
                  <option value="Clothing">👕 Clothing</option>
                  <option value="Mobile Phones">📱 Mobile Phones</option>
                </select>
                {errors.category && (
                  <span className="error-text">{errors.category.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Stock Quantity</label>
                <input
                  type="number"
                  {...register("stock")}
                  placeholder="1"
                  className="form-input"
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">
                  Description <span className="required">*</span>
                </label>
                <textarea
                  rows="5"
                  {...register("description", {
                    required: "Description is required",
                    minLength: {
                      value: 20,
                      message: "Description must be at least 20 characters",
                    },
                  })}
                  placeholder="Describe your product in detail..."
                  className={`form-textarea ${errors.description ? "input-error" : ""}`}
                />
                {errors.description && (
                  <span className="error-text">
                    {errors.description.message}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="btn btn-secondary-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary-gradient"
            >
              {loading ? (
                <>
                  <svg className="spinner" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Updating...
                </>
              ) : (
                <>
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Update Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Crop Modal */}
      {showCropModal && (
        <div className="crop-modal-overlay">
          <div className="crop-modal">
            <div className="crop-modal-header">
              <h2 className="crop-modal-title">Crop Your Product Image</h2>
              <button onClick={cancelCrop} className="crop-modal-close">
                ×
              </button>
            </div>
            <div className="crop-modal-body">
              <p className="crop-instructions">
                Adjust the crop area to focus on your product. The image will be
                saved as 400x400px.
              </p>
              <div className="crop-wrapper">
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                >
                  <img
                    ref={imgRef}
                    src={imageSrc}
                    alt="Crop preview"
                    onLoad={onImageLoad}
                    className="crop-image"
                  />
                </ReactCrop>
              </div>
            </div>
            <div className="crop-modal-footer">
              <button
                onClick={cancelCrop}
                className="btn btn-secondary-outline"
              >
                Cancel
              </button>
              <button
                onClick={getCroppedImage}
                className="btn btn-primary-gradient"
              >
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Apply & Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditProduct;
