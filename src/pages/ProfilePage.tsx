import { motion } from "motion/react";
import { User, Package, Heart, Settings, LogOut, Edit2, MapPin, Phone, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import { ProductCard } from "../components/ProductCard";
import { useNavigate } from "react-router-dom";

interface ProfilePageProps {
  onAddToCart: () => void;
}

export function ProfilePage({ onAddToCart }: ProfilePageProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("orders");

  const tabs = [
    { id: "orders", label: "My Orders", icon: Package },
    { id: "saved", label: "Saved Items", icon: Heart },
    { id: "profile", label: "Profile Info", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const orders = [
    {
      id: "#ORD-12345",
      date: "Nov 28, 2025",
      status: "Delivered",
      total: 99.97,
      items: 3,
      statusColor: "text-green-600 bg-green-100",
    },
    {
      id: "#ORD-12344",
      date: "Nov 15, 2025",
      status: "In Transit",
      total: 64.98,
      items: 2,
      statusColor: "text-blue-600 bg-blue-100",
    },
    {
      id: "#ORD-12343",
      date: "Nov 1, 2025",
      status: "Delivered",
      total: 149.95,
      items: 5,
      statusColor: "text-green-600 bg-green-100",
    },
  ];

  const savedItems = [
    {
      id: 1,
      name: "Premium White Essential",
      price: 34.99,
      image: "https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMHRzaGlydCUyMG1vY2t1cHxlbnwxfHx8fDE3NjQ1NTY5NTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 2,
      name: "Classic Black Statement",
      price: 29.99,
      image: "https://images.unsplash.com/photo-1587795624737-b01ec19e1a1c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibGFjayUyMHRzaGlydCUyMGZhc2hpb258ZW58MXx8fHwxNzY0NjI2MDE3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 3,
      name: "Graphic Design Tee",
      price: 39.99,
      image: "https://images.unsplash.com/photo-1623860480724-74f28232cba0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xvcmZ1bCUyMHRzaGlydCUyMGRlc2lnbnxlbnwxfHx8fDE3NjQ2NTM1MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg p-8 mb-8 relative overflow-hidden"
        >
          {/* Background Decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#4F46E5]/10 to-[#06B6D4]/10 rounded-full blur-3xl" />
          
          <div className="relative flex flex-col md:flex-row items-center gap-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center text-white shadow-xl">
                <span className="text-5xl">JD</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-gray-100"
              >
                <Edit2 className="w-4 h-4 text-[#4F46E5]" />
              </motion.button>
            </motion.div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="mb-2">John Doe</h2>
              <p className="text-gray-600 mb-4">Member since November 2024</p>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <div className="px-4 py-2 bg-indigo-50 rounded-lg">
                  <p className="text-xs text-gray-600">Total Orders</p>
                  <h5 className="text-[#4F46E5]">24</h5>
                </div>
                <div className="px-4 py-2 bg-cyan-50 rounded-lg">
                  <p className="text-xs text-gray-600">Total Spent</p>
                  <h5 className="text-[#06B6D4]">$1,245</h5>
                </div>
                <div className="px-4 py-2 bg-green-50 rounded-lg">
                  <p className="text-xs text-gray-600">Saved Items</p>
                  <h5 className="text-green-600">{savedItems.length}</h5>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => navigate("/login")}
              className="md:ml-auto"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-2xl shadow-md p-4 sticky top-24">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    whileHover={{ x: 4 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white shadow-lg"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </motion.button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* Orders Tab */}
            {activeTab === "orders" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <h4 className="mb-6">My Orders</h4>
                {orders.map((order, idx) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <div>
                        <h5 className="mb-1">{order.id}</h5>
                        <p className="text-sm text-gray-600">{order.date}</p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm ${order.statusColor}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div>
                        <p className="text-sm text-gray-600">{order.items} items</p>
                        <h5 className="text-[#4F46E5]">${order.total}</h5>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                        <Button variant="ghost" size="sm">
                          Track Order
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Saved Items Tab */}
            {activeTab === "saved" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h4 className="mb-6">Saved Items ({savedItems.length})</h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedItems.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <ProductCard {...item} onAddToCart={onAddToCart} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Profile Info Tab */}
            {activeTab === "profile" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-md p-8"
              >
                <div className="flex items-center justify-between mb-8">
                  <h4>Profile Information</h4>
                  <Button variant="outline" size="sm">
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                </div>

                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value="John"
                        readOnly
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value="Doe"
                        readOnly
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">
                      <Mail className="inline w-4 h-4 mr-2" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      value="john.doe@example.com"
                      readOnly
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">
                      <Phone className="inline w-4 h-4 mr-2" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value="+1 (555) 123-4567"
                      readOnly
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">
                      <MapPin className="inline w-4 h-4 mr-2" />
                      Shipping Address
                    </label>
                    <textarea
                      value="123 Main Street, Apt 4B&#10;New York, NY 10001&#10;United States"
                      readOnly
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl shadow-md p-8">
                  <h4 className="mb-6">Account Settings</h4>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between py-4 border-b border-gray-200">
                      <div>
                        <h6 className="mb-1">Email Notifications</h6>
                        <p className="text-sm text-gray-600">
                          Receive order updates and promotions
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#4F46E5]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-gray-200">
                      <div>
                        <h6 className="mb-1">SMS Notifications</h6>
                        <p className="text-sm text-gray-600">
                          Get shipping updates via text
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#4F46E5]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-gray-200">
                      <div>
                        <h6 className="mb-1">Personalized Recommendations</h6>
                        <p className="text-sm text-gray-600">
                          AI-powered product suggestions
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#4F46E5]"></div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-md p-8">
                  <h5 className="mb-4 text-red-600">Danger Zone</h5>
                  <p className="text-sm text-gray-600 mb-4">
                    Once you delete your account, there is no going back.
                  </p>
                  <Button variant="outline" className="border-red-500 text-red-500 hover:bg-red-50">
                    Delete Account
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
