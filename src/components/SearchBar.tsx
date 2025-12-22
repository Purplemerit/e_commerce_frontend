import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({
  placeholder = "Search for T-shirts...",
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(query);
  };

  const handleClear = () => {
    setQuery("");
    onSearch?.("");
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full max-w-2xl"
    >
      <div
        className={`relative flex items-center bg-white rounded-2xl shadow-lg transition-all duration-300 ${
          isFocused
            ? "ring-2 ring-[#4F46E5] shadow-xl shadow-indigo-500/20"
            : "ring-1 ring-gray-200"
        }`}
      >
        <Search className="absolute left-4 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-4 bg-transparent focus:outline-none text-[#0F172A] placeholder-gray-400"
        />
        <AnimatePresence>
          {query && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              type="button"
              onClick={handleClear}
              className="absolute right-4 p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Search Suggestions */}
      <AnimatePresence>
        {isFocused && query && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
          >
            {["Vintage T-shirts", "Graphic Tees", "Plain Black", "Oversized Fit"].map(
              (suggestion, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ backgroundColor: "#F8FAFC" }}
                  onClick={() => {
                    setQuery(suggestion);
                    onSearch?.(suggestion);
                  }}
                  className="w-full px-6 py-3 text-left text-[#475569] hover:text-[#4F46E5] transition-colors border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <Search className="w-4 h-4 text-gray-400" />
                    <span>{suggestion}</span>
                  </div>
                </motion.button>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  );
}
