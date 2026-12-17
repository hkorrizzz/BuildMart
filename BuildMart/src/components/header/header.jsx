import { LuMenu } from "react-icons/lu";
import { RiSearchLine } from "react-icons/ri";
import { LuShoppingCart } from "react-icons/lu";
import { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { Toast } from "../../components/notification/notification";
import "./header.css";
import "../../App.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

export const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [searchInput, setSearchInput] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('user'));
        } catch {
            return null;
        }
    });
    const navigate = useNavigate();

    const closeMenu = () => setIsMenuOpen(false);

    const handleSearch = (e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('searchProducts', {
            detail: searchInput.trim()
        }));
        if (window.location.pathname !== '/' && window.location.pathname !== '/BuildMart') {
            navigate('/');
        }
        closeMenu();
    };

    // Тост
    useEffect(() => {
        const handleShowToast = (e) => {
            setToastMessage(e.detail);
            setShowToast(true);
        };
        window.addEventListener('showToast', handleShowToast);
        return () => window.removeEventListener('showToast', handleShowToast);
    }, []);

    // Авторизация
    useEffect(() => {
        const handleAuth = () => {
            try {
                setUser(JSON.parse(localStorage.getItem('user')));
            } catch {
                setUser(null);
            }
        };
        window.addEventListener('authChanged', handleAuth);
        return () => window.removeEventListener('authChanged', handleAuth);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('authChanged'));
        window.dispatchEvent(new CustomEvent('showToast', { detail: 'Вы вышли из аккаунта' }));
        setCartCount(0);
    };

    // Счётчик корзины
    useEffect(() => {
        const updateCartCount = () => {
            const token = localStorage.getItem('token');
            if (token) {
                fetch(`${API_URL}/api/cart`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                })
                    .then(res => res.json())
                    .then(data => {
                        const count = (data.items || []).reduce((sum, item) => sum + item.quantity, 0);
                        setCartCount(count);
                    })
                    .catch(() => setCartCount(0));
            } else {
                const cart = JSON.parse(localStorage.getItem("cart")) || {};
                const count = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
                setCartCount(count);
            }
        };

        updateCartCount();

        window.addEventListener('cartUpdated', updateCartCount);
        window.addEventListener('authChanged', updateCartCount);
        window.addEventListener('storage', updateCartCount);

        const interval = setInterval(updateCartCount, 5000);

        return () => {
            window.removeEventListener('cartUpdated', updateCartCount);
            window.removeEventListener('authChanged', updateCartCount);
            window.removeEventListener('storage', updateCartCount);
            clearInterval(interval);
        };
    }, []);

    // Мобильное меню
    useEffect(() => {
        const mediaQuery = window.matchMedia('(min-width: 48rem)');
        const changeSize = (e) => {
            if (e.matches) setIsMenuOpen(false);
        };
        mediaQuery.addEventListener('change', changeSize);
        changeSize(mediaQuery);
        return () => mediaQuery.removeEventListener('change', changeSize);
    }, []);

    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.paddingTop = '322px';
        } else {
            document.body.style.paddingTop = '80px';
        }
        return () => {
            document.body.style.paddingTop = '80px';
        };
    }, [isMenuOpen]);

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/BuildMart">
                    <div className="logo-section">
                        <div className="main-logo">BM</div>
                        <div className="logo">BuildMart</div>
                    </div>
                </Link>

                <nav className="nav-menu">
                    <Link to="/BuildMart">Products</Link>
                    <a href="#">Categories</a>
                    <a href="#">Deals</a>
                    <a href="#">About</a>
                </nav>

                <form className="input-container" onSubmit={handleSearch}>
                    <RiSearchLine className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="input-style"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </form>

                <div className="actions">
                    
                    {user ? (
                        <div className="user-block">
                            <span className="user-email">{user.email}</span>
                            <button className="logout-btn" onClick={handleLogout}>Выйти</button>
                        </div>
                    ) : (
                        <Link to="/login" className="login-link">Войти</Link>
                    )}
                    {user && user.role === 'admin' && (
                        <Link to="/admin" className="login-link">Админ</Link>
                    )}
                    <Link to="/cart">
                        <LuShoppingCart className="cart-icon" />
                        <span>{cartCount}</span>
                    </Link>
                    
                    <LuMenu
                        className="menu-icon hide"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    />
                </div>
            </div>

            <nav className={`md-nav ${isMenuOpen ? 'show' : 'hide-button'}`}>
                <form className="input-container2" onSubmit={handleSearch}>
                    <RiSearchLine className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="input-style2"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </form>
                <div className="nav-menu2" style={{ flexDirection: "column", gap: "0px" }}>
                    <Link to="/BuildMart" onClick={closeMenu} style={{ padding: "8px 0px", display: "block" }}>
                        Products
                    </Link>
                    <a href="#" style={{ padding: "8px 0px" }}>Categories</a>
                    <a href="#" style={{ padding: "8px 0px" }}>Deals</a>
                    <a href="#" style={{ padding: "8px 0px" }}>About</a>
                </div>
            </nav>

            <Toast
                message={toastMessage}
                isVisible={showToast}
                onClose={() => setShowToast(false)}
            />
        </header>
    );
};