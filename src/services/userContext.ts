// frontend/src/services/userContext.ts
// Utility functions to detect user location and device type

export interface UserContext {
    location: string;
    deviceType: string;
    userAgent: string;
    timezone: string;
    language: string;
}

export class UserContextService {
    /**
     * Detect device type based on user agent and screen properties
     */
    static detectDeviceType(): string {
        if (typeof navigator === 'undefined') return 'desktop';

        const userAgent = navigator.userAgent.toLowerCase();
        const screenWidth = window.innerWidth;

        // Check for mobile devices
        if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)) {
            return screenWidth < 768 ? 'mobile' : 'tablet';
        }

        // Check for tablets
        if (/ipad|android(?!.*mobile)|tablet/i.test(userAgent) || screenWidth >= 768 && screenWidth < 1024) {
            return 'tablet';
        }

        // Check for smart TVs
        if (/smarttv|googletv|appletv|roku|firetv|tizen|webos/i.test(userAgent)) {
            return 'smart_tv';
        }

        // Check for voice assistants
        if (/alexa|google.*assistant|cortana|bixby|siri/i.test(userAgent)) {
            return 'voice_assistant';
        }

        // Default to desktop
        return 'desktop';
    }

    /**
     * Get user's timezone as location hint
     */
    static getTimezoneLocation(): string {
        if (typeof Intl === 'undefined') return 'US';

        try {
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

            // Map common timezones to regions
            if (timezone.includes('Europe/') || timezone.includes('GMT+')) {
                return 'EU';
            } else if (timezone.includes('Asia/')) {
                return 'ASIA';
            } else if (timezone.includes('Australia/') || timezone.includes('Pacific/Auckland')) {
                return 'AU';
            } else if (timezone.includes('America/')) {
                if (timezone.includes('Canada')) return 'CA';
                if (timezone.includes('Mexico')) return 'US'; // Treat as US for now
                return 'US';
            }

            return 'US'; // Default fallback
        } catch (error) {
            return 'US';
        }
    }

    /**
     * Get user's language preference as additional location hint
     */
    static getLanguageLocation(): string {
        if (typeof navigator === 'undefined') return 'US';

        try {
            const language = navigator.language.toLowerCase();

            // Map languages to regions
            if (language.startsWith('de') || language.startsWith('fr') || language.startsWith('it') ||
                language.startsWith('es') || language.startsWith('nl') || language.startsWith('sv')) {
                return 'EU';
            } else if (language.startsWith('zh') || language.startsWith('ja') || language.startsWith('ko') ||
                      language.startsWith('hi') || language.startsWith('th')) {
                return 'ASIA';
            }

            return 'US'; // Default fallback
        } catch (error) {
            return 'US';
        }
    }

    /**
     * Get comprehensive user context
     */
    static getUserContext(): UserContext {
        const deviceType = this.detectDeviceType();
        const timezoneLocation = this.getTimezoneLocation();
        const languageLocation = this.getLanguageLocation();

        // Use the more specific location hint, preferring timezone over language
        const location = timezoneLocation !== 'US' ? timezoneLocation : languageLocation;

        return {
            location,
            deviceType,
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
            timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '',
            language: typeof navigator !== 'undefined' ? navigator.language : '',
        };
    }

    /**
     * Check if user is on mobile device
     */
    static isMobile(): boolean {
        return this.detectDeviceType() === 'mobile';
    }

    /**
     * Check if user is on touch device
     */
    static isTouchDevice(): boolean {
        return typeof navigator !== 'undefined' && 'ontouchstart' in window;
    }
}
