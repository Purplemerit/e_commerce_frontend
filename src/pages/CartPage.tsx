import { motion } from "motion/react";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "../components/Button";
import { useNavigate } from "react-router-dom";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { api } from "../services/api";

export function CartPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shippingData, setShippingData] = useState<{
    shipping_cost: number;
    free_shipping_threshold: number;
    subtotal: number;
    location: string;
  } | null>(null);
  const [shippingLoading, setShippingLoading] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const userId = user.id || 1; // Default to 1 for testing
        const items = await api.getCart(userId);
        setCartItems(items);

        // Fetch shipping data if cart has items
        if (items.length > 0) {
          await fetchShippingData(items);
        }
      } catch (err) {
        console.error("Failed to fetch cart:", err);
        setError("Failed to load cart items.");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  const fetchShippingData = async (items: any[]) => {
    setShippingLoading(true);
    try {
      const userLocation = localStorage.getItem("userLocation") || "US";
      const cartItemsForShipping = items.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }));
      const shipping = await api.getCartShipping(cartItemsForShipping, userLocation);
      setShippingData(shipping);
    } catch (err) {
      console.error("Failed to fetch shipping data:", err);
      // Fallback to static calculation if API fails
      setShippingData(null);
    } finally {
      setShippingLoading(false);
    }
  };

  const updateQuantity = async (id: number, delta: number) => {
    const item = cartItems.find((i) => i.id === id);
    if (!item) return;

    const newQuantity = Math.max(1, item.quantity + delta);

    try {
      // Optimistic update
      setCartItems((items) =>
        items.map((i) =>
          i.id === id ? { ...i, quantity: newQuantity } : i
        )
      );
      await api.updateCartItem(id, newQuantity);
    } catch (err) {
      console.error("Failed to update quantity:", err);
      // Revert on failure
      setCartItems((items) =>
        items.map((i) =>
          i.id === id ? { ...i, quantity: item.quantity } : i
        )
      );
    }
  };

  const removeItem = async (id: number) => {
    try {
      // Optimistic update
      setCartItems((items) => items.filter((item) => item.id !== id));
      await api.removeCartItem(id);
    } catch (err) {
      console.error("Failed to remove item:", err);
      // Reload cart on failure to ensure sync
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || 1;
      const items = await api.getCart(userId);
      setCartItems(items);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Use dynamic shipping if available, otherwise fall back to static calculation
  const shipping = shippingData ? shippingData.shipping_cost : (subtotal > 50 ? 0 : 9.99);
  const freeShippingThreshold = shippingData ? shippingData.free_shipping_threshold : 50;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto text-center"
          >
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <ShoppingBag className="w-16 h-16 text-gray-400" />
            </div>
            <h3 className="mb-4">Your Cart is Empty</h3>
            <p className="mb-8 text-gray-600">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Button size="lg" onClick={() => navigate("/products")}>
              Start Shopping
              <ArrowRight className="w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="mb-2">Shopping Cart</h2>
          <p className="text-gray-600">{cartItems.length} items in your cart</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex gap-6">
                  {/* Product Image */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-32 h-32 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 cursor-pointer"
                    onClick={() => navigate(`/product/${item.product.id}`)}
                  >
                    <ImageWithFallback
                      src={api.getImageUrl(item.product.image)}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h5
                          className="mb-2 cursor-pointer hover:text-[#4F46E5] transition-colors"
                          onClick={() => navigate(`/product/${item.product.id}`)}
                        >
                          {item.product.title}
                        </h5>
                        <div className="flex gap-4 text-sm text-gray-600">
                          {/* Assuming size/color are not yet in backend model, hiding or mocking if needed */}
                          {/* <span>Size: {item.size}</span> */}
                          {/* <span>Color: {item.color}</span> */}
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeItem(item.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    </div>

                    {/* Quantity and Price */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                        <motion.button
                          whileHover={{ backgroundColor: "#F8FAFC" }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-4 py-2 transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </motion.button>
                        <span className="px-6 py-2 border-x-2 border-gray-200">
                          {item.quantity}
                        </span>
                        <motion.button
                          whileHover={{ backgroundColor: "#F8FAFC" }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-4 py-2 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </motion.button>
                      </div>

                      <div className="text-right">
                        <h5 className="text-[#4F46E5]">
                          ${(item.price * item.quantity).toFixed(2)}
                        </h5>
                        <p className="text-sm text-gray-500">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 sticky top-24">
              <h4 className="mb-6">Order Summary</h4>

              {/* Promo Code */}
              <div className="mb-6">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Promo code"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors"
                  />
                  <Button variant="outline">Apply</Button>
                </div>
              </div>

              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span>
                    {shippingLoading ? (
                      <span className="text-gray-400">Calculating...</span>
                    ) : shipping === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8">
                <h5>Total</h5>
                <h3 className="text-[#4F46E5]">${total.toFixed(2)}</h3>
              </div>

              {subtotal < freeShippingThreshold && (
                <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                  <p className="text-sm text-[#4F46E5]">
                    Add ${(freeShippingThreshold - subtotal).toFixed(2)} more for FREE shipping!
                  </p>
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(subtotal / freeShippingThreshold) * 100}%` }}
                      className="h-full bg-gradient-to-r from-[#4F46E5] to-[#06B6D4]"
                    />
                  </div>
                </div>
              )}

              <Button
                size="lg"
                className="w-full mb-4"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
                <ArrowRight className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate("/products")}
              >
                Continue Shopping
              </Button>

              {/* Payment Icons */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center mb-3">
                  We accept
                </p>
                <div className="flex justify-center gap-3">
                  {["💳", "💰", "🎯", "🔐"].map((icon, idx) => (
                    <div
                      key={idx}
                      className="w-12 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-lg"
                    >
                      {icon}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            {
              icon: "🔒",
              title: "Secure Checkout",
              desc: "256-bit SSL encryption",
            },
            {
              icon: "🚚",
              title: "Free Shipping",
              desc: "On orders over $50",
            },
            {
              icon: "↩️",
              title: "Easy Returns",
              desc: "30-day money back",
            },
          ].map((badge, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-md p-6 text-center"
            >
              <div className="text-4xl mb-3">{badge.icon}</div>
              <h6 className="mb-2">{badge.title}</h6>
              <p className="text-sm text-gray-600">{badge.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
