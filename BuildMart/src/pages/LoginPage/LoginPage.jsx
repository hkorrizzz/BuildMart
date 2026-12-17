import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./LoginPage.css";

const API_URL = 'https://buildmart-api-jftz.onrender.com';

export const LoginPage = () => {
    const [mode, setMode] = useState('login'); 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const url = mode === 'login'
                ? `${API_URL}/api/auth/login`
                : `${API_URL}/api/auth/register`;

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || 'Ошибка');
                setLoading(false);
                return;
            }

            if (mode === 'register') {

                const loginRes = await fetch(`${API_URL}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });
                const loginData = await loginRes.json();
                if (loginRes.ok) {
                    localStorage.setItem('token', loginData.access_token);
                    localStorage.setItem('user', JSON.stringify(loginData.user));
                    window.dispatchEvent(new Event('authChanged'));
                    navigate('/BuildMart');;
                }
            } else {
                localStorage.setItem('token', data.access_token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.dispatchEvent(new Event('authChanged'));
                navigate('/BuildMart');;
            }
        } catch (err) {
            setError('Ошибка сети. Попробуйте снова.');
        }
        setLoading(false);
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
                <form onSubmit={handleSubmit}>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="you@example.com"
                    />
                    <label>Пароль</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Минимум 6 символов"
                    />
                    {error && <p className="login-error">{error}</p>}
                    <button type="submit" disabled={loading}>
                        {loading ? 'Загрузка...' : (mode === 'login' ? 'Войти' : 'Зарегистрироваться')}
                    </button>
                </form>
                <p className="login-switch">
                    {mode === 'login' ? (
                        <>Нет аккаунта? <button onClick={() => setMode('register')}>Регистрация</button></>
                    ) : (
                        <>Уже есть аккаунт? <button onClick={() => setMode('login')}>Войти</button></>
                    )}
                </p>

            </div>
        </div>
    );
};