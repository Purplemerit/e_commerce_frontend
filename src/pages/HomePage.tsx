import { motion } from "motion/react";
import { ArrowRight, Sparkles, TrendingUp, Shield, Truck } from "lucide-react";
import { SearchBar } from "../components/SearchBar";
import { ProductCard } from "../components/ProductCard";
import { Button } from "../components/Button";
import { useNavigate } from "react-router-dom";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState, useEffect } from "react";
import { api } from "../services/api";

interface HomePageProps {
  onAddToCart: () => void;
}

export function HomePage({ onAddToCart }: HomePageProps) {
  const navigate = useNavigate();

  const categories = [
    { name: "Vintage", icon: "🎨", color: "from-purple-500 to-pink-500" },
    { name: "Graphic", icon: "⚡", color: "from-blue-500 to-cyan-500" },
    { name: "Minimal", icon: "✨", color: "from-gray-700 to-gray-900" },
    { name: "Oversized", icon: "👕", color: "from-orange-500 to-red-500" },
  ];

  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const products = await api.getProducts();
        // Map backend product to frontend format
        const mappedProducts = products.slice(0, 4).map((p: any) => ({
          id: p.id,
          name: p.title,
          price: p.price,
          image: api.getImageUrl(p.image),
          rating: 4.5,
        }));
        setFeaturedProducts(mappedProducts);
      } catch (error) {
        console.error("Failed to fetch products", error);
      }
    };

    const fetchRecommendations = async () => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.id) {
        try {
          const data = await api.getUserRecommendations(user.id);
          const mappedRecs = data.map((p: any) => ({
            id: p.id,
            name: p.title,
            price: p.price,
            image: api.getImageUrl(p.image),
            rating: 4.5,
          }));
          setRecommendedProducts(mappedRecs);
        } catch (error) {
          console.error("Failed to fetch recommendations", error);
        }
      }
    };

    fetchProducts();
    fetchRecommendations();
  }, []);

  const features = [
    {
      icon: Shield,
      title: "Premium Quality",
      desc: "100% organic cotton",
    },
    {
      icon: Truck,
      title: "Free Shipping",
      desc: "On orders over $50",
    },
    {
      icon: TrendingUp,
      title: "Trending Designs",
      desc: "Updated weekly",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-white to-indigo-50">
        {/* Animated Background Elements */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-[#4F46E5]/20 to-[#06B6D4]/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-r from-[#06B6D4]/20 to-[#4F46E5]/20 rounded-full blur-3xl"
        />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg mb-6"
              >
                <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                <span className="text-sm text-[#4F46E5]">New Collection 2025</span>
              </motion.div>

              <h1 className="mb-6 bg-gradient-to-r from-[#0F172A] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                Express Yourself
                <br />
                With Style
              </h1>

              <p className="mb-8 text-lg max-w-xl">
                Discover premium quality T-shirts that blend comfort with cutting-edge design. Elevate your wardrobe with our curated collection.
              </p>

              <div className="flex flex-wrap gap-4 mb-12">
                <Button size="lg" onClick={() => navigate("/products")}>
                  Shop Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button variant="outline" size="lg">
                  View Collections
                </Button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-6">
                {features.map((feature, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + idx * 0.1 }}
                    className="text-center"
                  >
                    <feature.icon className="w-8 h-8 text-[#4F46E5] mx-auto mb-2" />
                    <h6 className="text-[#0F172A] mb-1">{feature.title}</h6>
                    <p className="text-xs text-[#94A3B8]">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right Content - 3D Product Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="relative"
              >
                <div className="relative w-full aspect-square max-w-lg mx-auto">
                  {/* Main Product Image with 3D effect */}
                  <motion.div
                    whileHover={{ rotateY: 15, rotateX: 5 }}
                    className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <ImageWithFallback
                      src="https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMHRzaGlydCUyMG1vY2t1cHxlbnwxfHx8fDE3NjQ1NTY5NTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                      alt="Featured Product"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </motion.div>

                  {/* Floating Price Tag */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                    className="absolute -right-4 top-1/4 bg-white rounded-2xl shadow-2xl p-6"
                  >
                    <p className="text-sm text-gray-500 mb-1">Starting at</p>
                    <h3 className="bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                      $29.99
                    </h3>
                  </motion.div>

                  {/* Floating Rating */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                    className="absolute -left-4 bottom-1/4 bg-white rounded-2xl shadow-2xl px-6 py-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">⭐</span>
                      <div>
                        <h4 className="text-[#0F172A]">4.9</h4>
                        <p className="text-xs text-gray-500">2.5k reviews</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 flex justify-center"
          >
            <SearchBar onSearch={() => navigate("/products")} />
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="mb-4">Shop by Category</h2>
            <p className="text-lg max-w-2xl mx-auto">
              Find your perfect style from our carefully curated collections
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                onClick={() => navigate("/products")}
                className="cursor-pointer"
              >
                <div
                  className={`relative h-64 rounded-3xl bg-gradient-to-br ${category.color} p-8 overflow-hidden group`}
                >
                  <motion.div
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"
                  />
                  <div className="relative z-10 h-full flex flex-col justify-between text-white">
                    <span className="text-6xl">{category.icon}</span>
                    <div>
                      <h4 className="text-white mb-2">{category.name}</h4>
                      <p className="text-white/80 text-sm">Explore →</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-16"
          >
            <div>
              <h2 className="mb-4">Featured Products</h2>
              <p className="text-lg">
                Handpicked favorites from our latest collection
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate("/products")}>
              View All
              <ArrowRight className="w-5 h-5" />
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <ProductCard {...product} onAddToCart={onAddToCart} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommendations Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">AI Powered</span>
            </div>
            <h2 className="mb-4">Recommended For You</h2>
            <p className="text-lg max-w-2xl mx-auto">
              Based on your browsing history and preferences
            </p>
          </motion.div>

          <div className="relative">
            <div className="overflow-x-auto pb-8">
              <div className="flex gap-6 px-4" style={{ width: "max-content" }}>
                {recommendedProducts.length > 0 ? (
                  recommendedProducts.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.05 }}
                      className="w-72"
                    >
                      <ProductCard {...product} onAddToCart={onAddToCart} />
                    </motion.div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center w-full py-8">
                    Sign in to see personalized recommendations
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white relative overflow-hidden">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-24 -left-24 w-96 h-96 bg-white/10 rounded-full"
        />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-white mb-6">Join the Tshirt-Verse Community</h2>
            <p className="text-xl mb-8 text-white/90">
              Get exclusive access to new releases, special offers, and style tips
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-6 py-4 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 min-w-[300px]"
              />
              <Button
                variant="secondary"
                size="lg"
                className="bg-white text-[#4F46E5] hover:bg-gray-100"
              >
                Subscribe Now
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
