import React, { Suspense, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import CouponExpirationMonitor from '@/components/CouponExpirationMonitor';
import { CartProvider } from '@/contexts/CartContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { SupabaseProvider } from '@/contexts/SupabaseContext';
import { AuthProvider } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { checkBucketAccess } from '@/lib/mediaStorageSetup';

// Create a client for React Query
const queryClient = new QueryClient();

// Lazy load pages for better initial load time
const HomePage = React.lazy(() => import('@/pages/HomePage'));
const ProductsPage = React.lazy(() => import('@/pages/ProductsPage'));
const ProductDetailPage = React.lazy(() => import('@/pages/ProductDetailPage'));
const CheckoutPage = React.lazy(() => import('@/pages/CheckoutPage'));
const InventoryPage = React.lazy(() => import('@/pages/InventoryPage'));
const StoreAnalyticsPage = React.lazy(() => import('@/pages/StoreAnalyticsPage'));
const CouponManagementPage = React.lazy(() => import('@/pages/CouponManagementPage'));
const EarningsAccountsPage = React.lazy(() => import('@/pages/EarningsAccountsPage'));
const AdminPopupPage = React.lazy(() => import('@/pages/AdminPopupPage'));
const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const OrderTextParserTest = React.lazy(() => import('@/pages/OrderTextParserTest'));
const BilingualSearchTestPage = React.lazy(() => import('@/pages/BilingualSearchTestPage'));

// Loading fallback component
const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <div className="text-center">
      <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin mb-4"></div>
      <p className="text-[#5A3E55] font-medium">جاري تحميل...</p>
    </div>
  </div>
);

function App() {
  useEffect(() => {
    // Check if storage bucket is accessible on app load
    checkBucketAccess().catch(err => {
      console.warn('Storage bucket access check failed:', err);
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SupabaseProvider>
        <AuthProvider>
          <ThemeProvider>
            <CartProvider>
              <Router>
                <CouponExpirationMonitor />
                <div className="min-h-screen">
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/ahmedloginwith3non" element={<LoginPage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/products/:category" element={<ProductsPage />} />
                    <Route path="/product/:category/:cleanName/:id" element={<ProductDetailPage />} />
                    <Route path="/product/:category/:cleanName" element={<ProductDetailPage />} />
                    <Route path="/product/:slug" element={<ProductDetailPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/test-order-parser" element={<OrderTextParserTest />} />
                    <Route path="/test-bilingual-search" element={<BilingualSearchTestPage />} />
                    <Route
                      path="/inventory"
                      element={
                        <ProtectedRoute>
                          <InventoryPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/analytics"
                      element={
                        <ProtectedRoute>
                          <StoreAnalyticsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/coupons"
                      element={
                        <ProtectedRoute>
                          <CouponManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/earnings"
                      element={
                        <ProtectedRoute>
                          <EarningsAccountsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/popups"
                      element={
                        <ProtectedRoute>
                          <AdminPopupPage />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                  </Suspense>
                  <Toaster />
                </div>
              </Router>
            </CartProvider>
          </ThemeProvider>
        </AuthProvider>
      </SupabaseProvider>
    </QueryClientProvider>
  );
}

export default App;
