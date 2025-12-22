import { motion } from "motion/react";
import { Mail, Lock, Eye, EyeOff, User, Building, Smartphone } from "lucide-react"; // Removed MapPin
import { useState } from "react";
import { Button } from "../components/Button";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

// Comprehensive Indian cities list
const INDIAN_CITIES = {
  metro: [
    'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 
    'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur',
    'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Vadodara',
    'Ghaziabad', 'Ludhiana', 'Coimbatore', 'Agra', 'Madurai', 'Nashik',
    'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivli', 'Vasai-Virar',
    'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai'
  ],
  nonMetro: [
    'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur', 'Raipur', 'Kota',
    'Guwahati', 'Chandigarh', 'Mysore', 'Bareilly', 'Aligarh', 'Moradabad',
    'Gurgaon', 'Noida', 'Jalandhar', 'Bhubaneswar', 'Salem', 'Warangal',
    'Guntur', 'Bhiwandi', 'Saharanpur', 'Gorakhpur', 'Bikaner', 'Amravati',
    'Patiala', 'Ajmer', 'Bilaspur', 'Mathura', 'Kharagpur', 'Ambala',
    'Rourkela', 'Bardhaman', 'Kakinada', 'Nizamabad', 'Parbhani'
  ],
  rural: [
    'Dehradun', 'Shimla', 'Gangtok', 'Kohima', 'Imphal', 'Shillong',
    'Aizawl', 'Agartala', 'Port Blair', 'Puducherry', 'Chandigarh',
    'Daman', 'Silvassa', 'Panaji', 'Dispur', 'Patna', 'Ranchi', 'Raipur'
  ]
};

// Add this helper function
const getLocationFromCityTier = (city: string): string => {
  const metroCities = INDIAN_CITIES.metro;
  const nonMetroCities = INDIAN_CITIES.nonMetro;
  const ruralCities = INDIAN_CITIES.rural;
  
  if (metroCities.includes(city)) return 'IN_METRO';
  if (nonMetroCities.includes(city)) return 'IN_NON_METRO';
  if (ruralCities.includes(city)) return 'IN_RURAL';
  return 'US'; // Default
};

export function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState(""); // Indian city
  const [deviceType, setDeviceType] = useState("desktop");
  const [error, setError] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.signup({ 
        name, 
        email, 
        password, 
        city, 
        device_type: deviceType, 
        location: "US" // Default location, backend handles all pricing
      });
      localStorage.setItem("user", JSON.stringify(response));
      localStorage.setItem("showOnboarding", "true");

      // Save preferences for testing dynamic pricing
      localStorage.setItem("userCity", city);
      localStorage.setItem("userDeviceType", deviceType);

      const userLocation = getLocationFromCityTier(city);
      localStorage.setItem("userLocation", userLocation);

      // Dispatch event to notify PricingContext of changes
      window.dispatchEvent(new CustomEvent('pricingPreferencesChanged', {
        detail: { city, deviceType, location: userLocation }
      }));

      navigate("/");
    } catch (err: any) {
      setError("Signup failed. Email may already be in use.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-indigo-50 py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left Side - Signup Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full order-2 lg:order-1"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20">
              {/* Logo */}
              <div className="flex justify-center mb-8">
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center shadow-lg"
                >
                  <span className="text-white text-2xl">T</span>
                </motion.div>
              </div>

              <h3 className="text-center mb-2">Create Account</h3>
              <p className="text-center text-gray-600 mb-8">
                Join Tshirt-Verse today
              </p>

              {/* Social Signup */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="py-3 px-4 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="text-xl">🔵</span>
                  <span className="text-sm">Google</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="py-3 px-4 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="text-xl">📘</span>
                  <span className="text-sm">Facebook</span>
                </motion.button>
              </div>

              <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">
                    Or register with email
                  </span>
                </div>
              </div>

              {/* Signup Form */}
              <form className="space-y-6" onSubmit={handleSignup}>
                {error && <div className="text-red-500 text-center">{error}</div>}
                <div>
                  <label className="block text-sm mb-2 text-gray-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2 text-gray-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2 text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Must be at least 8 characters
                  </p>
                </div>

                {/* City Selection - Indian Cities */}
                <div>
                  <label className="block text-sm mb-2 text-gray-700">
                    Your City
                  </label>
                  <div className="relative">
                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors bg-white"
                    >
                      <option value="">Select your city</option>
                      <optgroup label="🏙️ Metropolitan Cities">
                        {INDIAN_CITIES.metro.map(cityName => (
                          <option key={cityName} value={cityName}>{cityName}</option>
                        ))}
                      </optgroup>
                      <optgroup label="🏭 Non-Metropolitan Cities">
                        {INDIAN_CITIES.nonMetro.map(cityName => (
                          <option key={cityName} value={cityName}>{cityName}</option>
                        ))}
                      </optgroup>
                      <optgroup label="🌾 Rural/Smaller Cities">
                        {INDIAN_CITIES.rural.map(cityName => (
                          <option key={cityName} value={cityName}>{cityName}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>

                {/* Device Type Selection */}
                <div>
                  <label className="block text-sm mb-2 text-gray-700">
                    Device Type
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={deviceType}
                      onChange={(e) => setDeviceType(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4F46E5] transition-colors bg-white"
                    >
                      <option value="desktop">🖥️ Desktop/Laptop</option>
                      <option value="mobile">📱 Mobile Phone</option>
                      <option value="tablet">📱 Tablet</option>
                      <option value="voice_assistant">🎤 Voice Assistant</option>
                      <option value="smart_tv">📺 Smart TV</option>
                    </select>
                  </div>
                </div>


                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 mt-1 accent-[#4F46E5] rounded"
                      required
                    />
                    <span className="text-sm text-gray-600">
                      I agree to the{" "}
                      <a href="#" className="text-[#4F46E5] hover:underline">
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a href="#" className="text-[#4F46E5] hover:underline">
                        Privacy Policy
                      </a>
                    </span>
                  </label>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  type="submit"
                >
                  Create Account
                </Button>
              </form>

              <p className="text-center mt-8 text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="text-[#4F46E5] hover:underline"
                >
                  Sign In
                </button>
              </p>
            </div>
          </motion.div>

          {/* Right Side - Branding */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden lg:block order-1 lg:order-2"
          >
            <motion.div
              animate={{
                y: [0, -20, 0],
                rotateY: [0, -10, 0],
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative"
            >
              <div className="w-full aspect-square max-w-md mx-auto relative">
                {/* 3D Floating Elements */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute top-1/4 right-1/4 w-32 h-32 bg-gradient-to-r from-[#06B6D4] to-[#4F46E5] rounded-3xl opacity-20 blur-xl"
                />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                  className="absolute bottom-1/4 left-1/4 w-40 h-40 bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] rounded-full opacity-20 blur-xl"
                />
              </div>
            </motion.div>

            <div className="text-center">
              <h2 className="mb-4">Join Our Community</h2>
              <p className="text-lg text-gray-600 mb-6">
                Get exclusive access to new releases, special offers, and personalized recommendations.
              </p>

              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                {[
                  { icon: "🎁", text: "Exclusive Offers" },
                  { icon: "🚀", text: "Early Access" },
                  { icon: "💎", text: "Premium Quality" },
                  { icon: "✨", text: "Personalized" },
                ].map((benefit, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + idx * 0.1 }}
                    className="bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center"
                  >
                    <div className="text-3xl mb-2">{benefit.icon}</div>
                    <p className="text-sm">{benefit.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
