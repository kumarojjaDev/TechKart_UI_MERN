import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProducts, getProductsByCategory, getRecommendations } from "../services/api";
import { useCart } from "../context/useCart";
import CartPopup from "../Components/CartPopup";
import Loader from "../Components/Loader";
import logo from "../assets/logo.png";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { addToCart, cartItems, updateQuantity } = useCart();
  const navigate = useNavigate();

  // Popup State
  const [showPopup, setShowPopup] = useState(false);
  const [popupRecommendations, setPopupRecommendations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("phone");
  const [addingId, setAddingId] = useState(null);

  const categories = ["All", "phone", "home_appliance", "medical_equipment", "electrical_device"];

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        let res;
        if (selectedCategory === "All") {
          res = await getProducts();
        } else {
          res = await getProductsByCategory(selectedCategory);
        }
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [selectedCategory]);

  /* Toast State */
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleAddToCart = async (product) => {
    // Fetch recommendations for the popup
    setAddingId(product.id);
    addToCart(product);
    showToast(`${product.title} added to cart!`);

    setPopupRecommendations([]); // Clear previous
    try {
      const aiRes = await getRecommendations(product.title);
      const aiData = aiRes.data;

      if (aiData.recommendations && Array.isArray(aiData.recommendations)) {
        const mappedAiRecs = aiData.recommendations.map(r => ({
          ...r,
          title: r.name,
          images: r.image_url ? [r.image_url] : ['https://via.placeholder.com/150?text=No+Image'],
          price: r.price || 0
        }));
        // Filter out the added product itself if returned
        setPopupRecommendations(mappedAiRecs.filter(p => p.id !== product.id));
        setShowPopup(true);
      }
    } catch (err) {
      console.error("Error fetching recommendations for popup:", err);
      // Still show popup with empty recs or maybe fallback logic if desired
      setShowPopup(true);
    } finally {
      setAddingId(null);
    }
  };

  const handleBuyNow = (product) => {
    navigate("/checkout", { state: { buyNowItem: product } });
  };

  const filtered = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="page"><Loader /></div>;

  return (
    <div className="page">

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <span>✅</span> {toastMessage}
        </div>
      )}

      {/* Unified Filter & Search Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '2rem',
        background: 'rgba(30, 41, 59, 0.6)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '0.8rem 1.2rem',
        borderRadius: '20px',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
      }}>

        {/* Categories */}
        <div className="category-filter" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.9rem',
                borderRadius: '30px',
                border: '1px solid var(--glass-border)',
                background: selectedCategory === cat ? 'var(--primary-color)' : 'rgba(255, 255, 255, 0.05)',
                color: 'white',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontWeight: selectedCategory === cat ? '600' : 'normal',
                textTransform: 'capitalize',
                whiteSpace: 'nowrap'
              }}
            >
              {cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 250px', maxWidth: '400px' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              margin: 0,
              paddingLeft: '2.5rem',
              paddingTop: '0.6rem',
              paddingBottom: '0.6rem',
              fontSize: '0.95rem',
              background: 'rgba(15, 23, 42, 0.4)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '15px'
            }}
          />
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none'
            }}
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
      </div>

      <div className="product-grid">
        {filtered.map((product) => {
          const cartItem = cartItems.find((item) => item.id === product.id);
          const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

          return (
            <div key={product.id} className="product-card">
              {/* Clickable Image -> View Details */}
              <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <img
                  src={product.images?.[0] || logo}
                  alt={product.title}
                  className="product-image"
                  onError={(e) => { e.target.onerror = null; e.target.src = logo; }}
                />
                <h4>{product.title}</h4>
                <div style={{ marginBottom: '1rem' }}>
                  {product.discount > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ textDecoration: 'line-through', color: '#94a3b8' }}>₹{product.price}</span>
                      <span className="text-success" style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                        ₹{discountedPrice}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--error-color)', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>
                        {product.discount}% OFF
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary-color)' }}>
                      ₹{product.price}
                    </div>
                  )}
                </div>
              </Link>

              <div className="product-actions" style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                {cartItem && addingId !== product.id ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', padding: '5px', border: '1px solid var(--glass-border)' }}>
                    <button
                      onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                      style={{ border: 'none', background: 'transparent', fontWeight: 'bold', fontSize: '1.2rem', cursor: 'pointer', padding: '0 10px', color: 'var(--text-main)' }}
                    >
                      -
                    </button>
                    <span style={{ fontWeight: 'bold' }}>{cartItem.quantity}</span>
                    <button
                      onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                      style={{ border: 'none', background: 'transparent', fontWeight: 'bold', fontSize: '1.2rem', cursor: 'pointer', padding: '0 10px', color: 'var(--text-main)' }}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => handleAddToCart(product)}
                    disabled={addingId === product.id}
                  >
                    {addingId === product.id ? (
                      <>
                        <span style={{ width: '12px', height: '12px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }}></span>
                        Adding...
                      </>
                    ) : "Add"}
                  </button>
                )}
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, fontSize: '0.9rem' }}
                  onClick={() => handleBuyNow(product)}
                >
                  Buy
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <CartPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        relatedProducts={popupRecommendations}
      />
    </div>
  );
}
