import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Package, ChevronRight, Clock, CheckCircle, XCircle } from "lucide-react";
import { api } from "../services/api";
import { Link } from "react-router-dom";

interface OrderItem {
    id: number;
    product_id: number;
    quantity: number;
    price: number;
    product: {
        title: string;
        image: string;
    };
}

interface Order {
    id: number;
    user_id: number;
    total_price: number;
    timestamp: string;
    items: OrderItem[];
    status?: string; // Assuming status might be added later, or we infer it
}

export function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                // TODO: Get actual logged in user ID. For now, defaulting to 1 or getting from localStorage if available.
                const user = JSON.parse(localStorage.getItem("user") || "{}");
                const userId = user.id || 1;

                const data = await api.getOrders(userId);
                // Sort orders by timestamp descending (newest first)
                const sortedOrders = data.sort((a: Order, b: Order) =>
                    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
                );
                setOrders(sortedOrders);
            } catch (err) {
                console.error("Failed to fetch orders:", err);
                setError("Failed to load orders. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4F46E5]"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
            >
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-100 rounded-xl">
                        <Package className="w-8 h-8 text-[#4F46E5]" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-[#0F172A]">My Orders</h1>
                        <p className="text-gray-600">Track and manage your recent purchases</p>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
                        {error}
                    </div>
                )}

                {orders.length === 0 && !error ? (
                    <div className="text-center py-12 bg-white rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Package className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-[#0F172A] mb-2">No orders yet</h3>
                        <p className="text-gray-500 mb-6">Start shopping to see your orders here!</p>
                        <Link
                            to="/products"
                            className="inline-flex items-center justify-center px-6 py-3 bg-[#4F46E5] text-white rounded-xl font-medium hover:bg-[#4338CA] transition-colors"
                        >
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                            >
                                <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-wrap gap-4 justify-between items-center">
                                    <div className="flex gap-6">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Order ID</p>
                                            <p className="font-mono font-semibold text-[#0F172A]">#{order.id}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Date Placed</p>
                                            <p className="font-medium text-[#0F172A]">
                                                {new Date(order.timestamp).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Amount</p>
                                            <p className="font-medium text-[#0F172A]">${order.total_price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                        <CheckCircle className="w-4 h-4" />
                                        Confirmed
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="space-y-4">
                                        {order.items.map((item) => (
                                            <div key={item.id} className="flex items-center gap-4">
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                    <img
                                                        src={api.getImageUrl(item.product.image)}
                                                        alt={item.product.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium text-[#0F172A]">{item.product.title}</h4>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-medium text-[#0F172A]">${item.price.toFixed(2)}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
