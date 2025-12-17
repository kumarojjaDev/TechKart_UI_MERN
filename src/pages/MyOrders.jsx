import { useEffect, useState } from "react";
import { getMyOrders } from "../services/api";
import Loader from "../Components/Loader";
import logo from "../assets/logo.png";

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchOrders() {
            try {
                const res = await getMyOrders();
                setOrders(res.data);
            } catch (err) {
                console.error("Failed to fetch orders", err);
            } finally {
                setLoading(false);
            }
        }
        fetchOrders();
    }, []);

    if (loading) return <div className="page"><Loader /></div>;

    return (
        <div className="page my-orders">
            <h2>My Orders</h2>
            {orders.length === 0 ? (
                <div className="text-center" style={{ padding: '4rem' }}>
                    <p className="text-muted" style={{ fontSize: '1.2rem' }}>You have no orders yet.</p>
                </div>
            ) : (
                <div className="orders-list" style={{ display: 'grid', gap: '2rem' }}>
                    {orders.map(order => (
                        <div key={order.id} style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: 'var(--radius-lg)',
                            padding: '1.5rem',
                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)',
                            border: '1px solid var(--glass-border)',
                            color: 'var(--text-main)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem', marginRight: '1rem' }}>Order #{order.id}</span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                                </div>
                                <span style={{
                                    padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600,
                                    background: order.status === 'completed' ? '#dcfce7' : order.status === 'pending' ? '#fef9c3' : '#e2e8f0',
                                    color: order.status === 'completed' ? '#166534' : order.status === 'pending' ? '#854d0e' : '#334155'
                                }}>
                                    {order.status.toUpperCase()}
                                </span>
                            </div>

                            <div className="order-items" style={{ display: 'grid', gap: '1rem' }}>
                                {activeItems(order.items).map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                        <div style={{ width: '60px', height: '60px', background: 'white', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
                                            <img src={item.image || item.images?.[0] || logo} alt={item.title} onError={(e) => { e.target.onerror = null; e.target.src = logo; }} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ margin: '0 0 0.25rem', fontWeight: 500 }}>{item.title}</p>
                                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                {item.quantity} x ₹{item.price}
                                            </p>
                                        </div>
                                        <div style={{ fontWeight: 600 }}>
                                            ₹{item.quantity * item.price}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Total Amount:</span>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{order.totalAmount}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function activeItems(items) {
    if (Array.isArray(items)) return items;
    return [];
}
