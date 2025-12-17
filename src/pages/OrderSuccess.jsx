import { Link } from "react-router-dom";

export default function OrderSuccess() {
    return (
        <div className="page" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            textAlign: 'center'
        }}>
            <div style={{
                fontSize: '5rem',
                color: 'var(--success-color)',
                marginBottom: '1rem',
                animation: 'pulse-glow 2s infinite'
            }}>
                ✅
            </div>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Order Placed!</h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '3rem' }}>
                Thank you for shopping with TechKart. Your order is being processed.
            </p>

            <div style={{ display: 'flex', gap: '1rem' }}>
                <Link to="/my-orders" className="btn btn-secondary" style={{ padding: '1rem 2rem' }}>
                    View My Orders
                </Link>
                <Link to="/" className="btn btn-primary" style={{ padding: '1rem 2rem' }}>
                    Continue Shopping
                </Link>
            </div>
        </div>
    );
}
