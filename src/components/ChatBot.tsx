import { motion, AnimatePresence } from "motion/react";
import { MessageCircle, X, Send, Paperclip, ChevronRight, User } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  options?: string[];
}

interface ChatBotProps {
  isOpen?: boolean;
  onToggle?: () => void;
}

interface ConversationState {
  topic: string | null;
  attemptCount: number;
  userResponses: string[];
  needsHumanSupport: boolean;
}

export function ChatBot({ isOpen: externalIsOpen, onToggle }: ChatBotProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi! I'm your AI shopping assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
      options: ["Order Status", "Product Help", "Returns & Refunds", "Technical Issue", "Other"],
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState<ConversationState>({
    topic: null,
    attemptCount: 0,
    userResponses: [],
    needsHumanSupport: false,
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const quickActions = [
    "Order not delivered",
    "Refund issue",
    "Product quality issue",
    "Track my order",
    "Size exchange",
    "Payment failed",
  ];

  const getIntelligentResponse = (userMessage: string, state: ConversationState): { text: string; options?: string[] } => {
    const lowerMessage = userMessage.toLowerCase();

    // Check if user is frustrated or needs escalation
    if (state.attemptCount >= 2 || lowerMessage.includes("speak to human") || lowerMessage.includes("not helpful")) {
      return {
        text: "I understand this is frustrating. Let me connect you with a human support agent who can better assist you. Please hold on...",
        options: ["Connect to Human Support", "Try Again with Bot"],
      };
    }

    // Topic-based intelligent responses
    if (!state.topic) {
      // Initial topic detection
      if (lowerMessage.includes("order") || lowerMessage.includes("delivery") || lowerMessage.includes("track")) {
        return {
          text: "I can help you with your order! To assist you better, could you please tell me:\n\n1. What's your order number?\n2. When did you place the order?",
          options: ["I have my order number", "I don't have my order number"],
        };
      } else if (lowerMessage.includes("refund") || lowerMessage.includes("return")) {
        return {
          text: "I'll help you with the refund/return process. First, let me ask:\n\n1. What's the reason for the return?\n2. Do you have your order number?",
          options: ["Wrong size", "Defective product", "Changed my mind", "Other"],
        };
      } else if (lowerMessage.includes("product") || lowerMessage.includes("quality") || lowerMessage.includes("size")) {
        return {
          text: "I can help with product-related questions! What would you like to know?",
          options: ["Size guide", "Material info", "Care instructions", "Product availability"],
        };
      } else if (lowerMessage.includes("payment") || lowerMessage.includes("failed") || lowerMessage.includes("charge")) {
        return {
          text: "I see you're having payment issues. Let me help you troubleshoot:\n\n1. Was the payment declined or did it fail to process?\n2. Did you receive any error message?",
          options: ["Payment declined", "Payment pending", "Double charged", "Other issue"],
        };
      }
    }

    // Follow-up questions based on topic
    if (state.topic === "order") {
      if (state.attemptCount === 0) {
        return {
          text: "Great! Please provide your order number (e.g., #12345), and I'll look it up for you.",
        };
      } else if (state.attemptCount === 1) {
        return {
          text: "Thank you! I'm checking your order status... Based on our records, your order should arrive within 3-5 business days. Would you like me to:\n\n1. Send you tracking details via email?\n2. Check if there are any delays?\n3. Speak with a support agent?",
          options: ["Send tracking email", "Check for delays", "Speak to agent"],
        };
      }
    }

    if (state.topic === "refund") {
      if (state.attemptCount === 0) {
        return {
          text: "I understand. To process your refund, I need a few more details:\n\n1. Have you initiated the return shipment?\n2. Do you prefer a refund or store credit?",
          options: ["Already shipped", "Need return label", "Refund", "Store credit"],
        };
      } else if (state.attemptCount === 1) {
        return {
          text: "Perfect! Your refund will be processed within 5-7 business days once we receive the item. Is there anything else I can help you with?",
          options: ["Track return shipment", "Speak to agent", "No, that's all"],
        };
      }
    }

    // Default intelligent response
    return {
      text: "I want to make sure I understand your issue correctly. Could you provide more details? For example:\n\n• Order number (if applicable)\n• Specific product name\n• What you've tried so far\n\nThis will help me assist you better!",
      options: ["Provide more details", "Speak to human agent"],
    };
  };

  const handleSend = (messageText?: string) => {
    const textToSend = messageText || inputValue;
    if (!textToSend.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      text: textToSend,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
    setIsTyping(true);

    // Update conversation state
    const updatedState = {
      ...conversationState,
      attemptCount: conversationState.attemptCount + 1,
      userResponses: [...conversationState.userResponses, textToSend],
    };

    // Detect topic if not set
    if (!updatedState.topic) {
      const lowerText = textToSend.toLowerCase();
      if (lowerText.includes("order") || lowerText.includes("delivery")) {
        updatedState.topic = "order";
      } else if (lowerText.includes("refund") || lowerText.includes("return")) {
        updatedState.topic = "refund";
      } else if (lowerText.includes("product")) {
        updatedState.topic = "product";
      } else if (lowerText.includes("payment")) {
        updatedState.topic = "payment";
      }
    }

    setConversationState(updatedState);

    // Check for escalation keywords
    if (textToSend.toLowerCase().includes("connect to human") ||
      textToSend.toLowerCase().includes("speak to agent") ||
      textToSend.toLowerCase().includes("human support")) {
      setTimeout(() => {
        const botResponse: Message = {
          id: messages.length + 2,
          text: "🔄 Connecting you to a human support agent...\n\n✅ You're now in the queue. Average wait time: 2-3 minutes.\n\nA support agent will be with you shortly. In the meantime, please have your order number ready if applicable.",
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botResponse]);
        setIsTyping(false);
        setConversationState({ ...updatedState, needsHumanSupport: true });
      }, 1000);
      return;
    }

    // Simulate bot response with intelligent logic
    setTimeout(() => {
      const response = getIntelligentResponse(textToSend, updatedState);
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

  const handleQuickAction = (action: string) => {
    handleSend(action);
  };

  const handleOptionClick = (option: string) => {
    handleSend(option);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleToggle}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] rounded-full shadow-2xl flex items-center justify-center text-white"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
            >
              <MessageCircle className="w-6 h-6" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notification Badge */}
        {!isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs"
          >
            1
          </motion.div>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed bottom-28 right-8 z-50 w-96 h-[600px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            style={{ maxWidth: "calc(100vw - 2rem)" }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] p-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    {conversationState.needsHumanSupport ? (
                      <User className="w-6 h-6" />
                    ) : (
                      <MessageCircle className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h5 className="text-white">
                      {conversationState.needsHumanSupport ? "Human Support" : "AI Assistant"}
                    </h5>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-xs text-white/80">Online</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            {messages.length <= 2 && (
              <div className="p-4 bg-gray-50 border-b border-gray-200">
                <p className="text-xs text-gray-600 mb-3">Quick actions:</p>
                <div className="flex flex-wrap gap-2">
                  {quickActions.slice(0, 3).map((action, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleQuickAction(action)}
                      className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-[#4F46E5] hover:bg-indigo-50 hover:border-[#4F46E5] transition-colors flex items-center gap-1"
                    >
                      {action}
                      <ChevronRight className="w-3 h-3" />
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"
                      }`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-2xl ${message.sender === "user"
                          ? "bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white rounded-br-sm"
                          : "bg-gray-100 text-[#0F172A] rounded-bl-sm"
                        }`}
                    >
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                      <span
                        className={`text-xs mt-1 block ${message.sender === "user"
                            ? "text-white/70"
                            : "text-gray-500"
                          }`}
                      >
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </motion.div>

                  {/* Option Buttons */}
                  {message.options && message.sender === "bot" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-wrap gap-2 mt-2 ml-2"
                    >
                      {message.options.map((option, idx) => (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleOptionClick(option)}
                          className="px-3 py-1.5 bg-white border-2 border-[#4F46E5] rounded-lg text-xs text-[#4F46E5] hover:bg-indigo-50 transition-colors"
                        >
                          {option}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Paperclip className="w-5 h-5 text-gray-400" />
                </motion.button>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] transition-all"
                  disabled={conversationState.needsHumanSupport}
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleSend()}
                  className="p-2 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] text-white hover:shadow-lg transition-shadow disabled:opacity-50"
                  disabled={conversationState.needsHumanSupport}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
