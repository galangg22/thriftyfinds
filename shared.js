// shared.js - Fungsi bersama untuk semua halaman ThriftyFinds

// Konfigurasi aplikasi
const APP_CONFIG = {
    STORAGE_KEYS: {
        PRODUCTS: 'thriftyfinds_products',
        CART: 'thriftyfinds_cart',
        FAVORITES: 'thriftyfinds_favorites',
        USER: 'thriftyfinds_user',
        RECENTLY_VIEWED: 'thriftyfinds_recently_viewed'
    },
    CURRENCY: 'IDR',
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
};

// Data produk default (akan disimpan di localStorage)
const DEFAULT_PRODUCTS = [
    { 
        id: 1001, 
        name: 'MacBook Pro 2023 M2 16GB RAM - Excellent Condition', 
        price: 28500000, 
        category: 'electronics', 
        location: 'Jakarta Selatan', 
        images: ['https://picsum.photos/seed/macbook/800/600'], 
        badge: 'Hot Deal', 
        date: Date.now(),
        rating: 4.8,
        description: 'MacBook Pro M2 dengan kondisi sangat baik, sudah diupgrade RAM 16GB. Battery health 95%. Termasuk charger original.',
        seller: 'user123',
        views: 245,
        isVerified: true
    },
    { 
        id: 1002, 
        name: 'iPhone 14 Pro Max 256GB Space Black', 
        price: 16200000, 
        category: 'electronics', 
        location: 'Bandung', 
        images: ['https://picsum.photos/seed/iphone/800/600'], 
        badge: 'New Listing',
        date: Date.now() - 86400000,
        rating: 4.9,
        description: 'iPhone 14 Pro Max seperti baru, fullset. Sudah update iOS terbaru. Garansi toko 1 tahun.',
        seller: 'techlover',
        views: 156,
        isVerified: true
    },
    { 
        id: 1003, 
        name: 'Sony WH-1000XM5 Wireless Headphones', 
        price: 4500000, 
        category: 'electronics', 
        location: 'Surabaya', 
        images: ['https://picsum.photos/seed/headphones/800/600'], 
        badge: '90% Off',
        date: Date.now() - 172800000,
        rating: 4.7,
        description: 'Headphone noise cancelling premium dengan box original. Kondisi 95%. Battery tahan 30 jam.',
        seller: 'audioshop',
        views: 89,
        isVerified: false
    },
    { 
        id: 1004, 
        name: 'Nike Air Jordan 1 High OG - Size 42', 
        price: 3200000, 
        category: 'fashion', 
        location: 'Jakarta Pusat', 
        images: ['https://picsum.photos/seed/jordan/800/600'], 
        date: Date.now() - 259200000,
        rating: 4.6,
        description: 'Sneaker limited edition dalam kondisi baik. Original Nike. Size EU 42. Belum pernah dipakai outdoor.',
        seller: 'sneakerhead',
        views: 203,
        isVerified: true
    }
];

// Inisialisasi aplikasi
function initThriftyFinds() {
    // Load atau inisialisasi produk
    let products = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.PRODUCTS) || '[]');
    if (products.length === 0) {
        products = [...DEFAULT_PRODUCTS];
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    }
    
    // Update badges di navbar
    updateNavbarBadges();
    
    // Setup event listeners umum
    setupGlobalListeners();
    
    return products;
}

// Update badge notifikasi di navbar
function updateNavbarBadges() {
    const cart = getCart();
    const favorites = getFavorites();
    
    const cartBadge = document.getElementById('cartCount');
    const favBadge = document.getElementById('favCount');
    
    if (cartBadge) {
        cartBadge.textContent = cart.length;
        cartBadge.style.display = cart.length > 0 ? 'flex' : 'none';
    }
    
    if (favBadge) {
        favBadge.textContent = favorites.length;
        favBadge.style.display = favorites.length > 0 ? 'flex' : 'none';
    }
}

// Setup event listeners global
function setupGlobalListeners() {
    // Navbar scroll effect
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (navbar) {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
            }
        });
    }
    
    // Logout functionality
    const logoutButtons = document.querySelectorAll('[onclick="handleLogout()"]');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', handleLogout);
    });
}

// FAVORITES FUNCTIONALITY
function addToFavorites(productId) {
    const favorites = getFavorites();
    const product = getProductById(productId);
    
    if (!product) {
        showToast('Product not found!', 'error');
        return false;
    }
    
    const existingIndex = favorites.findIndex(fav => fav.id === productId);
    
    if (existingIndex > -1) {
        // Remove from favorites
        favorites.splice(existingIndex, 1);
        showToast(`${product.name} removed from favorites`, 'warning');
        updateHeartIcon(productId, false);
    } else {
        // Add to favorites
        favorites.push({ ...product, favoritedAt: Date.now() });
        showToast(`${product.name} added to favorites! ❤️`, 'success');
        updateHeartIcon(productId, true);
    }
    
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    updateNavbarBadges();
    return true;
}

function getFavorites() {
    return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.FAVORITES) || '[]');
}

function removeFromFavorites(productId) {
    const favorites = getFavorites();
    const updated = favorites.filter(fav => fav.id !== productId);
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
    updateNavbarBadges();
    showToast('Removed from favorites', 'warning');
    return updated;
}

function updateHeartIcon(productId, isFavorited) {
    const heartIcons = document.querySelectorAll(`[data-product-id="${productId}"] .bi-heart`);
    heartIcons.forEach(icon => {
        icon.classList.toggle('bi-heart', !isFavorited);
        icon.classList.toggle('bi-heart-fill', isFavorited);
        icon.style.color = isFavorited ? '#ef4444' : 'var(--dark)';
    });
}

