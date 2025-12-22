import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { X, Check } from "lucide-react";
import { Button } from "./Button";

interface OnboardingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (preferences: string[]) => void;
}

export function OnboardingModal({ isOpen, onClose, onSubmit }: OnboardingModalProps) {
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

    const categories = [
        { name: "Graphic", description: "Bold designs and artwork" },
        { name: "Solid", description: "Classic solid colors" },
        { name: "Polo", description: "Smart casual polo shirts" },
        { name: "V-Neck", description: "Stylish V-neck cuts" },
        { name: "Long Sleeve", description: "Full sleeve comfort" },
        { name: "Oversized", description: "Trendy oversized fits" },
    ];

    const toggleCategory = (category: string) => {
        setSelectedCategories((prev) =>
            prev.includes(category)
                ? prev.filter((c) => c !== category)
                : [...prev, category]
        );
    };

    const handleSubmit = () => {
        if (selectedCategories.length > 0) {
            onSubmit(selectedCategories);
            onClose();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    >
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 relative">
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-600" />
                            </button>

                            {/* Header */}
                            <div className="mb-8">
                                <h2 className="mb-2">Welcome! 👋</h2>
                                <p className="text-gray-600">
                                    Let's personalize your shopping experience. What style of T-shirts do you like?
                                </p>
                            </div>

                            {/* Categories Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                {categories.map((category) => (
                                    <motion.button
                                        key={category.name}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => toggleCategory(category.name)}
                                        className={`p-4 rounded-xl border-2 transition-all text-left ${selectedCategories.includes(category.name)
                                                ? "border-[#4F46E5] bg-indigo-50"
                                                : "border-gray-200 hover:border-gray-300"
                                            }`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <h6 className={selectedCategories.includes(category.name) ? "text-[#4F46E5]" : ""}>
                                                {category.name}
                                            </h6>
                                            {selectedCategories.includes(category.name) && (
                                                <div className="w-6 h-6 rounded-full bg-[#4F46E5] flex items-center justify-center">
                                                    <Check className="w-4 h-4 text-white" />
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600">{category.description}</p>
                                    </motion.button>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    {selectedCategories.length > 0
                                        ? `${selectedCategories.length} selected`
                                        : "Select at least one category"}
                                </p>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={selectedCategories.length === 0}
                                    size="lg"
                                >
                                    Continue
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
