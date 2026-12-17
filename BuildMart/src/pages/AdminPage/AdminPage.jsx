import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPage.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

const emptyProduct = {
    title: '',
    description: '',
    price: 0,
    rating: 0,
    stock_quantity: 0,
    category: '',
    images: '',
};

export const AdminPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // null | 'new' | productId
    const [form, setForm] = useState(emptyProduct);
    const [message, setMessage] = useState('');

    const token = localStorage.getItem('token');
    const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();

    // Проверка админа
    useEffect(() => {
        if (!token || !user || user.role !== 'admin') {
            navigate('/login');
        }
    }, [token, user, navigate]);

    const loadProducts = () => {
        setLoading(true);
        fetch(`${API_URL}/api/products?limit=100`)
            .then(res => res.json())
            .then(data => { setProducts(data.items || []); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => { loadProducts(); }, []);

    const openNew = () => {
        setForm(emptyProduct);
        setEditing('new');
        setMessage('');
    };

    const openEdit = (product) => {
        setForm({
            title: product.title,
            description: product.description,
            price: Number(product.price),
            rating: product.rating,
            stock_quantity: product.stock_quantity,
            category: product.category || '',
            images: (product.images || []).join(', '),
        });
        setEditing(product.id);
        setMessage('');
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            title: form.title,
            description: form.description,
            price: Number(form.price),
            rating: Number(form.rating),
            stock_quantity: Number(form.stock_quantity),
            category: form.category,
            images: form.images.split(',').map(s => s.trim()).filter(Boolean),
        };

        let res;
        if (editing === 'new') {
            res = await fetch(`${API_URL}/api/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
        } else {
            res = await fetch(`${API_URL}/api/products/${editing}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
        }

        if (res.ok) {
            setMessage(editing === 'new' ? 'Товар создан' : 'Товар обновлён');
            setEditing(null);
            loadProducts();
        } else {
            const err = await res.json().catch(() => ({}));
            setMessage(`Ошибка: ${err.message || res.status}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Удалить товар?')) return;
        const res = await fetch(`${API_URL}/api/products/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) {
            setMessage('Товар удалён');
            loadProducts();
        } else {
            setMessage('Ошибка удаления');
        }
    };

    if (!user || user.role !== 'admin') return null;

    return (
        <div className="admin-container">
            <div className="admin-header">
                <h1>Админка — товары</h1>
                <button className="admin-btn-primary" onClick={openNew}>+ Добавить товар</button>
            </div>

            {message && <p className="admin-message">{message}</p>}

            {editing && (
                <form className="admin-form" onSubmit={handleSubmit}>
                    <h2>{editing === 'new' ? 'Новый товар' : `Редактирование #${editing}`}</h2>
                    <label>Название<input name="title" value={form.title} onChange={handleChange} required /></label>
                    <label>Описание<textarea name="description" value={form.description} onChange={handleChange} required /></label>
                    <label>Цена<input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required /></label>
                    <label>Рейтинг<input name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} /></label>
                    <label>Количество<input name="stock_quantity" type="number" value={form.stock_quantity} onChange={handleChange} /></label>
                    <label>Категория<input name="category" value={form.category} onChange={handleChange} /></label>
                    <label>Картинки (через запятую)<input name="images" value={form.images} onChange={handleChange} /></label>
                    <div className="admin-form-actions">
                        <button type="submit" className="admin-btn-primary">Сохранить</button>
                        <button type="button" className="admin-btn-secondary" onClick={() => setEditing(null)}>Отмена</button>
                    </div>
                </form>
            )}

            {loading ? (
                <p>Загрузка...</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Цена</th>
                            <th>Рейтинг</th>
                            <th>Категория</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p) => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>{p.title}</td>
                                <td>${p.price}</td>
                                <td>{p.rating}</td>
                                <td>{p.category}</td>
                                <td>
                                    <button className="admin-btn-secondary" onClick={() => openEdit(p)}>Редактировать</button>
                                    <button className="admin-btn-danger" onClick={() => handleDelete(p.id)}>Удалить</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};