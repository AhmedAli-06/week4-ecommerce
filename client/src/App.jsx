import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Header from './components/Header.jsx';
import CookieBanner from './components/CookieBanner.jsx';
import BackToTop from './components/BackToTop.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import Login from './pages/Login.jsx';
import AdminProducts from './pages/AdminProducts.jsx';
import NotFound from './pages/NotFound.jsx';

function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  const isLogin = pathname === '/login';

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Catalog />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
      <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
      <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
      <Route path="/admin/products" element={<RequireAdmin><AdminProducts /></RequireAdmin>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );

  if (isLogin) {
    return (
      <>
        <a href="#main" className="skip">Skip to content</a>
        <main id="main">{routes}</main>
      </>
    );
  }

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">{routes}</main>
      <BackToTop />
      <CookieBanner />
    </>
  );
}
