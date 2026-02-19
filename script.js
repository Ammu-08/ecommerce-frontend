// Products Data
const products = [
    { id: 1, name: 'Wireless Headphones', price: 79.99, category: 'electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', rating: 4.5 },
    { id: 2, name: 'Smart Watch', price: 199.99, category: 'electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', rating: 4.8 },
    { id: 3, name: 'Denim Jacket', price: 89.99, category: 'fashion', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400', rating: 4.3 },
    { id: 4, name: 'Running Shoes', price: 129.99, category: 'sports', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', rating: 4.7 },
    { id: 5, name: 'Coffee Maker', price: 59.99, category: 'home', image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400', rating: 4.4 },
    { id: 6, name: 'Backpack', price: 49.99, category: 'fashion', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', rating: 4.6 },
    { id: 7, name: 'Desk Lamp', price: 39.99, category: 'home', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', rating: 4.2 },
    { id: 8, name: 'Yoga Mat', price: 29.99, category: 'sports', image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', rating: 4.5 }
];

// State
let cart = [];
let wishlist = [];
let currentCategory = 'all';

// DOM Elements
const productGrid = document.getElementById('productGrid');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const categoryCards = document.querySelectorAll('.category-card');
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');
const navbar = document.getElementById('navbar');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    renderProducts(products);
    updateCartUI();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    cartBtn.addEventListener('click', () => cartSidebar.classList.add('active'));
    closeCart.addEventListener('click', () => cartSidebar.classList.remove('active'));
    searchInput.addEventListener('input', handleSearch);
    sortSelect.addEventListener('change', handleSort);
    categoryCards.forEach(card => card.addEventListener('click', handleCategoryClick));
    mobileToggle.addEventListener('click', () => navLinks.classList.toggle('active'));
    
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
}

// Render Products
function renderProducts(productsToRender) {
    productGrid.innerHTML = productsToRender.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
                <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">❤️</button>
                <span class="badge-discount">-20%</span>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-rating">
                    ${'⭐'.repeat(Math.floor(product.rating))}
                    <span>(${product.rating})</span>
                </div>
                <div class="product-footer">
                    <div class="product-price">$${product.price}</div>
                    <button class="btn-add-cart" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showToast(`${product.name} added to cart!`);
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Update Cart UI
function updateCartUI() {
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price}</p>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-controls">
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Search
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(query) &&
        (currentCategory === 'all' || p.category === currentCategory)
    );
    renderProducts(filtered);
}

// Sort
function handleSort(e) {
    let sorted = [...products];
    
    switch(e.target.value) {
        case 'price-low':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    renderProducts(sorted);
}

// Category Filter
function handleCategoryClick(e) {
    const category = e.currentTarget.dataset.category;
    currentCategory = category;
    
    categoryCards.forEach(card => card.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    const filtered = products.filter(p => p.category === category);
    renderProducts(filtered);
}

// Wishlist
function toggleWishlist(productId) {
    const index = wishlist.indexOf(productId);
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(productId);
    }
    document.getElementById('wishlistCount').textContent = wishlist.length;
}

// Toast Notification
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// LocalStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
    }
}
