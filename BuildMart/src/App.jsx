import './App.css'
import { Header } from './components/header/header'
import { Footer } from './components/footer/footer'

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MainPage } from './pages/MainPage/MainPage'
import { CartPage } from './pages/CartPage/CartPage'
import { ProductPage } from './pages/ProductPage/ProductPage'
import { LoginPage } from './pages/LoginPage/LoginPage'
import { AdminPage } from './pages/AdminPage/AdminPage';

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/BuildMart" element={<MainPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
      <Footer />
    </Router>
  )
}

export default App