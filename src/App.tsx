import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ChatBot } from "./components/ChatBot";
import { Toast } from "./components/Toast";
import { OnboardingModal } from "./components/OnboardingModal";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { ProductListingPage } from "./pages/ProductListingPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ChatbotSupportPage } from "./pages/ChatbotSupportPage";
import { OrdersPage } from "./pages/OrdersPage";
import { api } from "./services/api";
import { PricingProvider } from "./contexts/PricingContext";

function AppContent() {
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Only show onboarding for users who just signed up
    const checkUserPreferences = async () => {
      const showOnboardingFlag = localStorage.getItem("showOnboarding");

      if (showOnboardingFlag === "true") {
        // User just signed up, show onboarding immediately
        localStorage.removeItem("showOnboarding");
        setShowOnboarding(true);
      }
    };
    checkUserPreferences();
  }, [location]); // Re-run when location changes

  const handleAddToCart = () => {
    setCartCount(cartCount + 1);
    setToastMessage("Item added to cart!");
    setShowToast(true);
  };

  const handleSavePreferences = async (preferences: string[]) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user.id) {
      try {
        await api.savePreferences(user.id, preferences);
        setToastMessage("Preferences saved!");
        setShowToast(true);
      } catch (error) {
        console.error("Failed to save preferences", error);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar cartCount={cartCount} />

      <main className="flex-1">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={
            <ProtectedRoute>
              <HomePage onAddToCart={handleAddToCart} />
            </ProtectedRoute>
          } />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <ProductListingPage onAddToCart={handleAddToCart} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/product/:id"
            element={
              <ProtectedRoute>
                <ProductDetailPage onAddToCart={handleAddToCart} />
              </ProtectedRoute>
            }
          />
          <Route path="/cart" element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          } />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage onAddToCart={handleAddToCart} />
              </ProtectedRoute>
            }
          />
          <Route path="/chatbot" element={
            <ProtectedRoute>
              <ChatbotSupportPage />
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          } />
        </Routes>
      </main>

      <Footer />
      <ChatBot />

      <Toast
        message={toastMessage}
        type="success"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />

      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onSubmit={handleSavePreferences}
      />
    </div>
  );
}

export default function App() {
  return (
    <PricingProvider>
      <Router>
        <AppContent />
      </Router>
    </PricingProvider>
  );
}
