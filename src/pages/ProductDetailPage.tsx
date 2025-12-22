import { motion } from "motion/react";
import { useState, useEffect } from "react";
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  Shield,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  MapPin,
  Smartphone,
  TrendingUp,
} from "lucide-react";
import { Button } from "../components/Button";
import { ProductCard } from "../components/ProductCard";
import { useNavigate, useParams } from "react-router-dom";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { api } from "../services/api";
import { usePricing } from "../contexts/PricingContext";

interface ProductDetailPageProps {
  onAddToCart: () => void;
}

export function ProductDetailPage({ onAddToCart }: ProductDetailPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEnhancedPricing, enhancedPricing: contextPricing } = usePricing();
  const [product, setProduct] = useState<any>(null);
  const [enhancedPricing, setEnhancedPricing] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewSummary, setReviewSummary] = useState<any | null>(null);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const colors = [
    { name: "Black", value: "#000000" },
    { name: "White", value: "#FFFFFF" },
    { name: "Gray", value: "#6B7280" },
    { name: "Navy", value: "#1E3A8A" },
    { name: "Indigo", value: "#4F46E5" },
  ];

  useEffect(() => {
    const fetchProductData = async () => {
      if (!id) return;
      try {
        const productData = await api.getProduct(parseInt(id));

        // Fetch enhanced pricing using context (automatically includes location and device)
        const enhancedPricingData = await getEnhancedPricing(parseInt(id));

        setEnhancedPricing(enhancedPricingData);

        const basePrice = enhancedPricingData?.base_price || productData.price;
        const finalPrice = enhancedPricingData?.final_price || productData.price;
        const showDiscount = enhancedPricingData ? finalPrice < basePrice : false;

        setProduct({
          ...productData,
          name: productData.title,
          price: finalPrice,        // enhanced dynamic price
          rating: reviewSummary?.avg_rating ?? 4.5,
          reviews: reviewSummary?.total_reviews ?? 0,
          description: productData.description || "No description available.",
          features: [
            "100% Organic Cotton",
            "Sustainable Manufacturing",
            "Pre-shrunk Fabric",
            "Reinforced Stitching",
            "Breathable & Soft",
            "Machine Washable",
          ],
          images: [api.getImageUrl(productData.image), api.getImageUrl(productData.image), api.getImageUrl(productData.image)], // Mock multiple images
        });

        // Fetch reviews + summary
        const [summaryData, reviewsData] = await Promise.all([
          api.getProductReviewSummary(parseInt(id)),
          api.getProductReviews(parseInt(id)),
        ]);
        setReviewSummary(summaryData);
        setReviews(reviewsData);

        const recommendations = await api.getRecommendations(parseInt(id));
        setRelatedProducts(
          recommendations.map((p: any) => ({
            id: p.id,
            name: p.title,
            price: p.price, // Base price - dynamic pricing handled by ProductCard
            image: api.getImageUrl(p.image),
            rating: 4.5,
          }))
        );

        // Log browsing history
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (user.id) {
          try {
            await api.logHistory(user.id, parseInt(id));
          } catch (error) {
            console.error("Failed to log history", error);
          }
        }

      } catch (error) {
        console.error("Failed to fetch product", error);
        // Set empty state to prevent infinite loading
        setProduct(null);
        setEnhancedPricing(null);
        setReviews([]);
        setReviewSummary(null);
        setRelatedProducts([]);
      }
    };
    fetchProductData();
  }, [id]);

  const handleAddToCart = async (productId?: number, qty: number = 1) => {
    const pid = productId || (product ? product.id : null);
    if (!pid) return;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || 1;
      
      // Use the dynamic price that was calculated for this product
      const currentPrice = enhancedPricing?.final_price || product.price;
      
      await api.addToCart({ 
        user_id: userId, 
        product_id: pid, 
        quantity: qty,
        price: currentPrice  // NEW: Pass the current dynamic price
      });
      onAddToCart(); // Update UI counter in parent
    } catch (error) {
      console.error("Failed to add to cart", error);
    }
  };

  const handleSubmitReview = async () => {
    if (!id || !newComment.trim()) return;
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || 1;
      await api.createReview({
        product_id: parseInt(id),
        user_id: userId,
        rating: newRating,
        title: newTitle,
        comment: newComment,
      });
      setNewComment("");
      setNewTitle("");
      // reload summary + reviews
      const [summaryData, reviewsData] = await Promise.all([
        api.getProductReviewSummary(parseInt(id)),
        api.getProductReviews(parseInt(id)),
      ]);
      setReviewSummary(summaryData);
      setReviews(reviewsData);
    } catch (e) {
      console.error("Failed to submit review", e);
    }
  };

  if (!product) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const avgRating =
    reviewSummary && reviewSummary.total_reviews > 0
      ? reviewSummary.avg_rating
      : 4.5;

  const totalReviews = reviewSummary?.total_reviews ?? 0;


  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-8 text-sm"
        >
          <button
            onClick={() => navigate("/")}
            className="text-gray-500 hover:text-[#4F46E5]"
          >
            Home
          </button>
          <span className="text-gray-300">/</span>
          <button
            onClick={() => navigate("/products")}
            className="text-gray-500 hover:text-[#4F46E5]"
          >
            Products
          </button>
          <span className="text-gray-300">/</span>
          <span className="text-[#0F172A]">{product.name}</span>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 mb-24">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Main Image */}
            <div className="relative mb-6 aspect-square rounded-3xl overflow-hidden bg-white shadow-2xl group">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
                className="w-full h-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                <ImageWithFallback
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>

              {/* Navigation Arrows */}
              <button
                onClick={() =>
                  setSelectedImage(
                    selectedImage > 0
                      ? selectedImage - 1
                      : product.images.length - 1
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={() =>
                  setSelectedImage(
                    selectedImage < product.images.length - 1
                      ? selectedImage + 1
                      : 0
                  )
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-6 h-6 text-gray-700" />
              </button>

              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsLiked(!isLiked)}
                className="absolute top-6 right-6 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center"
              >
                <Heart
                  className={`w-6 h-6 transition-colors ${isLiked ? "fill-red-500 text-red-500" : "text-gray-600"
                    }`}
                />
              </motion.button>

              {/* Discount Badge */}
              {enhancedPricing && enhancedPricing.final_price < enhancedPricing.base_price && (
                <div className="absolute top-6 left-6 bg-gradient-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-full shadow-lg">
                  {Math.round(((enhancedPricing.base_price - enhancedPricing.final_price) / enhancedPricing.base_price) * 100)}% OFF
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image: string, idx: number) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${selectedImage === idx
                    ? "border-[#4F46E5] shadow-lg"
                    : "border-gray-200 hover:border-gray-300"
                    }`}
                >
                  <ImageWithFallback
                    src={image}
                    alt={`Product ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="sticky top-24">
              <h2 className="mb-4">{product.name}</h2>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                     i < Math.round(avgRating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
               <span className="ml-2">{avgRating.toFixed(1)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-gray-500">({totalReviews.toLocaleString()} reviews)</span>
                {/* Sentiment Summary */}
                {reviewSummary?.avg_sentiment_score !== null && reviewSummary?.avg_sentiment_score !== undefined && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600">Customer Sentiment:</span>
                    <span className={`px-2 py-1 rounded-full font-medium ${
                      reviewSummary.avg_sentiment_score > 0.2 ? 'bg-green-100 text-green-700' :
                      reviewSummary.avg_sentiment_score < -0.2 ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {reviewSummary.avg_sentiment_score > 0.2 ? 'Generally Positive' :
                       reviewSummary.avg_sentiment_score < -0.2 ? 'Generally Negative' :
                       'Mixed Reviews'}
                      ({reviewSummary.avg_sentiment_score.toFixed(2)})
                    </span>
                  </div>
                )}
              </div>
            </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-8">
                <h3 className="text-[#4F46E5]">${product.price.toFixed(2)}</h3>
              </div>


              {/* Description */}
              <p className="mb-8">{product.description}</p>

              {/* Color Selection */}
              <div className="mb-8">
                <h6 className="mb-4">
                  Color: <span className="text-gray-600">{colors.find(c => c.value === selectedColor)?.name}</span>
                </h6>
                <div className="flex gap-3">
                  {colors.map((color) => (
                    <motion.button
                      key={color.value}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedColor(color.value)}
                      className={`w-12 h-12 rounded-full border-2 transition-all ${selectedColor === color.value
                        ? "border-[#4F46E5] ring-2 ring-[#4F46E5] ring-offset-2"
                        : "border-gray-200 hover:border-gray-300"
                        }`}
                      style={{
                        backgroundColor: color.value,
                        boxShadow:
                          color.value === "#FFFFFF"
                            ? "inset 0 0 0 1px rgba(0,0,0,0.1)"
                            : "none",
                      }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h6>Size: <span className="text-gray-600">{selectedSize}</span></h6>
                  <button className="text-sm text-[#4F46E5] hover:underline">
                    Size Guide
                  </button>
                </div>
                <div className="grid grid-cols-6 gap-3">
                  {sizes.map((size) => (
                    <motion.button
                      key={size}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 rounded-xl border-2 transition-all ${selectedSize === size
                        ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5]"
                        : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      {size}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-8">
                <h6 className="mb-4">Quantity</h6>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                    <motion.button
                      whileHover={{ backgroundColor: "#F8FAFC" }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-6 py-3 transition-colors"
                    >
                      -
                    </motion.button>
                    <span className="px-8 py-3 border-x-2 border-gray-200">
                      {quantity}
                    </span>
                    <motion.button
                      whileHover={{ backgroundColor: "#F8FAFC" }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-6 py-3 transition-colors"
                    >
                      +
                    </motion.button>
                  </div>
                  <span className="text-gray-500">
                    Only 12 items left in stock
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 mb-8">
                <Button size="lg" onClick={() => handleAddToCart(product.id, quantity)} className="flex-1">
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="lg">
                  Buy Now
                </Button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-6 mb-8 p-6 bg-gray-100 rounded-2xl">
                {[
                  { icon: Truck, text: "Free Delivery" },
                  { icon: Shield, text: "Secure Payment" },
                  { icon: RotateCcw, text: "Easy Returns" },
                ].map((item, idx) => (
                  <div key={idx} className="text-center">
                    <item.icon className="w-8 h-8 text-[#4F46E5] mx-auto mb-2" />
                    <p className="text-sm">{item.text}</p>
                  </div>
                ))}
              </div>

              {/* Product Features */}
              <div>
                <h6 className="mb-4">Features</h6>
                <ul className="grid grid-cols-2 gap-3">
                  {product.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reviews Section */}
              <div className="mt-10 space-y-6">
                <h4 className="mb-2">Customer Reviews</h4>
                {reviews.length === 0 && (
                  <p className="text-gray-500 text-sm">No reviews yet. Be the first to review.</p>
                )}
                <div className="space-y-4">
                  {reviews.slice(0, 5).map((r) => (
                    <div key={r.id} className="bg-white rounded-xl p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">User #{r.user_id}</span>
                          <span className="text-xs text-gray-400">
                            {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{r.rating} ★</span>
                          {/* Sentiment Badge */}
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            r.sentiment_score > 0.5 ? 'bg-green-100 text-green-700 border border-green-200' :
                            r.sentiment_score > 0.1 ? 'bg-green-50 text-green-600 border border-green-100' :
                            r.sentiment_score > -0.1 ? 'bg-gray-100 text-gray-600 border border-gray-200' :
                            r.sentiment_score > -0.5 ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                            'bg-red-100 text-red-700 border border-red-200'
                          }`}>
                            {r.sentiment_score > 0.5 ? '😊 Very Positive' :
                             r.sentiment_score > 0.1 ? '🙂 Positive' :
                             r.sentiment_score > -0.1 ? '😐 Neutral' :
                             r.sentiment_score > -0.5 ? '😕 Negative' : '😞 Very Negative'}
                          </span>
                        </div>
                      </div>
                      {r.title && <p className="font-medium mb-1">{r.title}</p>}
                      <p className="text-sm text-gray-700">{r.comment}</p>
                      {/* Sentiment Score Display */}
                      <div className="mt-2 text-xs text-gray-500">
                        Sentiment Score: {r.sentiment_score?.toFixed(2) || 'N/A'}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Review Form */}
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h5 className="mb-3">Write a Review</h5>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm text-gray-600">Your rating:</span>
                    <select
                      value={newRating}
                      onChange={(e) => setNewRating(parseInt(e.target.value))}
                      className="border rounded-lg px-3 py-1 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} ★
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    className="w-full border rounded-lg px-3 py-2 mb-3 text-sm"
                    placeholder="Title (optional)"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <textarea
                    className="w-full border rounded-lg px-3 py-2 mb-3 text-sm"
                    rows={3}
                    placeholder="Share your experience..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <Button size="sm" onClick={handleSubmitReview}>
                    Submit Review
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* You May Also Like */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8"
          >
            <h3 className="mb-2">You May Also Like</h3>
            <p className="text-gray-600">
              Customers who viewed this also viewed
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <ProductCard {...product} onAddToCart={() => handleAddToCart(product.id)} />
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
