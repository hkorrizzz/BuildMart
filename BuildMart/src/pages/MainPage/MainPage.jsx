import { LuSlidersHorizontal } from "react-icons/lu";
import { Slider } from '@mui/material';
import { Checkbox } from '@mui/material';
import { useState, useEffect } from "react";

import { Card } from "../../components/card/card";

import "./MainPage.css";
import "./react_MuiSlider.css";
import "./react_MuiCheckbox.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

export const MainPage = () => {
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [rating5Stars, setRating5Stars] = useState(false);
    const [rating4Stars, setRating4Stars] = useState(false);
    const [rating3Stars, setRating3Stars] = useState(false);

    const checkboxPossibility = (selectedCheckbox) => {
        setRating5Stars(false);
        setRating4Stars(false);
        setRating3Stars(false);
        switch (selectedCheckbox) {
            case 5: setRating5Stars(true); break;
            case 4: setRating4Stars(true); break;
            case 3: setRating3Stars(true); break;
        }
    };

    const [priceRange, setPriceRange] = useState([0, 349.99]);
    const priceRangeChange = (event, newValue) => {
        setPriceRange(newValue);
    };

    const [sortBy, setSortBy] = useState("name-asc");

    const clearAllFilters = () => {
        setRating5Stars(false);
        setRating4Stars(false);
        setRating3Stars(false);
        setPriceRange([0, 349.99]);
        setSortBy("name-asc");
        setSearchQuery('');
    };

    useEffect(() => {
        const handleSearch = (e) => {
            setSearchQuery(e.detail);
        };
        window.addEventListener('searchProducts', handleSearch);
        return () => window.removeEventListener('searchProducts', handleSearch);
    }, []);

    // Состояния для данных с API
    const [products, setProducts] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(true);

    // Формируем query-параметры
    useEffect(() => {
        const params = new URLSearchParams();

        if (searchQuery) params.append('search', searchQuery);
        if (priceRange[0] > 0) params.append('min_price', priceRange[0]);
        if (priceRange[1] < 349.99) params.append('max_price', priceRange[1]);

        // Рейтинг (min_rating)
        if (rating5Stars) params.append('min_rating', 5);
        else if (rating4Stars) params.append('min_rating', 4);
        else if (rating3Stars) params.append('min_rating', 3);

        // Сортировка
        switch (sortBy) {
            case 'name-asc':
                params.append('sort_by', 'title');
                params.append('order', 'asc');
                break;
            case 'price-asc':
                params.append('sort_by', 'price');
                params.append('order', 'asc');
                break;
            case 'price-desc':
                params.append('sort_by', 'price');
                params.append('order', 'desc');
                break;
            default:
                params.append('sort_by', 'title');
                params.append('order', 'asc');
        }

        params.append('page', 1);
        params.append('limit', 100);

        setLoading(true);
        fetch(`${API_URL}/api/products?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                setProducts(data.items || []);
                setTotalItems(data.meta?.total_items || 0);
                setLoading(false);
            })
            .catch(err => {
                console.error('Ошибка загрузки товаров:', err);
                setProducts([]);
                setLoading(false);
            });
    }, [searchQuery, priceRange, sortBy, rating5Stars, rating4Stars, rating3Stars]);

    const sortProductsChange = (event) => {
        setSortBy(event.target.value);
    };

    return (
        <div className="main-container">
            <div className="title">
                <h1>Building Materials</h1>
                <p>Premium construction supplies for all your projects</p>
            </div>

            <div className="filters-container">
                <div className="show-filters-section">
                    <button onClick={() => setIsFiltersOpen(!isFiltersOpen)}>
                        <LuSlidersHorizontal />
                        {isFiltersOpen ? 'Hide Filters' : 'Show Filters'}
                    </button>
                    <p>
                        {loading
                            ? 'Загрузка...'
                            : searchQuery
                                ? `Found ${totalItems} products for "${searchQuery}"`
                                : `Showing ${totalItems} products`}
                    </p>
                </div>
                <div className="sort-by-container">
                    <label>Sort by:</label>
                    <select value={sortBy} onChange={sortProductsChange}>
                        <option value="name-asc">Name (A-Z)</option>
                        <option value="price-asc">Price (Low to High)</option>
                        <option value="price-desc">Price (High to Low)</option>
                    </select>
                </div>
            </div>

            <div className={`open-filters-container ${isFiltersOpen ? 'show' : 'hide-button'}`}>
                <div className="open-filters-flex">
                    <div className="rating-block">
                        <h3 className="open-filters-title">Minimum Rating</h3>
                        <div className="rating-block-flex">
                            <div className="rating-block-element">
                                <Checkbox size="small" checked={rating5Stars} onChange={() => checkboxPossibility(5)} />
                                <label>5+ Stars</label>
                            </div>
                            <div className="rating-block-element">
                                <Checkbox size="small" checked={rating4Stars} onChange={() => checkboxPossibility(4)} />
                                <label>4+ Stars</label>
                            </div>
                            <div className="rating-block-element">
                                <Checkbox size="small" checked={rating3Stars} onChange={() => checkboxPossibility(3)} />
                                <label>3+ Stars</label>
                            </div>
                        </div>
                    </div>
                    <div className="range-block">
                        <h3 className="open-filters-title">Price Range</h3>
                        <Slider onChange={priceRangeChange} value={priceRange} min={0} max={349.99} step={10} />
                        <div className="open-filters-price">
                            <span>${priceRange[0]}</span>
                            <span>${priceRange[1]}</span>
                        </div>
                    </div>
                    <div className="clear-button">
                        <button onClick={clearAllFilters}>Clear All Filters</button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="no-products-block"><p>Загрузка товаров...</p></div>
            ) : products.length > 0 ? (
                <div className="cards-grid-container">
                    {products.map((product) => (
                        <Card
                            key={product.id}
                            id={product.id}
                            name={product.title}
                            rating={product.rating}
                            price={Number(product.price)}
                            category="Building Materials"
                            image={product.images[0]}
                        />
                    ))}
                </div>
            ) : (
                <div className="no-products-block">
                    <p>No products match your filters.</p>
                    <button onClick={clearAllFilters}>Clear filters</button>
                </div>
            )}
        </div>
    );
};