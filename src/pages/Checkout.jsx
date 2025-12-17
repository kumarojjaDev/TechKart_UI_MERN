import { useState, useEffect } from "react";
import { useCart } from "../context/useCart";
import { createOrder } from "../services/api";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

export default function Checkout() {
    const { cartItems, clearCart } = useCart();
    const [address, setAddress] = useState({ street: "", city: "", zip: "", country: "" });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Determine items to checkout: either from "Buy Now" (state) or "Cart"
    const buyNowItem = location.state?.buyNowItem;
    const checkoutItems = buyNowItem ? [{ ...buyNowItem, quantity: 1 }] : cartItems;

    const totalPrice = checkoutItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const orderData = {
            orderItems: checkoutItems,
            shippingAddress: address,
            paymentMethod: "COD",
            totalPrice
        };

        try {
            await createOrder(orderData);
            // Only clear cart if this was a standard cart checkout
            if (!buyNowItem) {
                clearCart();
            }
            navigate("/order-success");
        } catch (err) {
            console.error(err);
            alert("Failed to place order");
        } finally {
            setLoading(false);
        }
    };

    if (checkoutItems.length === 0) return <div className="page"><p className="text-center">No items to checkout</p></div>;

    return (
        <div className="page checkout-page">
            <h2 style={{ marginBottom: '2rem' }}>Checkout</h2>
            <div className="checkout-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>

                <div className="order-summary-box" style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', boxShadow: '0 4px 6px rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', color: 'var(--text-main)' }}>
                    <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Order Summary {buyNowItem && "(Direct Buy)"}</h3>

                    <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                        {checkoutItems.map(item => (
                            <div key={item.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                                <img src={item.images?.[0] || logo} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} alt="" onError={(e) => { e.target.onerror = null; e.target.src = logo; }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '500', fontSize: '0.9rem' }}>{item.title}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>qty: {item.quantity}</div>
                                </div>
                                <div style={{ fontWeight: 'bold' }}>₹ {item.price * item.quantity}</div>
                            </div>
                        ))}
                    </div>

                    <hr style={{ margin: '1rem 0', border: 'none', borderTop: '1px solid #eee' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                        <span>Total to Pay</span>
                        <span>₹ {totalPrice}</span>
                    </div>
                </div>

                <div className="shipping-form-box">
                    <h3 style={{ marginBottom: '1.5rem' }}>Shipping Details</h3>
                    <form onSubmit={handleSubmit} className="form" style={{ maxWidth: '100%', margin: 0 }}>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <div>
                                <label className="form-label">Street Address</label>
                                <input className="form-input" placeholder="123 Main St" required value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">City</label>
                                    <input className="form-input" placeholder="City" required value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">ZIP Code</label>
                                    <input className="form-input" placeholder="ZIP" required value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="form-label">Country</label>
                                <input className="form-input" placeholder="Country" required value={address.country} onChange={e => setAddress({ ...address, country: e.target.value })} />
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                            <label className="form-label">Payment Method</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input type="radio" checked readOnly />
                                <span>Cash on Delivery (COD)</span>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.1rem' }} disabled={loading}>
                            {loading ? "Processing Order..." : `Place Order • ₹${totalPrice}`}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
