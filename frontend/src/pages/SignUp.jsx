import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { register as registerUser, clearError } from "../redux/slices/authSlice";
import { useToast } from "../context/ToastContext";

const Register = () => {

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,  
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error, toast]);

  const onSubmit = async (data) => {
    try {
      const { confirmPassword, ...userData } = data;
      await dispatch(registerUser(userData)).unwrap();
      toast.success("Account created successfully! Welcome to OLX 🎉");
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      console.error("Registration failed:", err);
     
    }
  };

  return (
    <div className="login-page">
      <div className="login-container signup-container">
      
        <div className="login-branding">
          <div className="branding-content">
            <img
              src="https://statics.olx.in/external/base/img/olxLogo/olx_logo_2025.svg"
              alt="OLX"
              className="branding-logo"
            />
            <h1 className="branding-title">Join OLX Today!</h1>
            <p className="branding-subtitle">
              Create your account and start your journey to buy and sell anything
            </p>
            <div className="branding-features">
              <div className="feature-item">
                <span className="feature-icon">🚀</span>
                <span>Quick & easy registration</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">💰</span>
                <span>Start selling immediately</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🔒</span>
                <span>Safe & secure platform</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">📱</span>
                <span>Access from anywhere</span>
              </div>
            </div>
          </div>
        </div>

       
        <div className="login-form-section">
          <div className="login-form-wrapper">
            <h2 className="form-title">Create Account</h2>
            <p className="form-subtitle">Fill in your details to get started</p>

            <form onSubmit={handleSubmit(onSubmit)} className="login-form signup-form">
           
              <div className="form-group">
                <label className="form-label">
                  Full Name
                  <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <svg className="input-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <input
                    type="text"
                    {...register("name", {
                      required: "Name is required",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters",
                      },
                      pattern: {
                        value: /^[a-zA-Z\s]+$/,
                        message: "Name should only contain letters",
                      },
                    })}
                    placeholder="John Doe"
                    className={`form-input input-with-padding ${errors.name ? "input-error" : ""}`}
                    disabled={loading}
                  />
                </div>
                {errors.name && (
                  <span className="error">{errors.name.message}</span>
                )}
              </div>

            
              <div className="form-group">
                <label className="form-label">
                  Email Address
                  <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <svg className="input-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  <input
                    type="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                    placeholder="your@email.com"
                    className={`form-input input-with-padding ${errors.email ? "input-error" : ""}`}
                    disabled={loading}
                  />
                </div>
                {errors.email && (
                  <span className="error">{errors.email.message}</span>
                )}
              </div>

              
              <div className="form-group">
                <label className="form-label">
                  Password
                  <span className="required-star">*</span>
                </label>
                <div className="password-input-wrapper">
                  <div className="input-with-icon">
                    <svg className="input-icon" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    <input
                      type={showPassword ? "text" : "password"}
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                        pattern: {
                          value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                          message: "Password must contain uppercase, lowercase, and number",
                        },
                      })}
                      placeholder="••••••••"
                      className={`form-input input-with-padding ${errors.password ? "input-error" : ""}`}
                      disabled={loading}
                    />
                  </div>
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                        <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <span className="error">{errors.password.message}</span>
                )}
                <div className="password-strength">
                  <small>Must contain uppercase, lowercase, and number</small>
                </div>
              </div>

            
              <div className="form-group">
                <label className="form-label">
                  Confirm Password
                  <span className="required-star">*</span>
                </label>
                <div className="password-input-wrapper">
                  <div className="input-with-icon">
                    <svg className="input-icon" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (value) =>
                          value === password || "Passwords do not match",
                      })}
                      placeholder="••••••••"
                      className={`form-input input-with-padding ${errors.confirmPassword ? "input-error" : ""}`}
                      disabled={loading}
                    />
                  </div>
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                        <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="error">{errors.confirmPassword.message}</span>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-login"
              >
                {loading ? (
                  <span className="loading-content">
                    <svg className="spinner" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  "Create Account"
                )}
              </button>

              <div className="form-footer">
                <p className="signup-link">
                  Already have an account?{" "}
                  <Link to="/login">Sign in</Link>
                </p>
              </div>

              <div className="terms-notice">
                <p>
                  By signing up, you agree to our{" "}
                  <a href="#" className="terms-link">Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" className="terms-link">Privacy Policy</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;