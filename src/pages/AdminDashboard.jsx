import { useEffect, useState } from "react";
import { getUsers, deleteUser, getStats, deleteProduct, createProduct, updateProduct, getAllOrders, updateOrderStatus } from "../services/api";
import { getProducts } from "../services/api";
import { useNavigate } from "react-router-dom";
import Loader from "../Components/Loader";
import logo from "../assets/logo.png";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // New Product Form State
    const [newProduct, setNewProduct] = useState({
        name: "", price: "", discount: "", category: "", brand: "", description: "", image_url: ""
    });
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'overview') {
                const res = await getStats();
                setStats(res.data);
            } else if (activeTab === 'users') {
                const res = await getUsers();
                setUsers(res.data);
            } else if (activeTab === 'products') {
                const res = await getProducts();
                setProducts(res.data);
            } else if (activeTab === 'orders') {
                const res = await getAllOrders();
                setOrders(res.data);
            }
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401 || err.response?.status === 403) navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Delete this user?")) return;
        try {
            await deleteUser(id);
            setMessage("User deleted");
            loadData();
        } catch (err) { setError("Failed to delete user"); }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Delete this product?")) return;
        try {
            await deleteProduct(id);
            setMessage("Product deleted");
            loadData();
        } catch (err) { setError("Failed to delete product"); }
    };

    const handleCreateOrUpdateProduct = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateProduct(editingId, newProduct);
                setMessage("Product updated successfully");
            } else {
                await createProduct(newProduct);
                setMessage("Product created successfully");
            }
            setShowAddProduct(false);
            setEditingId(null);
            setNewProduct({ name: "", price: "", discount: "", category: "", brand: "", description: "", image_url: "" });
            loadData();
        } catch (err) { setError("Failed to save product"); }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await updateOrderStatus(id, status);
            setMessage(`Order #${id} marked as ${status}`);
            loadData();
        } catch (err) { setError("Failed to update status"); }
    };

    const startEdit = (p) => {
        setNewProduct({
            name: p.name || p.title,
            price: p.price,
            discount: p.discount || 0,
            category: p.category,
            brand: p.brand,
            description: p.description,
            image_url: p.image_url || (p.images && p.images[0]) || ""
        });
        setEditingId(p.id);
        setShowAddProduct(true);
    };

    // Styling helpers
    const cardStyle = {
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        borderRadius: 'var(--radius-md)',
        padding: '1.5rem',
        boxShadow: 'var(--glass-shadow)',
        border: '1px solid var(--glass-border)',
        color: 'var(--text-main)'
    };

    return (
        <div className="page admin-dashboard">
            <h2 style={{ marginBottom: '2rem' }}>Admin Dashboard</h2>

            {message && <div style={{ padding: '10px', background: '#dcfce7', color: '#166534', marginBottom: '1rem', borderRadius: '8px' }}>{message}</div>}
            {error && <div style={{ padding: '10px', background: '#fee2e2', color: '#991b1b', marginBottom: '1rem', borderRadius: '8px' }}>{error}</div>}

            <div className="tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                {['overview', 'users', 'products', 'orders'].map(tab => (
                    <button
                        key={tab}
                        className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab(tab)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {loading ? <Loader /> : (
                <div className="tab-content">
                    {activeTab === 'overview' && stats && (
                        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                            <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', color: 'white' }}>
                                <h3>Total Users</h3>
                                <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '1rem 0' }}>{stats.users}</p>
                            </div>
                            <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', color: 'white' }}>
                                <h3>Total Products</h3>
                                <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '1rem 0' }}>{stats.products}</p>
                            </div>
                            <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', color: 'white' }}>
                                <h3>Total Orders</h3>
                                <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '1rem 0' }}>{stats.orders}</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div style={cardStyle}>
                            <h3 style={{ marginBottom: '1.5rem' }}>User Management</h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                                    <thead style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)' }}>
                                        <tr>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Email</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Role</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Cart Items</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                                <td style={{ padding: '1rem' }}>{u.email}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        background: u.role === 'admin' ? '#fee2e2' : '#e0f2fe',
                                                        color: u.role === 'admin' ? '#991b1b' : '#075985',
                                                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold'
                                                    }}>
                                                        {u.role.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem' }}>{u.cart ? (Array.isArray(u.cart) ? u.cart.length : JSON.parse(u.cart)?.length || 0) : 0} items</td>
                                                <td style={{ padding: '1rem' }}>
                                                    {u.role !== 'admin' && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u.id)}
                                                            className="btn"
                                                            style={{ background: '#fee2e2', color: '#991b1b', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'products' && (
                        <div style={cardStyle}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h3>Products</h3>
                                <button className="btn btn-primary" onClick={() => {
                                    setShowAddProduct(!showAddProduct);
                                    setEditingId(null);
                                    setNewProduct({ name: "", price: "", discount: "", category: "", brand: "", description: "", image_url: "" });
                                }}>
                                    {showAddProduct ? 'Cancel' : '+ Add Product'}
                                </button>
                            </div>

                            {showAddProduct && (
                                <form onSubmit={handleCreateOrUpdateProduct} style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                    <h4 style={{ marginTop: 0, marginBottom: '1.5rem' }}>{editingId ? 'Edit Product' : 'New Product'}</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                        <input className="form-input" placeholder="Name" required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                                        <input className="form-input" placeholder="Price" type="number" required value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} />
                                        <input className="form-input" placeholder="Discount %" type="number" min="0" max="100" value={newProduct.discount} onChange={e => setNewProduct({ ...newProduct, discount: e.target.value })} />
                                        <input className="form-input" placeholder="Category" required value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} />
                                        <input className="form-input" placeholder="Brand" required value={newProduct.brand} onChange={e => setNewProduct({ ...newProduct, brand: e.target.value })} />
                                        <input className="form-input" placeholder="Image URL" required value={newProduct.image_url} onChange={e => setNewProduct({ ...newProduct, image_url: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                                        <textarea className="form-input" placeholder="Description" required value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} style={{ gridColumn: '1 / -1', minHeight: '100px' }} />
                                    </div>
                                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>{editingId ? 'Update Product' : 'Create Product'}</button>
                                </form>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                                {products.map(p => (
                                    <div key={p.id} style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', padding: '1rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-main)' }}>
                                        <img src={p.images?.[0] || logo} alt={p.title} onError={(e) => { e.target.onerror = null; e.target.src = logo; }} style={{ width: '100%', height: '150px', objectFit: 'contain', marginBottom: '1rem' }} />
                                        <h4 style={{ fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</h4>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0.5rem 0', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                                            <span>₹{p.price}</span>
                                            {p.discount > 0 && <span style={{ color: 'var(--error-color)' }}>-{p.discount}%</span>}
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                            <button className="btn btn-secondary" onClick={() => startEdit(p)} style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem' }}>Edit</button>
                                            <button className="btn" onClick={() => handleDeleteProduct(p.id)} style={{ flex: 1, background: '#fee2e2', color: '#991b1b', fontSize: '0.8rem', padding: '0.5rem', border: 'none', borderRadius: '6px' }}>Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div style={cardStyle}>
                            <h3>Order Management</h3>
                            <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                                    <thead style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)' }}>
                                        <tr>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Order ID</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>User / Date</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Amount</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                                            <th style={{ padding: '1rem', textAlign: 'left' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map(o => (
                                            <tr key={o.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>#{o.id}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <div>{o.User?.email}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{new Date(o.createdAt).toLocaleDateString()}</div>
                                                </td>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>₹{o.totalAmount}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 500,
                                                        background: o.status === 'completed' ? '#dcfce7' : o.status === 'pending' ? '#fef9c3' : '#e2e8f0',
                                                        color: o.status === 'completed' ? '#166534' : o.status === 'pending' ? '#854d0e' : '#1e293b'
                                                    }}>
                                                        {o.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <select
                                                        onChange={(e) => handleStatusUpdate(o.id, e.target.value)}
                                                        className="form-input"
                                                        value=""
                                                        style={{ padding: '0.4rem', fontSize: '0.9rem', width: 'auto' }}
                                                    >
                                                        <option value="" disabled>Update Status</option>
                                                        <option value="pending">Pending</option>
                                                        <option value="processing">Processing</option>
                                                        <option value="shipped">Shipped</option>
                                                        <option value="completed">Completed</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
