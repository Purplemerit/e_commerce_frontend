import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { detectDevice, DeviceInfo } from '../utils/deviceDetection';
import { getUserLocation, LocationInfo, GeolocationResult } from '../utils/geolocation';
import { api } from '../services/api';

export interface EnhancedPricingInfo {
  product_id: number;
  base_price: number;
  final_price: number;
  margin_percent: number;
  user_location: string;
  device_type: string;
  shipping_cost: number;
  location_category: string;
  device_category: string;
  factors_applied: [string, number][];
  location_multiplier: number;
  device_multiplier: number;
  weighted_multiplier: number;
}

interface PricingContextType {
  deviceInfo: DeviceInfo;
  locationInfo: LocationInfo | null;
  locationMethod: string;
  isLoadingLocation: boolean;
  enhancedPricing: Record<number, EnhancedPricingInfo>; // productId -> pricing info
  getEnhancedPricing: (productId: number) => Promise<EnhancedPricingInfo | null>;
  refreshLocation: () => Promise<void>;
  setManualDeviceType: (deviceType: string) => void;
  setManualLocation: (location: string) => void;
  clearPricingCache: () => void;
}

const PricingContext = createContext<PricingContextType | undefined>(undefined);

interface PricingProviderProps {
  children: ReactNode;
}

// Helper functions for manual device selection (defined outside component to avoid hoisting issues)
const getCapabilitiesForDevice = (deviceType: string): string[] => {
  const capabilities: Record<string, string[]> = {
    'desktop': ['large_screen', 'keyboard_mouse', 'high_bandwidth'],
    'mobile': ['touch_screen', 'portable', 'small_screen', 'location_services'],
    'tablet': ['touch_screen', 'portable', 'medium_screen'],
    'voice_assistant': ['voice_input', 'hands_free'],
    'smart_tv': ['large_screen', 'entertainment_focus']
  };
  return capabilities[deviceType] || ['large_screen', 'keyboard_mouse'];
};

const getDeviceCategory = (deviceType: string): string => {
  const categories: Record<string, string> = {
    'desktop': 'desktop',
    'mobile': 'mobile',
    'tablet': 'tablet',
    'voice_assistant': 'voice',
    'smart_tv': 'tv'
  };
  return categories[deviceType] || 'desktop';
};

// Helper functions for manual location data (remove shipping costs from names)
const getCountryName = (locationCode: string): string => {
  const names: Record<string, string> = {
    'US': 'United States',
    'EU': 'European Union',
    'UK': 'United Kingdom',
    'CA': 'Canada',
    'ASIA': 'Asia',
    'AU': 'Australia'
  };
  return names[locationCode] || 'Unknown';
};

// Remove currency functions that are no longer needed for shipping display

