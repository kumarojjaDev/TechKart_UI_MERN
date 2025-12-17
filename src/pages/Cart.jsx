import { useCart } from "../context/useCart";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/logo.png";

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const navigate = useNavigate();

  const totalAmount = cartItems.reduce(
    (total, item) => total + (item.price * (1 - item.discount / 100)) * item.quantity,
    0
  );

  const savedAmount = cartItems.reduce(
    (total, item) => total + (item.price * (item.discount / 100)) * item.quantity, 0
  );

  return (
    <div className="page">
      <h2>Your Cart</h2>

      {cartItems.length === 0 ? (
        <div className="text-center" style={{ padding: '3rem' }}>
          <p className="text-muted" style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

          <div className="cart-list">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.images?.[0] || logo}
                  alt={item.title}
                  className="cart-item-image"
                  onError={(e) => { e.target.onerror = null; e.target.src = logo; }}
                />
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-main)' }}>{item.title}</h4>
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    Price: <span style={{ textDecoration: 'line-through', fontSize: '0.9em' }}>₹{item.price}</span>
                    <span className="text-success" style={{ fontWeight: 'bold', marginLeft: '0.5rem' }}>
                      ₹{Math.round(item.price * (1 - item.discount / 100))}
                    </span>
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '0 1rem' }}>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    style={{ border: 'none', background: '#f1f5f9', borderRadius: '4px', width: '30px', height: '30px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    -
                  </button>
                  <span style={{ fontWeight: 'bold' }}>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    style={{ border: 'none', background: '#f1f5f9', borderRadius: '4px', width: '30px', height: '30px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="btn"
                  style={{ color: 'var(--error-color)', background: '#fee2e2', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                >
                  Remove
                </button>
              </div>
            ))}

            <button
              onClick={clearCart}
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-start', marginTop: '1rem', border: 'none', color: 'var(--error-color)' }}
            >
              Clear Cart
            </button>
          </div>

          <div className="cart-summary">
            <h3 style={{ marginTop: 0 }}>Order Summary</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span>Subtotal ({cartItems.length} items):</span>
              <span>₹{Math.round(totalAmount + savedAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--success-color)' }}>
              <span>Discount:</span>
              <span>- ₹{Math.round(savedAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontWeight: 'bold', fontSize: '1.2rem', borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
              <span>Total:</span>
              <span>₹{Math.round(totalAmount)}</span>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="btn btn-primary"
              style={{ width: '100%', padding: '1rem' }}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
