import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SizeGuideModal from './components/SizeGuideModal';
import AuthModal from './components/AuthModal';

// Views
import HomeView from './views/HomeView';
import ShopView from './views/ShopView';
import ProductDetailView from './views/ProductDetailView';
import CartView from './views/CartView';
import CheckoutView from './views/CheckoutView';
import OrderConfirmationView from './views/OrderConfirmationView';
import OrderTrackingView from './views/OrderTrackingView';
import WishlistView from './views/WishlistView';
import AboutContactView from './views/AboutContactView';
import AdminDashboardView from './views/AdminDashboardView';

function StoreApp() {
  const { currentView, isAdminMode, currentUser, toast, isAuthModalOpen, setIsAuthModalOpen, showToast, navigateTo } = useStore();
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <Navbar onOpenSizeGuide={() => setSizeGuideOpen(true)} />

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {(isAdminMode || currentView === 'admin') && currentUser?.isAdmin ? (
          <AdminDashboardView />
        ) : (
          <>
            {currentView === 'home' && <HomeView onOpenSizeGuide={() => setSizeGuideOpen(true)} />}
            {currentView === 'shop' && <ShopView onOpenSizeGuide={() => setSizeGuideOpen(true)} />}
            {currentView === 'product-detail' && <ProductDetailView onOpenSizeGuide={() => setSizeGuideOpen(true)} />}
            {currentView === 'cart' && <CartView />}
            {currentView === 'checkout' && <CheckoutView />}
            {currentView === 'order-success' && <OrderConfirmationView />}
            {currentView === 'tracking' && <OrderTrackingView />}
            {currentView === 'wishlist' && <WishlistView />}
            {currentView === 'about' && <AboutContactView onOpenSizeGuide={() => setSizeGuideOpen(true)} />}
          </>
        )}
      </main>

      {/* Footer */}
      <Footer onOpenSizeGuide={() => setSizeGuideOpen(true)} />

      {/* Size Guide Modal (Accessible from anywhere) */}
      <SizeGuideModal 
        isOpen={sizeGuideOpen} 
        onClose={() => setSizeGuideOpen(false)} 
      />

      {/* Firebase Authentication Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(user, type) => {
          const label = user?.name || user?.displayName || user?.email || '';
          showToast(type === 'registered' ? `ចុះឈ្មោះជោគជ័យ! ស្វាគមន៍ ${label}` : `ស្វាគមន៍ ${label}!`);
          if (user?.isAdmin) {
            navigateTo('admin', null, user);
          }
        }}
      />

      {/* Global Floating Toast Alert */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: toast.type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(17, 23, 38, 0.95)',
          color: '#ffffff',
          padding: '14px 22px',
          borderRadius: 'var(--radius-md)',
          backdropFilter: 'blur(12px)',
          border: toast.type === 'error' ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid var(--accent-primary)',
          boxShadow: 'var(--shadow-lg)',
          fontSize: '0.92rem',
          fontWeight: 600,
          zIndex: 9999,
          animation: 'fadeIn 0.3s ease'
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          color: '#ffffff',
          textAlign: 'center',
          background: '#0b0f19',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '12px', color: '#ff5e36' }}>មានបញ្ហាក្នុងការបង្ហាញទំព័រ (Rendering Error)</h2>
          <pre style={{
            background: 'rgba(255,255,255,0.06)',
            padding: '16px',
            borderRadius: '12px',
            maxWidth: '750px',
            overflowX: 'auto',
            textAlign: 'left',
            color: '#ef4444',
            fontSize: '0.85rem'
          }}>
            {this.state.error?.toString()}
          </pre>
          <button 
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            style={{
              marginTop: '20px',
              padding: '10px 24px',
              borderRadius: '24px',
              background: '#ff5e36',
              border: 'none',
              color: '#ffffff',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            សម្អាត Cache និង Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StoreApp />
      </StoreProvider>
    </ErrorBoundary>
  );
}
