import { LuChevronLeft } from "react-icons/lu";
import { LuChevronRight } from "react-icons/lu";
import { FaStar, FaStarHalf, FaRegStar } from 'react-icons/fa';
import { LuPackage, LuTruck, LuShield } from "react-icons/lu";
import { LuShoppingCart } from "react-icons/lu";
import { LuChevronDown } from "react-icons/lu";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../components/card/card";
import { Link } from "react-router-dom";

import "./ProductPage.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

export const ProductPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [num, setNum] = useState(1);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        setLoading(true);
        setCurrentImageIndex(0);
        fetch(`${API_URL}/api/products/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Not found');
                return res.json();
            })
            .then(data => {
                setProduct(data);
                setLoading(false);
                // Загружаем related
                const relatedIds = data.related_product_ids || [];
                if (relatedIds.length > 0) {
                    fetch(`${API_URL}/api/products?limit=100`)
                        .then(r => r.json())
                        .then(all => {
                            const items = all.items || [];
                            setRelatedProducts(items.filter(p => relatedIds.includes(p.id)));
                        })
                        .catch(() => setRelatedProducts([]));
                } else {
                    setRelatedProducts([]);
                }
            })
            .catch(err => {
                console.error(err);
                setProduct(null);
                setLoading(false);
            });
    }, [id]);

    const incNum = () => setNum(num + 1);
    const decNum = () => { if (num > 1) setNum(num - 1); };

    const handleAddToCart = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            window.dispatchEvent(new CustomEvent('showToast', { detail: 'Войдите, чтобы добавить в корзину' }));
            return;
        }
        fetch(`${API_URL}/api/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ product_id: product.id, quantity: num }),
        })
            .then(res => res.json())
            .then(() => {
                window.dispatchEvent(new CustomEvent('showToast', { detail: `${product.title} добавлен в корзину` }));
                window.dispatchEvent(new Event('cartUpdated'));
                setNum(1);
            })
            .catch(err => console.error(err));
    };

    const outputStars = (nowRating) => {
        const fullStars = Math.floor(nowRating);
        const halfStar = (nowRating % 1) !== 0;
        const emptyStars = () => halfStar ? 5 - fullStars - 1 : 5 - fullStars;
        return (
            <>
                {[...Array(fullStars)].map((_, i) => <FaStar key={`full-${i}`} color="#ffc107" className="rating-icon" />)}
                {halfStar && <FaStarHalf key="half" color="#ffc107" className="rating-icon" />}
                {[...Array(emptyStars())].map((_, i) => <FaRegStar key={`empty-${i}`} color="#e4e5e9" className="rating-icon" />)}
            </>
        );
    };

    if (loading) return <div className="productPage-container"><p>Загрузка...</p></div>;
    if (!product) return <div className="productPage-container"><p>Товар не найден</p></div>;

    const productImages = product.images || [];
    const features = product.features || {};

    const nextImage = () => setCurrentImageIndex(prev => prev === productImages.length - 1 ? 0 : prev + 1);
    const prevImage = () => setCurrentImageIndex(prev => prev === 0 ? productImages.length - 1 : prev - 1);
    const selectImage = (index) => setCurrentImageIndex(index);

    return (
        <div className="productPage-container">
            <nav>
                <Link to="/">Products</Link>
                <span>/</span>
                <span style={{ color: "var(--color-gray-900)" }}>{product.title}</span>
            </nav>

            <div className="productPage-info-container">
                <div>
                    <div className="main-img">
                        <img src={productImages[currentImageIndex]} alt={product.title} />
                        <button className="left-button" onClick={prevImage}>
                            <LuChevronLeft className="chevron-icon" />
                        </button>
                        <button className="right-button" onClick={nextImage}>
                            <LuChevronRight className="chevron-icon" />
                        </button>
                    </div>
                    <div className="other-imgs">
                        {productImages.map((img, i) => (
                            <button key={i} onClick={() => selectImage(i)} className={currentImageIndex === i ? 'active-img' : ''}>
                                <img src={img} alt="" />
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <h1 className="product-tittle">{product.title}</h1>
                    <div className="stars-section">
                        {outputStars(product.rating)}
                        <span>({product.rating})</span>
                    </div>
                    <div className="price-section">
                        <span className="price-font">${product.price}</span>
                        <span className="unit-font">/unit</span>
                    </div>

                    <div className="features-container">
                        <div className="sub-features-container">
                            <LuPackage className="features-icon" />
                            <div>
                                <p className="feature-tittle">Quality Assured</p>
                                <p className="feature-description">{features["Quality Assured"]}</p>
                            </div>
                        </div>
                        <div className="sub-features-container">
                            <LuTruck className="features-icon" />
                            <div>
                                <p className="feature-tittle">Fast Delivery</p>
                                <p className="feature-description">{features["Fast Delivery"]}</p>
                            </div>
                        </div>
                        <div className="sub-features-container">
                            <LuShield className="features-icon" />
                            <div>
                                <p className="feature-tittle">Warranty</p>
                                <p className="feature-description">{features["Warranty"]}</p>
                            </div>
                        </div>
                    </div>

                    <div className="quantity-container">
                        <label>Quantity</label>
                        <div className="quantity-elements-block">
                            <button onClick={decNum}>-</button>
                            <input type="number" min="1" value={num} readOnly />
                            <button onClick={incNum}>+</button>
                        </div>
                    </div>
                    <button className="add-to-card-btn" onClick={handleAddToCart}>
                        <LuShoppingCart className="shoppingCart-icon" />
                        Add to Cart
                    </button>
                    <button className="buy-now-btn">Buy Now</button>

                    <div className="description-container">
                        <h2>Description</h2>
                        <p>{product.description}</p>
                    </div>

                    {product.specifications && product.specifications.length > 0 && (
                        <details className="specifications-container">
                            <summary className="typeCloth">
                                <span>Technical Specifications</span>
                                <LuChevronDown className="accordion-icon" />
                            </summary>
                            <div className="open-specifications-container">
                                <dl className="open-specifications-grid">
                                    {product.specifications.map((spec, index) => (
                                        <div className="specifications-element" key={index}>
                                            <dt>{spec.label}</dt>
                                            <dd>{spec.value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </details>
                    )}
                </div>
            </div>

            {relatedProducts.length > 0 && (
                <div className="related-products-container">
                    <h2>Related Products</h2>
                    <div className="related-products-grid">
                        {relatedProducts.map((p) => (
                            <Card
                                key={p.id}
                                id={p.id}
                                name={p.title}
                                rating={p.rating}
                                price={Number(p.price)}
                                category={p.category}
                                image={p.images[0]}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};