import { motion } from "motion/react";
import { MapPin, Smartphone, TrendingUp, DollarSign, Package, Users, Globe } from "lucide-react";

interface PricingFactorsDisplayProps {
  enhancedPricing: {
    location_category?: string;
    device_category?: string;
    shipping_cost?: number;
    base_price: number;
    final_price: number;
    location_multiplier?: number;
    device_multiplier?: number;
    factors_applied?: [string, number][];
  };
  compact?: boolean;
}

export function PricingFactorsDisplay({ enhancedPricing, compact = false }: PricingFactorsDisplayProps) {
  if (!enhancedPricing) return null;

  const formatFactorName = (factor: string) => {
    return factor.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getFactorIcon = (factorName: string) => {
    if (factorName.includes('location') || factorName.includes('shipping')) return MapPin;
    if (factorName.includes('device') || factorName.includes('mobile')) return Smartphone;
    if (factorName.includes('demand') || factorName.includes('velocity')) return TrendingUp;
    if (factorName.includes('inventory') || factorName.includes('stock')) return Package;
    if (factorName.includes('competitor')) return Users;
    if (factorName.includes('seasonal') || factorName.includes('market')) return Globe;
    return DollarSign;
  };

  const getFactorColor = (multiplier: number) => {
    if (multiplier > 1) return 'text-green-600 bg-green-50 border-green-200';
    if (multiplier < 1) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs">
        {enhancedPricing.location_category && enhancedPricing.location_category !== 'US' && (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            {enhancedPricing.location_category}
          </span>
        )}
        {enhancedPricing.device_category && enhancedPricing.device_category !== 'desktop' && (
          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
            {enhancedPricing.device_category}
          </span>
        )}
        {enhancedPricing.final_price !== enhancedPricing.base_price && (
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">
            Dynamic Price
          </span>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200"
    >
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-blue-600" />
        <h4 className="text-lg font-semibold text-blue-900">Dynamic Pricing Applied</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Location Info */}
        <div className="flex items-center gap-3 bg-white rounded-lg p-3 border">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <MapPin className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Your Location</p>
            <p className="font-semibold text-blue-900">{enhancedPricing.location_category || 'US'}</p>
          </div>
        </div>

        {/* Device Info */}
        <div className="flex items-center gap-3 bg-white rounded-lg p-3 border">
          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Your Device</p>
            <p className="font-semibold text-purple-900">{enhancedPricing.device_category || 'Desktop'}</p>
          </div>
        </div>

        {/* Price Summary */}
        <div className="bg-white rounded-lg p-3 border">
          <p className="text-sm text-gray-600 mb-2">Price Summary</p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Base Price:</span>
              <span>${enhancedPricing.base_price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Final Price:</span>
              <span className="font-semibold text-blue-900">${enhancedPricing.final_price.toFixed(2)}</span>
            </div>
            {enhancedPricing.shipping_cost && (
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span>${enhancedPricing.shipping_cost.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Factors Applied */}
      {enhancedPricing.factors_applied && enhancedPricing.factors_applied.length > 0 && (
        <div className="bg-white rounded-lg p-4 border mb-4">
          <h5 className="text-sm font-medium text-gray-900 mb-3">Pricing Factors Applied</h5>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {enhancedPricing.factors_applied.map(([factor, multiplier], idx) => {
              const IconComponent = getFactorIcon(factor);
              const colorClass = getFactorColor(multiplier);

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center gap-2 p-2 rounded-lg border ${colorClass}`}
                >
                  <IconComponent className="w-4 h-4 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{formatFactorName(factor)}</p>
                    <p className="text-xs opacity-75">{multiplier.toFixed(3)}x</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <div className="text-sm text-gray-600 bg-white rounded-lg p-4 border">
        <p>
          <span className="font-medium">Why this price?</span> Our AI considers your location, device preferences,
          market demand, inventory levels, and competitor pricing to offer you the best personalized value.
        </p>
      </div>
    </motion.div>
  );
}
