import { motion } from "motion/react";
import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  className = "",
  type = "button",
  disabled = false,
}: ButtonProps) {
  const baseStyles =
    "relative overflow-hidden rounded-xl transition-all duration-300 cursor-pointer inline-flex items-center justify-center gap-2";

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:scale-105",
    secondary:
      "bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] text-white shadow-lg shadow-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/40 hover:scale-105",
    ghost:
      "bg-transparent text-[#4F46E5] hover:bg-indigo-50 border border-transparent hover:border-indigo-200",
    outline:
      "bg-transparent border-2 border-[#4F46E5] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white",
  };

  const sizeStyles = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3",
    lg: "px-8 py-4 text-lg",
  };

  const disabledStyles = disabled ? "opacity-50 cursor-not-allowed" : "";

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${disabledStyles} ${className}`}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      <span className="relative z-10">{children}</span>
      <motion.div
        className="absolute inset-0 bg-white opacity-0 hover:opacity-20"
        initial={false}
        whileHover={{ opacity: 0.1 }}
      />
    </motion.button>
  );
}
