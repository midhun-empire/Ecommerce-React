import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ErrorBoundary from "./ErrorBoundry";
import Header from "./components/Header";
import Home from "./pages/Home";
import Sell from "./pages/Sell";  
import Login from "./pages/Login";
import Signup from "./pages/SignUp";
import Cart from "./pages/Cart";
import EditProduct from "./pages/EditProducts";
import ProductDetails from "./pages/ProductDetails";
import { ToastProvider } from "./context/ToastContext";
import Checkout from "./pages/Checkout";
import "./components/Toast.css";

function App() {
  const { user } = useSelector((state) => state.auth);

  return (
    <ErrorBoundary>
      <ToastProvider>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/" /> : <Login />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/" /> : <Signup />}
          />
          <Route
            path="/sell"
            element={user ? <Sell /> : <Navigate to="/login" />}
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/edit-product/:id" element={<EditProduct />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
