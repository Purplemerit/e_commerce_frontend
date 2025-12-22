const API_BASE_URL = "https://e-commerce-backend-avnl.onrender.com";

export const api = {
    // User APIs
    signup: async (userData: any) => {
        const response = await fetch(`${API_BASE_URL}/users/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    login: async (credentials: any) => {
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getUser: async (userId: number) => {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    savePreferences: async (userId: number, preferences: string[]) => {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/preferences`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ preferences: preferences.join(",") }),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    logHistory: async (userId: number, productId: number) => {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/history`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: productId }),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Product APIs
    getProducts: async (search?: string) => {
        const url = search
            ? `${API_BASE_URL}/products/?search=${encodeURIComponent(search)}`
            : `${API_BASE_URL}/products/`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getProduct: async (productId: number) => {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getRecommendations: async (productId: number) => {
        const response = await fetch(`${API_BASE_URL}/recommend/product/${productId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getUserRecommendations: async (userId: number) => {
        const response = await fetch(`${API_BASE_URL}/recommend/user/${userId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Cart APIs
    getCart: async (userId: number) => {
        const response = await fetch(`${API_BASE_URL}/cart/${userId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    addToCart: async (item: { user_id: number; product_id: number; quantity: number }) => {
        const response = await fetch(`${API_BASE_URL}/cart/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    updateCartItem: async (itemId: number, quantity: number) => {
        const response = await fetch(`${API_BASE_URL}/cart/update/${itemId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity }),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    removeCartItem: async (itemId: number) => {
        const response = await fetch(`${API_BASE_URL}/cart/remove/${itemId}`, {
            method: "DELETE",
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    clearCart: async (userId: number) => {
        const response = await fetch(`${API_BASE_URL}/cart/clear/${userId}`, {
            method: "DELETE",
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Order APIs
    createOrder: async (payload: {
        user_id: number;
        coupon_code?: string;
        coupon_discount?: number;
        final_total?: number;
    }) => {
        const response = await fetch(`${API_BASE_URL}/orders/create`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getOrders: async (userId: number) => {
        const response = await fetch(`${API_BASE_URL}/orders/${userId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Coupon API
    validateCoupon: async (payload: {
        coupon_code: string;
        user_id?: number;
        total_amount: number;
    }) => {
        const response = await fetch(`${API_BASE_URL}/orders/validate-coupon`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Chatbot API
    chat: async (message: string, state?: string) => {
        const response = await fetch(`${API_BASE_URL}/chatbot/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, state }),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Review APIs
    getProductReviews: async (productId: number) => {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${productId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    getProductReviewSummary: async (productId: number) => {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${productId}/summary`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    createReview: async (payload: {
        product_id: number;
        user_id: number;
        rating: number;
        title?: string;
        comment: string;
    }) => {
        const response = await fetch(`${API_BASE_URL}/reviews/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Pricing API
    getPricing: async (productId: number) => {
        const response = await fetch(`${API_BASE_URL}/pricing/${productId}`);
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Enhanced Pricing API with location and device factors
    getEnhancedPricing: async (productId: number, options?: {
        userLocation?: string;
        deviceType?: string;
        userAgent?: string;
        userIp?: string;
    }) => {
        const requestBody: any = { product_id: productId };

        // Add optional parameters if provided
        if (options?.userLocation) requestBody.user_location = options.userLocation;
        if (options?.deviceType) requestBody.device_type = options.deviceType;
        if (options?.userAgent) requestBody.user_agent = options.userAgent;
        if (options?.userIp) requestBody.user_ip = options.userIp;

        const response = await fetch(`${API_BASE_URL}/pricing/enhanced/${productId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Cart Shipping API - calculate shipping for entire cart
    getCartShipping: async (cartItems: any[], userLocation?: string) => {
        const requestBody: any = { cart_items: cartItems };

        // Add user location if provided
        if (userLocation) requestBody.user_location = userLocation;

        const response = await fetch(`${API_BASE_URL}/pricing/cart-shipping`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
        });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
    },

    // Helper to get image URL
    getImageUrl: (imageName: string) => {
        // If it's a full URL, return it
        if (imageName.startsWith('http')) return imageName;
        // Otherwise assume it's in static/product_images
        // Note: In the seed script we just used filenames like "white_tshirt.jpg"
        // The backend mounts static at /static
        // But we need to make sure the images actually exist or we use a placeholder if they don't.
        // Since we don't have real images, we might want to return a placeholder from a service like unsplash if the local one fails, 
        // or just point to the static URL and let the browser handle 404s (or use a fallback in UI).
        // For the purpose of this task, I'll point to the backend static URL.
        // However, the user said "Use placeholder images (file names only, no real assets)".
        // So I should probably map these filenames to some real placeholder URLs for the frontend to look good, 
        // OR just use a generic placeholder for everything.
        // Let's use a reliable placeholder service based on keywords if possible, or just a default one.

        // Mapping seed filenames to Unsplash for better visuals
        const imageMap: Record<string, string> = {
            "white_tshirt.jpg": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop&q=60",
            "denim_jacket.jpg": "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&auto=format&fit=crop&q=60",
            "running_shoes.jpg": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60",
            "leather_wallet.jpg": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=60",
            "headphones.jpg": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
            "smart_watch.jpg": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60"
        };

        return imageMap[imageName] || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60";
    }
};
