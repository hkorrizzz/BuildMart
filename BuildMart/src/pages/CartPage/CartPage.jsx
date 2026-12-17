import { LuArrowRight, LuMinus, LuCalendar, LuMapPin, LuPlus, LuTrash2 } from "react-icons/lu";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import "./CartPage_isEmpty.css";
import "./CartPage.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

export const CartPage = () => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [promoCode, setPromoCode] = useState("");
    const [discount, setDiscount] = useState(0);
    const [promoMessage, setPromoMessage] = useState("");

    const token = localStorage.getItem('token');

    const fetchCart = () => {
        if (!token) { setLoading(false); return; }
        fetch(`${API_URL}/api/cart`, {
            headers: { 'Authorization': `Bearer ${token}` },
        })
            .then(res => res.json())
            .then(data => { setCart(data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    };

    useEffect(() => { fetchCart(); }, []);

    const updateItem = (itemId, quantity) => {
        fetch(`${API_URL}/api/cart/items/${itemId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ quantity }),
        }).then(() => fetchCart());
    };

    const removeItem = (itemId) => {
        fetch(`${API_URL}/api/cart/items/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        }).then(() => fetchCart());
    };

    const applyPromoCode = () => {
        if (!promoCode.trim()) {
            setPromoMessage("Введите промокод");
            return;
        }
        fetch(`${API_URL}/api/cart/apply-promo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ code: promoCode.trim() }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.discount !== undefined) {
                    setDiscount(data.discount);
                    setPromoMessage("Промокод применён!");
                } else {
                    setPromoMessage(data.message || "Неверный промокод");
                }
            })
            .catch(() => setPromoMessage("Ошибка сети"));
    };

    if (loading) return <div className="cartPage-container"><p>Загрузка...</p></div>;

    if (!token) {
        return (
            <div className="cartPage-isEmpty-container">
                <h1>Войдите в аккаунт</h1>
                <p>Чтобы увидеть корзину, нужно авторизоваться</p>
                <Link to="/login">
                    <div className="return-btn">Войти <LuArrowRight className="arrow-right-icon"/></div>
                </Link>
            </div>
        );
    }

    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="cartPage-isEmpty-container">
                <h1>Your Cart is Empty</h1>
                <p>Start shopping to add items to your cart</p>
                <Link to="/">
                    <div className="return-btn">Browse Products <LuArrowRight className="arrow-right-icon"/></div>
                </Link>
            </div>
        );
    }

    const subtotal = cart.subtotal || 0;
    const tax = subtotal * 0.08;
    const discountAmount = discount > 0 ? discount : cart.discount || 0;
    const total = subtotal + tax - discountAmount;

    return (
        <div className="cartPage-container">
            <h1>Shopping Cart</h1>
            <div className="shopping-cart-grid">
                <div className="flex-column-block">
                    <div className="cart-products-container">
                        <div className="cart-products-container-title">
                            <div className="cart-products-container-title-first">Product</div>
                            <div className="cart-products-container-title-others">Price</div>
                            <div className="cart-products-container-title-others">Quantity</div>
                            <div className="cart-products-container-title-last">Total</div>
                        </div>
                        <div className="products-list-container">
                            {cart.items.map((item) => (
                                <div className="product-card-grid" key={item.id}>
                                    <div className="product-block">
                                        <Link to={`/product/${item.product.id}`}>
                                            <img src={item.product.images?.[0]} alt={item.product.title} />
                                        </Link>
                                        <div>
                                            <Link to={`/product/${item.product.id}`}>{item.product.title}</Link>
                                            <p>{item.product.category}</p>
                                            <button onClick={() => removeItem(item.id)}>
                                                <LuTrash2 /> Remove
                                            </button>
                                        </div>
                                    </div>
                                    <div className="price-block">
                                        <span>${Number(item.product.price).toFixed(2)}</span>
                                    </div>
                                    <div className="quantity-block-q">
                                        <div className="quantity-container-q">
                                            <button onClick={() => updateItem(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                                <LuMinus className="p-m-style"/>
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateItem(item.id, item.quantity + 1)}>
                                                <LuPlus className="p-m-style"/>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="total-block">
                                        <span>${Number(item.line_total).toFixed(2)}</span>
                                        <button onClick={() => removeItem(item.id)}>
                                            <LuTrash2 className="trash-icon"/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="promo-code-container">
                        <h3>Have a promo code?</h3>
                        <div className="promo-code-input-block">
                            <input
                                type="text"
                                placeholder="Enter promo code"
                                value={promoCode}
                                onChange={(e) => setPromoCode(e.target.value)}
                            />
                            <button onClick={applyPromoCode}>Apply</button>
                        </div>
                        {promoMessage && (
                            <p style={{ marginTop: '8px', color: 'var(--color-gray-600)', fontSize: '14px' }}>
                                {promoMessage}
                            </p>
                        )}
                    </div>
                </div>

                <div className="sum-info-container">
                    <div className="order-summary-container">
                        <h2>Order Summary</h2>
                        <div className="summary-info-block">
                            <div>
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div>
                                    <span>Discount (10%)</span>
                                    <span>-${discountAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div>
                                <span>Tax (8%)</span>
                                <span>${tax.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="total-summary-block">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <button className="proceed-to-checkout-btn">
                            Proceed to Checkout <LuArrowRight className="arrow-right-icon"/>
                        </button>
                        <button className="continue-shopping-btn">Continue Shopping</button>
                    </div>
                    <div className="shipping-information-container">
                        <h3>Shipping Information</h3>
                        <div className="shipping-information-blocks">
                            <div className="marg-bott">
                                <LuCalendar className="shipping-information-icon"/>
                                <div className="shipping-info-text-wrapper">
                                    <p className="shipping-info-tittle">Estimated Delivery</p>
                                    <p className="shipping-info-text">3-5 business days</p>
                                </div>
                            </div>
                            <div>
                                <LuMapPin className="shipping-information-icon"/>
                                <div className="shipping-info-text-wrapper">
                                    <p className="shipping-info-tittle">Shipping Address</p>
                                    <p className="shipping-info-text">123 Construction Ave Builder City, BC 12345 United States</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};