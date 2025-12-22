import { motion, AnimatePresence } from "motion/react";
import { Send, Paperclip, ChevronRight, MessageCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import { useNavigate } from "react-router-dom";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  options?: string[];
}

export function ChatbotSupportPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi! I'm your Tshirt-Verse support assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
      options: [
        "Order not delivered",
        "Refund issue",
        "Product quality issue",
        "Track my order",
        "Size exchange",
        "Payment failed",
      ],
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const quickActions = [
    { icon: "📦", label: "Order Status", action: "Track my order" },
    { icon: "💰", label: "Refunds", action: "Refund issue" },
    { icon: "👕", label: "Size Guide", action: "Size exchange" },
    { icon: "❓", label: "FAQ", action: "General question" },
  ];

  const handleSend = (text?: string) => {
    const messageText = text || inputValue;
    if (!messageText.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
    setIsTyping(true);
    setSelectedCategory(messageText);

    // Simulate bot response based on category
    setTimeout(() => {
      const responses: Record<string, { text: string; options?: string[] }> = {
        "Order not delivered": {
          text: "I understand your order hasn't arrived. Let me help you with that. Can you please provide your order number? It should look like #ORD-12345.",
          options: [
            "Check order status",
            "Contact delivery partner",
            "Request refund",
          ],
        },
        "Refund issue": {
          text: "I can help you with your refund. Refunds typically take 5-7 business days to process. Would you like to check the status of a specific refund?",
          options: ["Check refund status", "Cancel refund request", "Speak to agent"],
        },
        "Product quality issue": {
          text: "I'm sorry to hear about the quality issue. We take this very seriously. Can you please describe the problem? You can also attach photos.",
          options: [
            "Upload photos",
            "Request replacement",
            "Request refund",
          ],
        },
        "Track my order": {
          text: "I'll help you track your order. Please provide your order number (e.g., #ORD-12345).",
          options: ["Enter order number", "Use email to find order"],
        },
        "Size exchange": {
          text: "We offer free size exchanges within 30 days. What would you like to do?",
          options: ["View size guide", "Request exchange", "Check eligibility"],
        },
        "Payment failed": {
          text: "Let me help you resolve the payment issue. What payment method were you trying to use?",
          options: ["Credit/Debit Card", "PayPal", "Other payment method"],
        },
      };

      const response =
        responses[messageText] ||
        responses[Object.keys(responses).find((key) =>
          messageText.toLowerCase().includes(key.toLowerCase())
        ) || ""] || {
          text: "Thank you for your message. Our support team will assist you shortly. Is there anything else I can help you with?",
          options: [
            "Order not delivered",
            "Refund issue",
            "Product quality issue",
            "Speak to agent",
          ],
        };

      const botResponse: Message = {
        id: messages.length + 2,
        text: response.text,
        sender: "bot",
        timestamp: new Date(),
        options: response.options,
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] rounded-2xl flex items-center justify-center shadow-lg">
              <MessageCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="mb-1">Customer Support</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-600">
                  Average response time: 2 minutes
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar - Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg p-6 sticky top-24">
              <h5 className="mb-6">Quick Actions</h5>
              <div className="space-y-3">
                {quickActions.map((action, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(action.action)}
                    className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:from-indigo-50 hover:to-cyan-50 transition-all border border-gray-100 hover:border-indigo-200"
                  >
                    <span className="text-3xl">{action.icon}</span>
                    <div className="flex-1 text-left">
                      <p className="text-sm text-gray-900">{action.label}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </motion.button>
                ))}
              </div>

              {/* Help Articles */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h6 className="mb-4">Popular Articles</h6>
                <div className="space-y-2">
                  {[
                    "How to track my order?",
                    "Return & Exchange Policy",
                    "Size Guide",
                    "Payment Methods",
                  ].map((article, idx) => (
                    <button
                      key={idx}
                      className="w-full text-left text-sm text-gray-600 hover:text-[#4F46E5] transition-colors py-2"
                    >
                      {article}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Chat Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg overflow-hidden flex flex-col h-[700px]">
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] p-6 text-white">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-white mb-1">Support Assistant</h5>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-sm text-white/80">
                        Online and ready to help
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50/50 to-white">
                {messages.map((message, idx) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`flex ${
                      message.sender === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] ${
                        message.sender === "user" ? "order-2" : ""
                      }`}
                    >
                      {/* Message Bubble */}
                      <div
                        className={`px-6 py-4 rounded-3xl mb-2 ${
                          message.sender === "user"
                            ? "bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white rounded-br-sm shadow-lg"
                            : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm shadow-md"
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{message.text}</p>
                      </div>

                      {/* Timestamp */}
                      <span
                        className={`text-xs text-gray-500 px-2 ${
                          message.sender === "user" ? "text-right block" : ""
                        }`}
                      >
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                      {/* Option Chips */}
                      {message.options && message.sender === "bot" && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                          className="flex flex-wrap gap-2 mt-4"
                        >
                          {message.options.map((option, optIdx) => (
                            <motion.button
                              key={optIdx}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleSend(option)}
                              className="px-4 py-2 bg-white border-2 border-indigo-200 text-[#4F46E5] rounded-full text-sm hover:bg-indigo-50 hover:border-[#4F46E5] transition-all shadow-sm flex items-center gap-2"
                            >
                              {option}
                              <ChevronRight className="w-3 h-3" />
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Typing Indicator */}
                <AnimatePresence>
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white border border-gray-200 px-6 py-4 rounded-3xl rounded-bl-sm shadow-md">
                        <div className="flex gap-2">
                          <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              delay: 0,
                            }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                          <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              delay: 0.2,
                            }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                          <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              delay: 0.4,
                            }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Input Area */}
              <div className="p-6 bg-white border-t border-gray-200">
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-3 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Paperclip className="w-5 h-5 text-gray-400" />
                  </motion.button>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Type your message..."
                    className="flex-1 px-6 py-3 bg-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] transition-all"
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSend()}
                    className="p-3 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <Send className="w-5 h-5" />
                  </motion.button>
                </div>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  Powered by AI • Available 24/7 • Average response time: 2 min
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
