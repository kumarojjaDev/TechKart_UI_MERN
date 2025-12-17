import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/useCart.jsx";
import CartPopup from "../Components/CartPopup.jsx";
import Loader from "../Components/Loader.jsx";
import { getProductsByCategory, getRecommendations } from "../services/api.js";
import logo from "../assets/logo.png";

export default function ProductDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        // Direct fetch or use api service
        const res = await fetch(`http://localhost:5000/api/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json();

        setProduct(data);
        setLoading(false);

        if (data.category) {
          setRelatedLoading(true);
          try {
            // 1. Fetch Related (Category)
            const relatedRes = await getProductsByCategory(encodeURIComponent(data.category));
            const relatedArray = relatedRes.data;
            setRelatedProducts(Array.isArray(relatedArray) ? relatedArray.filter((p) => p.id !== data.id) : []);

            // 2. Fetch AI Recommendations
            try {
              const aiRes = await getRecommendations(data.name);
              const aiData = aiRes.data;
              if (aiData.recommendations && Array.isArray(aiData.recommendations)) {
                const mappedAiRecs = aiData.recommendations.map(r => ({
                  ...r,
                  title: r.name,
                  images: r.image_url ? [r.image_url] : ['https://via.placeholder.com/150?text=No+Image'],
                  price: r.price || 0
                }));
                setAiRecommendations(mappedAiRecs.filter(p => p.id !== data.id));
              }
            } catch (aiErr) {
              console.error("AI fetch error", aiErr);
            }

          } catch (relErr) {
            console.error("Related fetch error", relErr);
            setRelatedProducts([]);
          } finally {
            setRelatedLoading(false);
          }
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product);
    setShowPopup(true);
  };

  const handleBuyNow = () => {
    if (!product) return;
    navigate("/checkout", { state: { buyNowItem: product } });
  };

  if (loading) return <div className="page"><Loader /></div>;
  if (!product) return <div className="page"><p className="text-center">Product not found</p></div>;

  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

  return (
    <div className="page product-detail-page">
      <div style={{ width: '100%', marginBottom: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          &larr; Back
        </button>
      </div>

      <div className="product-detail-image-wrapper">
        <img
          src={product.images?.[0] || logo}
          alt={product.title}
          className="product-detail-image"
          onError={(e) => { e.target.onerror = null; e.target.src = logo; }}
        />
      </div>

      <div className="product-detail-info">
        <h2>{product.title}</h2>

        <div style={{ margin: '1rem 0' }}>
          {product.discount > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.5rem' }}>
              <span style={{ textDecoration: 'line-through', color: '#94a3b8' }}>₹{product.price}</span>
              <span className="text-success" style={{ fontWeight: 'bold' }}>
                ₹{discountedPrice}
              </span>
              <span style={{ fontSize: '1rem', color: 'var(--error-color)', background: '#fee2e2', padding: '4px 8px', borderRadius: '6px' }}>
                {product.discount}% OFF
              </span>
            </div>
          ) : (
            <div style={{ fontWeight: 'bold', fontSize: '1.8rem', color: 'var(--primary-color)' }}>
              ₹{product.price}
            </div>
          )}
        </div>

        <p className="product-description">{product.description}</p>

        <div className="action-buttons" style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          {cartItems.find(item => item.id === product.id) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255, 255, 255, 0.05)', padding: '0.5rem', borderRadius: 'var(--radius-md)', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', border: '1px solid var(--glass-border)' }}>
              <button
                onClick={() => updateQuantity(product.id, cartItems.find(item => item.id === product.id).quantity - 1)}
                style={{ border: 'none', background: 'transparent', fontWeight: 'bold', fontSize: '1.5rem', cursor: 'pointer', padding: '0 1rem', color: 'var(--text-main)' }}
              >
                -
              </button>
              <span style={{ fontWeight: 'bold', fontSize: '1.2rem', minWidth: '20px', textAlign: 'center' }}>
                {cartItems.find(item => item.id === product.id).quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, cartItems.find(item => item.id === product.id).quantity + 1)}
                style={{ border: 'none', background: 'transparent', fontWeight: 'bold', fontSize: '1.5rem', cursor: 'pointer', padding: '0 1rem', color: 'var(--text-main)' }}
              >
                +
              </button>
            </div>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleAddToCart}
              style={{ padding: '0.8rem 2rem' }}
            >
              Add to Cart
            </button>
          )}
          <button
            className="btn btn-secondary"
            onClick={handleBuyNow}
            style={{ padding: '0.8rem 2rem' }}
          >
            Buy Now
          </button>
        </div>
      </div>

      <div className="related-products" style={{ width: '100%', marginTop: '4rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>You might also like</h3>

        {relatedLoading ? (
          <div style={{ padding: '2rem' }}><Loader size={40} /></div>
        ) : (
          <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {relatedProducts.slice(0, 4).map((p) => (
              <Link key={p.id} to={`/product/${p.id}`} className="product-card" style={{ textDecoration: 'none' }}>
                <img src={p.images?.[0] || logo} onError={(e) => { e.target.onerror = null; e.target.src = logo; }} style={{ width: '100%', height: '180px', objectFit: 'contain', background: 'white', borderRadius: '8px', marginBottom: '1rem' }} />
                <p style={{ margin: '0 0 0.5rem', fontWeight: 600, color: 'var(--text-main)' }}>{p.title}</p>
                <p style={{ margin: 0, color: 'var(--primary-color)', fontWeight: 700 }}>₹{p.price}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <CartPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        relatedProducts={aiRecommendations.length > 0 ? aiRecommendations : relatedProducts}
      />
    </div>
  );
}
