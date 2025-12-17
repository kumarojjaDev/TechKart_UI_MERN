import "./App.css";
import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./Components/Navbar";
import { CartProvider } from "./context/CartContext";

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./pages/AdminDashboard";
import Register from "./pages/Register";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );
  const [userEmail, setUserEmail] = useState(
    localStorage.getItem("userEmail") || ""
  );

  const handleLogin = (email) => {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userEmail", email);
    setIsLoggedIn(true);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setUserEmail("");
  };

  return (
    <CartProvider userEmail={isLoggedIn ? userEmail : ""}>
      {isLoggedIn && <Navbar onLogout={handleLogout} />}

      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        {/* Register */}
        <Route path="/register" element={<Register />} />

        {/* Forgot Password */}
        <Route path="/forgot-password" element={<ForgotPassword />} />


        {/* Home */}
        <Route
          path="/"
          element={isLoggedIn ? <Home /> : <Navigate to="/login" replace />}
        />

        {/* Product Details */}
        <Route
          path="/product/:id"
          element={
            isLoggedIn ? <ProductDetails /> : <Navigate to="/login" replace />
          }
        />

        {/* Cart */}
        <Route
          path="/cart"
          element={isLoggedIn ? <Cart /> : <Navigate to="/login" replace />}
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={isLoggedIn ? <Profile /> : <Navigate to="/login" replace />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={isLoggedIn ? <AdminDashboard /> : <Navigate to="/login" replace />}
        />

        {/* Order Routes */}
        <Route
          path="/checkout"
          element={isLoggedIn ? <Checkout /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/order-success"
          element={isLoggedIn ? <OrderSuccess /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/my-orders"
          element={isLoggedIn ? <MyOrders /> : <Navigate to="/login" replace />}
        />

        {/* Catch all */}
        <Route
          path="*"
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </CartProvider>
  );
}

export default App;
