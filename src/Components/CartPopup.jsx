import React from 'react';
import { useNavigate } from 'react-router-dom';

import { useCart } from '../context/useCart.jsx';
import logo from "../assets/logo.png";

import { createPortal } from 'react-dom';

const CartPopup = ({ isOpen, onClose, relatedProducts }) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [addedItems, setAddedItems] = React.useState({});

    if (!isOpen) return null;

    const handleAdd = (e, product) => {
        e.stopPropagation();
        addToCart(product);
        setAddedItems(prev => ({ ...prev, [product.id]: true }));
    };

    return createPortal(
        <div className="cart-popup-overlay" onClick={onClose}>
            <div className="cart-popup" onClick={(e) => e.stopPropagation()}>
                <div className="cart-popup-header">
                    <h3>✅ Added to Cart</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <div className="cart-popup-content">
                    <h4>You might also like:</h4>
                    <div className="popup-related-grid">
                        {relatedProducts.slice(0, 3).map((p) => {
                            const isAdded = addedItems[p.id];
                            return (
                                <div key={p.id} className="popup-related-item">
                                    <div onClick={() => {
                                        navigate(`/product/${p.id}`);
                                        onClose();
                                    }} style={{ cursor: 'pointer' }}>
                                        <img src={p.images?.[0] || p.image_url || logo} alt={p.title} onError={(e) => { e.target.onerror = null; e.target.src = logo; }} />
                                        <p>{p.title}</p>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontWeight: 'bold' }}>₹{p.price || 0}</span>
                                        <button
                                            className={`btn btn-sm ${isAdded ? 'btn-success' : 'btn-outline-primary'}`}
                                            style={{ padding: '2px 8px', fontSize: '0.8rem' }}
                                            onClick={(e) => handleAdd(e, p)}
                                            disabled={isAdded}
                                        >
                                            {isAdded ? 'Added' : 'Add'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="cart-popup-footer">
                    <button className="btn btn-primary btn-block" onClick={() => navigate('/cart')} style={{ width: '100%' }}>
                        Go to Cart
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CartPopup;
