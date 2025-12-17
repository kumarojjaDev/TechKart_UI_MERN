import { useEffect, useState } from "react";
import { CartContext } from "./useCart.jsx";
import {
  getCartAPI,
  addToCartAPI,
  removeFromCartAPI,
  clearCartAPI,
  updateCartAPI,
} from "../services/api";

export function CartProvider({ userEmail, children }) {
  const [cartItems, setCartItems] = useState([]);

  /* ✅ Sync with DB when user logs in */
  useEffect(() => {
    console.log("CartProvider: userEmail changed to:", userEmail);
    if (userEmail) {
      // Fetch from DB
      getCartAPI(userEmail)
        .then((res) => {
          console.log("CartProvider: Fetched cart from DB:", res.data);
          setCartItems(res.data);
        })
        .catch((err) => console.error("Failed to load cart", err));
    } else {
      // Guest: No persistence (ephemeral session only) or Clear on logout
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCartItems([]);
    }
  }, [userEmail]);

  const addToCart = async (product) => {
    // Optimistic UI Update
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    // DB Call if logged in
    if (userEmail) {
      try {
        await addToCartAPI(userEmail, product);
      } catch (err) {
        console.error("Failed to sync add to cart", err);
      }
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    // Optimistic Update
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );

    if (userEmail) {
      try {
        await updateCartAPI(userEmail, productId, newQuantity);
      } catch (err) {
        console.error("Failed to sync update quantity", err);
      }
    }
  };

  const removeFromCart = async (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));

    if (userEmail) {
      try {
        await removeFromCartAPI(userEmail, id);
      } catch (err) {
        console.error("Failed to sync remove from cart", err);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);

    if (userEmail) {
      try {
        await clearCartAPI(userEmail);
      } catch (err) {
        console.error("Failed to sync clear cart", err);
      }
    }
  };

  const cartCount = cartItems.length;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
