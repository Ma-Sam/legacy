import { lazy } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './components/layout/Layout';
import { ExperienceProvider } from './experience/ExperienceProvider';

const CreativeLab = import.meta.env.DEV ? lazy(() => import('./pages/CreativeLab')) : null;
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Auth = lazy(() => import('./pages/Auth'));

export default function App() {
  return <LanguageProvider><AuthProvider><CartProvider>
    <ExperienceProvider>
      <BrowserRouter basename="/legacy">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            {CreativeLab && <Route path="__lab" element={<CreativeLab />} /> }
            <Route path="shop" element={<Shop />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="auth" element={<Auth />} />
            <Route path="*" element={<section className="story-section"><h1>Page not found</h1><Link to="/shop">Return to shop</Link></section>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ExperienceProvider>
  </CartProvider></AuthProvider></LanguageProvider>;
}
