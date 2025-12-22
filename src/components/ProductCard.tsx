import { motion } from "motion/react";
import { ShoppingCart, Heart, Eye } from "lucide-react";
import { useState, useEffect } from "react";  // Add useEffect
import { useNavigate } from "react-router-dom";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { usePricing } from "../contexts/PricingContext";

interface ProductCardProps {
  id: number;
  name: string;
  price: number;              // This will be the base price from products table
  image: string;
  rating?: number;
  colors?: string[];
  onAddToCart?: (price?: number) => void;
}

interface PricingData {
  product_id: number;
  base_price: number;
  final_price: number;
  margin_percent: number;
  user_location?: string;
  device_type?: string;
  shipping_cost?: number;
  location_category?: string;
  device_category?: string;
  factors_applied?: [string, number][];
  location_multiplier?: number;
  device_multiplier?: number;
  weighted_multiplier?: number;
}

export function ProductCard({
  id,
  name,
  price: basePriceFromProps,  // Rename to avoid confusion
  image,
  rating = 4.5,
  colors = ["#000000", "#FFFFFF", "#4F46E5"],
  onAddToCart,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const navigate = useNavigate();

  // Use the pricing context
  const { getEnhancedPricing, enhancedPricing, deviceInfo, locationInfo } = usePricing();

  // Get pricing data from context (automatically fetched)
  const pricingData = enhancedPricing[id];
  const pricingLoading = !pricingData && locationInfo === null;

  // Automatically fetch enhanced pricing if not available
  useEffect(() => {
    const fetchPricingIfNeeded = async () => {
      if (!pricingData && locationInfo) {
        try {
          await getEnhancedPricing(id);
        } catch (error) {
          console.error('Failed to fetch enhanced pricing:', error);
        }
      }
    };
    
    fetchPricingIfNeeded();
  }, [id, pricingData, locationInfo, getEnhancedPricing]);

  // Use dynamic pricing if available, otherwise use base price
  const currentPrice = pricingData?.final_price ?? basePriceFromProps;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-shadow duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 cursor-pointer" onClick={() => navigate(`/product/${id}`)}>
        <motion.div
          animate={{ scale: isHovered ? 1.1 : 1, rotateY: isHovered ? 5 : 0 }}
          transition={{ duration: 0.4 }}
          className="w-full h-full"
        >
          <ImageWithFallback
            src={image}
            alt={name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Overlay Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center p-4"
        >
          <div className="flex gap-2 w-full">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart?.(currentPrice);  // Pass the current dynamic price
              }}
              className="flex-1 bg-white text-[#4F46E5] px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm">Add to Cart</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/product/${id}`);
              }}
              className="bg-white/90 text-[#4F46E5] p-2 rounded-lg"
            >
              <Eye className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        {/* Like Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            setIsLiked(!isLiked);
          }}
          className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg z-10"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isLiked ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
        </motion.button>


        {/* Loading indicator for pricing */}
        {pricingLoading && (
          <div className="absolute top-4 left-4 bg-gray-500 text-white px-3 py-1 rounded-full text-xs">
            Calculating price...
          </div>
        )}

      </div>

      {/* Product Info */}
      <div className="p-4">
        <h4 className="mb-2 text-[#0F172A] line-clamp-1">{name}</h4>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <span
                  className={`text-sm ${
                    i < Math.floor(rating)
                      ? "text-yellow-400"
                      : "text-gray-300"
                  }`}
                >
                  ★
                </span>
              </motion.div>
            ))}
          </div>
          <span className="text-xs text-gray-500">({rating})</span>
        </div>

        {/* Colors */}
        <div className="flex gap-2 mb-3">
          {colors.map((color, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className="w-6 h-6 rounded-full border-2 border-gray-200 hover:border-[#4F46E5] transition-colors"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* Simple Price Display - Only show final dynamic price */}
        <div className="flex items-center">
          <span className="text-lg font-semibold text-[#4F46E5]">
            ${pricingLoading ? "..." : currentPrice.toFixed(2)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
