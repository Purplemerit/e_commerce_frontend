/**
 * Device detection utilities for dynamic pricing
 */

export interface DeviceInfo {
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'smart_tv' | 'voice_assistant';
  deviceCategory: string;
  capabilities: string[];
  userAgent: string;
}

export const detectDevice = (): DeviceInfo => {
  if (typeof window === 'undefined') {
    // Server-side rendering fallback
    return {
      deviceType: 'desktop',
      deviceCategory: 'desktop',
      capabilities: ['large_screen', 'keyboard_mouse'],
      userAgent: 'SSR'
    };
  }

  const userAgent = navigator.userAgent;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const isTablet = /iPad|Android(?=.*\bMobile\b)(?!.*\bPhone\b)|Android(?=.*\bTablet\b)|Windows(?=.*\bTouch\b)/i.test(userAgent);
  const isSmartTV = /SmartTV|Tizen|WebOS|Android TV|Roku|Fire TV/i.test(userAgent);
  const isVoiceAssistant = /Alexa|Google Assistant|Siri|Cortana|Bixby/i.test(userAgent);

  if (isVoiceAssistant) {
    return {
      deviceType: 'voice_assistant',
      deviceCategory: 'voice',
      capabilities: ['voice_input', 'hands_free'],
      userAgent
    };
  }

  if (isSmartTV) {
    return {
      deviceType: 'smart_tv',
      deviceCategory: 'tv',
      capabilities: ['large_screen', 'entertainment_focus'],
      userAgent
    };
  }

  if (isTablet) {
    return {
      deviceType: 'tablet',
      deviceCategory: 'tablet',
      capabilities: ['touch_screen', 'portable', 'medium_screen'],
      userAgent
    };
  }

  if (isMobile) {
    return {
      deviceType: 'mobile',
      deviceCategory: 'mobile',
      capabilities: ['touch_screen', 'portable', 'small_screen', 'location_services'],
      userAgent
    };
  }

  // Desktop by default
  return {
    deviceType: 'desktop',
    deviceCategory: 'desktop',
    capabilities: ['large_screen', 'keyboard_mouse', 'high_bandwidth'],
    userAgent
  };
};

export const isMobileDevice = (): boolean => {
  return detectDevice().deviceCategory === 'mobile';
};

export const isTouchDevice = (): boolean => {
  return detectDevice().capabilities.includes('touch_screen');
};

export const isVoiceDevice = (): boolean => {
  return detectDevice().deviceType === 'voice_assistant';
};

export const isSmartTV = (): boolean => {
  return detectDevice().deviceType === 'smart_tv';
};