export const PricingProvider: React.FC<PricingProviderProps> = ({ children }) => {
  // Check for manually selected device type, otherwise use auto-detection
  const getDeviceInfo = (): DeviceInfo => {
    const manualDeviceType = localStorage.getItem("userDeviceType");
    if (manualDeviceType) {
      // Create device info for manual selection
      const capabilities = getCapabilitiesForDevice(manualDeviceType);
      return {
        deviceType: manualDeviceType as any,
        deviceCategory: getDeviceCategory(manualDeviceType),
        capabilities,
        userAgent: `Manual-${manualDeviceType}`
      };
    }
    return detectDevice();
  };

  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(getDeviceInfo());
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [locationMethod, setLocationMethod] = useState<string>('unknown');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [enhancedPricing, setEnhancedPricing] = useState<Record<number, EnhancedPricingInfo>>({});

  // Watch for pricing preference changes (from login/signup)
  useEffect(() => {
    const handlePreferenceChange = (event: CustomEvent) => {
      // Update device info
      const newDeviceInfo = getDeviceInfo();
      setDeviceInfo(newDeviceInfo);
      
      // Reload location
      loadUserLocation();
      
      // Clear pricing cache to force recalculation
      setEnhancedPricing({});
    };

    // Listen for custom event from login/signup pages
    window.addEventListener('pricingPreferencesChanged', handlePreferenceChange as EventListener);

    return () => {
      window.removeEventListener('pricingPreferencesChanged', handlePreferenceChange as EventListener);
    };
  }, []);

  // Watch for localStorage changes (for cross-tab updates)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userDeviceType' || e.key === 'userLocation') {
        const newDeviceInfo = getDeviceInfo();
        setDeviceInfo(newDeviceInfo);
        loadUserLocation();
        setEnhancedPricing({});
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Initialize location detection and device info on mount
  useEffect(() => {
    // Refresh device info from localStorage on mount
    const currentDeviceType = localStorage.getItem("userDeviceType");
    if (currentDeviceType) {
      const newDeviceInfo = getDeviceInfo();
      setDeviceInfo(newDeviceInfo);
    }
    
    // Load location
    loadUserLocation();
  }, []);

  const loadUserLocation = async () => {
    setIsLoadingLocation(true);
    try {
      // Check if user manually selected location during signup/login
      const manualLocation = localStorage.getItem("userLocation");
      if (manualLocation) {
        // Use manually selected location
        const manualLocationInfo = {
          country: getCountryName(manualLocation),
          region: 'Manual Selection',
          city: 'Manual Selection',
          locationCategory: manualLocation as any,
          currency: 'USD', // Default currency, backend handles all
          timezone: 'Manual Selection'
        };
        setLocationInfo(manualLocationInfo);
        setLocationMethod('manual');
      } else {
        // Use automatic detection
        const result: GeolocationResult = await getUserLocation();
        setLocationInfo(result.location);
        setLocationMethod(result.method);
      }
    } catch (error) {
      console.error('Failed to load user location:', error);
      setLocationMethod('error');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const refreshLocation = async () => {
    // Clear manual selections to force automatic detection
    localStorage.removeItem("userLocation");
    localStorage.removeItem("userDeviceType");
    await loadUserLocation();
    // Refresh device info by reloading the page context
    window.location.reload();
  };

  const setManualDeviceType = (deviceType: string) => {
    localStorage.setItem("userDeviceType", deviceType);
    window.location.reload(); // Reload to apply changes
  };

  const setManualLocation = (location: string) => {
    localStorage.setItem("userLocation", location);
    window.location.reload(); // Reload to apply changes
  };

  const getEnhancedPricing = async (productId: number): Promise<EnhancedPricingInfo | null> => {
    try {
      // Always read latest preferences from localStorage to ensure we have current values
      const currentLocation = localStorage.getItem("userLocation") || locationInfo?.locationCategory || 'US';
      const currentDeviceType = localStorage.getItem("userDeviceType") || deviceInfo.deviceType;
      const currentUserAgent = deviceInfo.userAgent;

      // Create cache key that includes location and device to avoid stale cache
      const cacheKey = `${productId}-${currentLocation}-${currentDeviceType}`;
      
      // Check cache first (but only if preferences match)
      const cached = enhancedPricing[productId];
      if (cached && 
          cached.user_location === currentLocation && 
          cached.device_type === currentDeviceType) {
        return cached;
      }

      // Get enhanced pricing from API with current preferences
      const pricingData = await api.getEnhancedPricing(productId, {
        userLocation: currentLocation,
        deviceType: currentDeviceType,
        userAgent: currentUserAgent,
      });

      // Cache the result
      setEnhancedPricing(prev => ({
        ...prev,
        [productId]: pricingData
      }));

      return pricingData;
    } catch (error) {
      console.error('Failed to get enhanced pricing:', error);
      return null;
    }
  };

  const clearPricingCache = () => {
    setEnhancedPricing({});
  };

  const value: PricingContextType = {
    deviceInfo,
    locationInfo,
    locationMethod,
    isLoadingLocation,
    enhancedPricing,
    getEnhancedPricing,
    refreshLocation,
    setManualDeviceType,
    setManualLocation,
    clearPricingCache,
  };

  return (
    <PricingContext.Provider value={value}>
      {children}
    </PricingContext.Provider>
  );
};

export const usePricing = () => {
  const context = useContext(PricingContext);
  if (context === undefined) {
    throw new Error('usePricing must be used within a PricingProvider');
  }
  return context;
};