// CART FUNCTIONALITY
function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const product = getProductById(productId);
    
    if (!product) {
        showToast('Product not found!', 'error');
        return false;
    }
    
    // Check if already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.updatedAt = Date.now();
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: quantity,
            addedAt: Date.now(),
            updatedAt: Date.now()
        });
    }
    
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    updateNavbarBadges();
    showToast(`${quantity} x ${product.name} added to cart! 🛒`, 'success');
    return true;
}

function getCart() {
    return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CART) || '[]');
}

function updateCartItem(productId, newQuantity) {
    if (newQuantity <= 0) {
        return removeFromCart(productId);
    }
    
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = newQuantity;
        item.updatedAt = Date.now();
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
        updateNavbarBadges();
        return true;
    }
    
    return false;
}

function removeFromCart(productId) {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CART, JSON.stringify(updatedCart));
    updateNavbarBadges();
    showToast('Item removed from cart', 'warning');
    return updatedCart;
}

function clearCart() {
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CART);
    updateNavbarBadges();
    showToast('Cart cleared!', 'info');
    return [];
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// PRODUCT FUNCTIONS
function getAllProducts() {
    return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.PRODUCTS) || '[]');
}

function getProductById(id) {
    const products = getAllProducts();
    return products.find(p => p.id === parseInt(id));
}

function addProduct(productData) {
    const products = getAllProducts();
    const newProduct = {
        ...productData,
        id: Date.now(), // Simple ID generation
        date: Date.now(),
        views: 0,
        rating: 0,
        isVerified: false // Admin will verify later
    };
    
    products.unshift(newProduct);
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    showToast('Your product has been listed successfully! It will be reviewed soon.', 'success');
    return newProduct;
}

// USER FUNCTIONS
function getCurrentUser() {
    return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.USER) || null);
}

function saveUserData(userData) {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(userData));
    showToast('Profile updated successfully!', 'success');
}

function registerUser(userData) {
    const user = {
        ...userData,
        id: Date.now(),
        joinedAt: Date.now(),
        listings: 0,
        sales: 0,
        rating: 0,
        isVerified: false,
        avatar: userData.avatar || 'https://i.pravatar.cc/100'
    };
    
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
    showToast('Registration successful! Welcome to ThriftyFinds!', 'success');
    return user;
}

function updateUserProfile(updates) {
    const user = getCurrentUser();
    if (user) {
        const updatedUser = { ...user, ...updates, updatedAt: Date.now() };
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(updatedUser));
        return updatedUser;
    }
    return null;
}

// UTILITY FUNCTIONS
function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', { 
        style: 'currency', 
        currency: APP_CONFIG.CURRENCY, 
        minimumFractionDigits: 0 
    }).format(amount);
}

function timeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);

    if (months > 0) return `${months}m ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 1) return `${minutes}m ago`;
    return 'Just now';
}

function showToast(message, type = 'success', duration = 3000) {
    // Buat toast element
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    const icons = { 
        success: 'check-circle-fill', 
        error: 'x-circle-fill', 
        warning: 'exclamation-triangle-fill',
        info: 'info-circle-fill'
    };
    
    toast.innerHTML = `
        <i class="bi bi-${icons[type]}"></i>
        <span>${message}</span>
        <button type="button" class="btn-close ms-auto" style="opacity: 0.7;"></button>
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, duration);
    
    // Manual close
    const closeBtn = toast.querySelector('.btn-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });
}

// Navigation helper
function navigateTo(page) {
    window.location.href = `${page}.html`;
}

// Logout handler
function handleLogout() {
    if (confirm('Are you sure you want to sign out?')) {
        // Keep cart and favorites, only clear user session
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.USER);
        showToast('Signed out successfully. Come back soon! 👋', 'success');
        setTimeout(() => navigateTo('index'), 1000);
    }
}

// File upload helper untuk form sell
function handleImageUpload(input, callback) {
    const files = Array.from(input.files);
    
    if (files.length === 0) {
        showToast('Please select at least one image', 'warning');
        return;
    }
    
    const validFiles = files.filter(file => {
        if (file.size > APP_CONFIG.MAX_FILE_SIZE) {
            showToast(`${file.name} is too large (max 5MB)`, 'error');
            return false;
        }
        if (!APP_CONFIG.ALLOWED_IMAGE_TYPES.includes(file.type)) {
            showToast(`${file.name} is not a valid image format`, 'error');
            return false;
        }
        return true;
    });
    
    if (validFiles.length === 0) {
        showToast('No valid images selected', 'error');
        return;
    }
    
    // Simulate upload process
    showToast('Uploading images...', 'info');
    
    // Convert to base64 untuk demo (dalam aplikasi real, upload ke server)
    const imageUrls = [];
    let processed = 0;
    
    validFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            imageUrls.push(e.target.result);
            processed++;
            
            if (processed === validFiles.length) {
                callback(imageUrls);
                showToast(`${validFiles.length} images uploaded successfully!`, 'success');
            }
        };
        reader.readAsDataURL(file);
    });
}

// Export functions untuk digunakan di HTML
window.ThriftyFinds = {
    init: initThriftyFinds,
    formatRupiah,
    timeAgo,
    showToast,
    navigateTo,
    getCurrentUser,
    getAllProducts,
    getProductById,
    addToCart,
    addToFavorites,
    getCart,
    getFavorites,
    updateNavbarBadges,
    handleImageUpload
};
