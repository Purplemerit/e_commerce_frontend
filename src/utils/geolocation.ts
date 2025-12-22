/**
 * Geolocation utilities for dynamic pricing
 */

export interface LocationInfo {
  country: string;
  region: string;
  city: string;
  latitude?: number;
  longitude?: number;
  locationCategory: 'US' | 'EU' | 'ASIA' | 'AU' | 'CA' | 'UK';
  currency: string;
  timezone: string;
}

export interface GeolocationResult {
  location: LocationInfo | null;
  method: 'browser' | 'ip' | 'fallback';
  error?: string;
}

// EU country codes for categorization
const EU_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'UK'
];

// Asian country codes for categorization
const ASIAN_COUNTRIES = [
  'CN', 'IN', 'JP', 'KR', 'SG', 'HK', 'TW', 'TH', 'MY',
  'ID', 'PH', 'VN', 'BD', 'PK', 'LK', 'NP', 'MM', 'KH',
  'LA', 'BN', 'BT'
];

// Oceania countries
const OCEANIA_COUNTRIES = ['AU', 'NZ', 'PG', 'FJ', 'SB', 'VU', 'NC', 'PF'];

/**
 * Get user location using browser geolocation API
 */
export const getBrowserLocation = (): Promise<GeolocationResult> => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        location: null,
        method: 'fallback',
        error: 'Geolocation not supported'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Use reverse geocoding to get country/region
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );

          if (!response.ok) {
            throw new Error('Reverse geocoding failed');
          }

          const geoData = await response.json();
          const locationInfo = createLocationInfo(geoData, latitude, longitude);

          resolve({
            location: locationInfo,
            method: 'browser'
          });
        } catch (error) {
          resolve({
            location: null,
            method: 'fallback',
            error: 'Reverse geocoding failed'
          });
        }
      },
      (error) => {
        resolve({
          location: null,
          method: 'fallback',
          error: `Geolocation error: ${error.message}`
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
};

/**
 * Get user location using IP-based geolocation (fallback)
 */
export const getIPLocation = async (): Promise<GeolocationResult> => {
  try {
    const response = await fetch('http://ipapi.co/json/');
    if (!response.ok) {
      throw new Error('IP geolocation failed');
    }

    const ipData = await response.json();
    const locationInfo = createLocationInfo(ipData);

    return {
      location: locationInfo,
      method: 'ip'
    };
  } catch (error) {
    return {
      location: getFallbackLocation(),
      method: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Get the best available location (browser first, then IP, then fallback)
 */
export const getUserLocation = async (): Promise<GeolocationResult> => {
  // Try browser geolocation first
  const browserResult = await getBrowserLocation();
  if (browserResult.location) {
    return browserResult;
  }

  // Fall back to IP-based geolocation
  const ipResult = await getIPLocation();
  if (ipResult.location) {
    return ipResult;
  }

  // Final fallback
  return {
    location: getFallbackLocation(),
    method: 'fallback'
  };
};

/**
 * Create LocationInfo from geolocation data
 */
function createLocationInfo(data: any, latitude?: number, longitude?: number): LocationInfo {
  const countryCode = data.country_code || data.countryCode || 'US';
  const region = data.region || data.regionName || '';
  const city = data.city || '';

  return {
    country: data.country_name || data.countryName || 'United States',
    region,
    city,
    latitude,
    longitude,
    locationCategory: categorizeLocation(countryCode),
    currency: data.currency || 'USD',
    timezone: data.timezone || 'America/New_York'
  };
}

/**
 * Categorize location for pricing purposes
 */
function categorizeLocation(countryCode: string): LocationInfo['locationCategory'] {
  if (EU_COUNTRIES.includes(countryCode)) return 'EU';
  if (ASIAN_COUNTRIES.includes(countryCode)) return 'ASIA';
  if (OCEANIA_COUNTRIES.includes(countryCode)) return 'AU';
  if (countryCode === 'CA') return 'CA';
  if (['GB', 'UK'].includes(countryCode)) return 'UK';
  return 'US'; // Default to US
}

/**
 * Fallback location when all methods fail
 */
function getFallbackLocation(): LocationInfo {
  return {
    country: 'United States',
    region: 'Unknown',
    city: 'Unknown',
    locationCategory: 'US',
    currency: 'USD',
    timezone: 'America/New_York'
  };
}

/**
 * Check if location permission is granted
 */
export const hasLocationPermission = async (): Promise<boolean> => {
  if (!navigator.permissions) return false;

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state === 'granted';
  } catch {
    return false;
  }
};
