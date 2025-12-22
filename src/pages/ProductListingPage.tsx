import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Filter, ChevronDown, Grid, List } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { Button } from "../components/Button";
import { api } from "../services/api";

interface ProductListingPageProps {
  onAddToCart: () => void;
}

export function ProductListingPage({ onAddToCart }: ProductListingPageProps) {
  const [showFilters, setShowFilters] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [sortBy, setSortBy] = useState("featured");
  const [products, setProducts] = useState<any[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await api.getProducts();
        // For now, use base prices - dynamic pricing will be applied in ProductCard component
        const mappedProducts = data.map((p: any) => ({
          id: p.id,
          name: p.title,
          price: p.price, // Base price - dynamic pricing handled by ProductCard
          image: api.getImageUrl(p.image),
          category: p.category,
          rating: 4.5,
        }));
        setProducts(mappedProducts);
      } catch (error) {
        console.error("Failed to fetch products", error);
      }
    };

    const fetchRecommendations = async () => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.id) {
        try {
          const data = await api.getUserRecommendations(user.id);
          const mappedRecs = data.map((p: any) => {
            const basePrice = p.price;
            const dynPrice = p.dynamic_price ?? basePrice;
            const hasDiscount = basePrice > dynPrice;

            return {
              id: p.id,
              name: p.title,
              price: dynPrice,
              originalPrice: hasDiscount ? basePrice : undefined,
              discountPercent: hasDiscount
                ? Math.round(((basePrice - dynPrice) / basePrice) * 100)
                : undefined,
              image: api.getImageUrl(p.image),
              category: p.category,
              rating: 4.5,
            };
          });
          setRecommendedProducts(mappedRecs);
        } catch (error) {
          console.error("Failed to fetch recommendations", error);
        }
      }
    };

    fetchProducts();
    fetchRecommendations();
  }, []);

  const handleAddToCart = async (productId: number, price?: number) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || 1;
      
      // If no price provided, use base price (fallback)
      const currentPrice = price || products.find(p => p.id === productId)?.price || 0;
      
      await api.addToCart({ 
        user_id: userId, 
        product_id: productId, 
        quantity: 1,
        price: currentPrice
      });
      onAddToCart(); // Update UI counter in parent
    } catch (error) {
      console.error("Failed to add to cart", error);
    }
  };

  const categories = ["Graphic", "Solid", "Polo", "V-Neck", "Long Sleeve", "Oversized"];
  const colors = [
    { name: "Black", value: "#000000" },
    { name: "White", value: "#FFFFFF" },
    { name: "Gray", value: "#6B7280" },
    { name: "Navy", value: "#1E3A8A" },
    { name: "Indigo", value: "#4F46E5" },
    { name: "Red", value: "#EF4444" },
  ];

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const filteredProducts = products.filter((product) => {
    if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
      return false;
    }

    // Price range filtering
    if (product.price < priceRange[0] || product.price > priceRange[1]) {
      return false;
    }

    return true;
  });

  // Sort filtered products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "newest":
        // Assuming products have an id or created_at field, sort by id descending (newer first)
        return b.id - a.id;
      case "rating":
        return b.rating - a.rating;
      case "featured":
      default:
        // Default sorting - maybe by id or keep original order
        return a.id - b.id;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="mb-2">All Products</h2>
          <p className="text-gray-600">
            Showing {sortedProducts.length} products
          </p>
        </motion.div>

        {/* Recommended for You */}
        {recommendedProducts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="mb-6">
              <h3 className="mb-2">Recommended for You</h3>
              <p className="text-gray-600">
                Based on your preferences and browsing history
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedProducts.slice(0, 4).map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <ProductCard {...product} onAddToCart={() => handleAddToCart(product.id)} />
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-md p-4 mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>

            <div className="h-8 w-px bg-gray-200" />

            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-lg bg-indigo-100 text-[#4F46E5]"
              >
                <Grid className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              >
                <List className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Sort by:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-2xl shadow-md p-6 sticky top-24">
                <h5 className="mb-6">Filters</h5>

                {/* Category Filter */}
                <div className="mb-8">
                  <h6 className="mb-4">Category</h6>
                  <div className="flex flex-col gap-2">
                    {categories.map((category) => (
                      <motion.button
                        key={category}
                        whileHover={{ x: 4 }}
                        onClick={() => toggleCategory(category)}
                        className={`text-left py-2 px-3 rounded-lg transition-colors ${selectedCategories.includes(category)
                          ? "bg-indigo-50 text-[#4F46E5] font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                          }`}
                      >
                        {category}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Color Filter */}
                <div className="mb-8">
                  <h6 className="mb-4">Color</h6>
                  <div className="grid grid-cols-4 gap-3">
                    {colors.map((color) => (
                      <motion.button
                        key={color.name}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => toggleColor(color.value)}
                        className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColors.includes(color.value)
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

                {/* Price Range Filter */}
                <div className="mb-8">
                  <h6 className="mb-4">Price Range</h6>
                  <div className="space-y-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], parseInt(e.target.value)])
                      }
                      className="w-full accent-[#4F46E5]"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        ${priceRange[0]}
                      </span>
                      <span className="text-sm text-gray-600">
                        ${priceRange[1]}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clear Filters */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setSelectedCategories([]);
                    setSelectedColors([]);
                    setPriceRange([0, 100]);
                  }}
                >
                  Clear All Filters
                </Button>
              </div>
            </motion.aside>
          )}

          {/* Products Grid */}
          <div className={showFilters ? "lg:col-span-3" : "lg:col-span-4"}>
            <div
              className={`grid gap-6 ${showFilters
                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                }`}
            >
              {sortedProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <ProductCard 
                    {...product} 
                    onAddToCart={(price?: number) => handleAddToCart(product.id, price)} 
                  />
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 flex justify-center gap-2"
            >
              {[1, 2, 3, 4, 5].map((page) => (
                <motion.button
                  key={page}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-10 h-10 rounded-lg ${page === 1
                    ? "bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white shadow-lg"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                    }`}
                >
                  {page}
                </motion.button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
