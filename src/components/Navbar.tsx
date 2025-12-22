import { ShoppingCart, User, Search, Menu, Heart } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";

interface NavbarProps {
  cartCount?: number;
}

export function Navbar({ cartCount = 0 }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center shadow-lg"
            >
              <span className="text-white text-xl">T</span>
            </motion.div>
            <div className="hidden md:block">
              <h1 className="bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                Tshirt-Verse
              </h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-[#475569] hover:text-[#4F46E5] transition-colors"
            >
              Home
            </Link>
            <Link
              to="/products"
              className="text-[#475569] hover:text-[#4F46E5] transition-colors"
            >
              Shop
            </Link>
            <Link
              to="/products"
              className="text-[#475569] hover:text-[#4F46E5] transition-colors"
            >
              Collections
            </Link>
            <Link
              to="/products"
              className="text-[#475569] hover:text-[#4F46E5] transition-colors"
            >
              Sale
            </Link>
            <Link
              to="/orders"
              className="text-[#475569] hover:text-[#4F46E5] transition-colors"
            >
              Orders
            </Link>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/products")}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <Search className="w-5 h-5 text-[#475569]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <Heart className="w-5 h-5 text-[#475569]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                localStorage.clear();
                navigate("/login");
              }}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Logout"
            >
              <User className="w-5 h-5 text-[#475569]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/cart")}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ShoppingCart className="w-5 h-5 text-[#475569]" />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white text-xs rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>

            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden">
              <Menu className="w-5 h-5 text-[#475569]" />
            </button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
