import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { setActiveCategory } from "../redux/slices/categoriesSlice";
import { setSearchQuery } from "../redux/slices/productsSlice";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "../context/ToastContext";

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const { activeCategory } = useSelector((state) => state.categories);
  const { items } = useSelector((state) => state.cart);
  const { searchQuery } = useSelector((state) => state.products);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [showMenu, setShowMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "");

  const cartItemsCount = items?.reduce((total, item) => total + item.quantity, 0) || 0;

  const handleLogout = () => {
    setShowMenu(false);
    setMobileMenuOpen(false);
    dispatch(logout());
    toast.success("Logged out successfully! 👋");
    setTimeout(() => navigate("/"), 1000);  
  };


  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!localSearchQuery.trim()) {
      toast.info("Please enter a search term");
      return;
    }

    dispatch(setSearchQuery(localSearchQuery.trim()));
 
    navigate("/");
    

    toast.success(`Searching for "${localSearchQuery.trim()}"...`);
  };

  const handleSearchInputChange = (e) => {
    setLocalSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setLocalSearchQuery("");
    dispatch(setSearchQuery(""));
    navigate("/");
  };

  return (
    <header className="header">
      <div className="container">
   
        <div className="header-top">
          <Link to="/" className="logo" onClick={clearSearch}>
            <img
              src="https://statics.olx.in/external/base/img/olxLogo/olx_logo_2025.svg"
              alt="OLX"
            />
          </Link>

          <form onSubmit={handleSearch} className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="Search products..."
              value={localSearchQuery}
              onChange={handleSearchInputChange}
            />
            {localSearchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
            <button type="submit" className="btn btn-primary btn-search">
              <svg className="search-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
              <span className="search-text">Search</span>
            </button>
          </form>

          <div className="header-actions">
            {user ? (
              <>
                <div className="user-menu">
                  <button
                    className="user-button"
                    onClick={() => setShowMenu(!showMenu)}
                  >
                    <svg className="user-icon" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    <span className="user-name">{user.name}</span>
                    <svg className="dropdown-arrow" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {showMenu && (
                    <>
                      <div className="dropdown-overlay" onClick={() => setShowMenu(false)} />
                      <div className="user-dropdown">
                        <div className="dropdown-header">
                          <div className="dropdown-user-info">
                            <div className="dropdown-avatar">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="dropdown-name">{user.name}</div>
                              <div className="dropdown-email">{user.email}</div>
                            </div>
                          </div>
                        </div>
                        <div className="dropdown-divider" />
                        <button onClick={handleLogout} className="dropdown-item">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                          </svg>
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <Link to="/cart" className="btn btn-cart-header">
                  <svg className="cart-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                  </svg>
                  <span className="cart-text">Cart</span>
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </Link>

                <Link to="/sell" className="btn btn-sell">
                  <svg className="sell-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  <span>SELL</span>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-login">
                  Login
                </Link>
                <Link to="/sell" className="btn btn-sell">
                  <svg className="sell-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  <span>SELL</span>
                </Link>
              </>
            )}

         
            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

     
        {mobileMenuOpen && (
          <>
            <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
            <div className="mobile-menu">
              {user ? (
                <>
                  <div className="mobile-user-info">
                    <div className="mobile-avatar">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="mobile-user-name">{user.name}</div>
                      <div className="mobile-user-email">{user.email}</div>
                    </div>
                  </div>
                  <div className="mobile-divider" />
                  <Link
                    to="/cart"
                    className="mobile-menu-item"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                    </svg>
                    Cart {cartItemsCount > 0 && `(${cartItemsCount})`}
                  </Link>
                  <Link
                    to="/sell"
                    className="mobile-menu-item"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Sell Product
                  </Link>
                  <button onClick={handleLogout} className="mobile-menu-item">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                    </svg>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="mobile-menu-item"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 102 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Login
                  </Link>
                  <Link
                    to="/sell"
                    className="mobile-menu-item"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Sell Product
                  </Link>
                </>
              )}
            </div>
          </>
        )}

  
        <div className="category-tabs">
          {["all", "Electronics", "Vehicles", "Furniture", "Mobile Phones"].map(
            (cat) => (
              <button
                key={cat}
                className={`tab-btn ${activeCategory === cat ? "active" : ""}`}
                onClick={() => {
                  dispatch(setActiveCategory(cat));
                  if (localSearchQuery) {
                    setLocalSearchQuery("");
                    dispatch(setSearchQuery(""));
                  }
                }}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;