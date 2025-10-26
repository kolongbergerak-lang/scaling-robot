// Global variables
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProduct = null;
let currentQuantity = 1;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    updateCartBadge();
    setupEventListeners();
    startCountdownTimer();
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('productModal');
        if (event.target === modal) {
            closeModal();
        }
    };
});

// Load products from JSON file
async function loadProducts() {
    try {
        const response = await fetch('data/products.json');
        products = await response.json();
        displayProducts(products);
        displayFlashSaleProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to sample products if JSON fails to load
        products = getSampleProducts();
        displayProducts(products);
        displayFlashSaleProducts();
    }
}

// Get sample products (fallback)
function getSampleProducts() {
    return [
        {
            id: 1,
            title: "iPhone 15 Pro Max 256GB - Natural Titanium",
            price: 19999000,
            originalPrice: 21999000,
            discount: 9,
            rating: 4.8,
            reviews: 2847,
            image: "📱",
            category: "Elektronik",
            location: "Jakarta Pusat",
            sold: 1234,
            stock: 50
        },
        {
            id: 2,
            title: "Samsung Galaxy S24 Ultra 512GB",
            price: 18499000,
            originalPrice: 19999000,
            discount: 7,
            rating: 4.7,
            reviews: 1923,
            image: "📱",
            category: "Elektronik",
            location: "Bandung",
            sold: 876,
            stock: 35
        },
        {
            id: 3,
            title: "MacBook Air M2 13-inch",
            price: 16999000,
            originalPrice: 18999000,
            discount: 11,
            rating: 4.9,
            reviews: 1456,
            image: "💻",
            category: "Komputer",
            location: "Surabaya",
            sold: 543,
            stock: 25
        },
        {
            id: 4,
            title: "Nike Air Jordan 1 Retro High OG",
            price: 2499000,
            originalPrice: 2899000,
            discount: 14,
            rating: 4.6,
            reviews: 3421,
            image: "👟",
            category: "Fashion",
            location: "Jakarta Selatan",
            sold: 2134,
            stock: 100
        }
    ];
}

// Display products in grid
function displayProducts(productsToShow, containerId = 'productsGrid') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

// Display flash sale products (first 6 products)
function displayFlashSaleProducts() {
    const flashSaleProducts = products.slice(0, 6);
    displayProducts(flashSaleProducts, 'flashSaleProducts');
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => openProductModal(product);
    
    const discountBadge = product.discount ? 
        `<div class="discount-badge">-${product.discount}%</div>` : '';
    
    const stars = generateStars(product.rating);
    
    card.innerHTML = `
        <div class="product-image">
            ${discountBadge}
            <span style="font-size: 60px;">${product.image}</span>
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            <div class="product-price">
                <span class="current-price">Rp ${formatPrice(product.price)}</span>
                ${product.originalPrice ? 
                    `<span class="original-price">Rp ${formatPrice(product.originalPrice)}</span>` 
                    : ''
                }
            </div>
            <div class="product-rating">
                <span class="stars">${stars}</span>
                <span>(${product.reviews || 0})</span>
            </div>
            <div class="product-location">
                <i class="fas fa-map-marker-alt"></i> ${product.location}
            </div>
        </div>
        <div class="product-stats">
            <span>${product.sold || 0} terjual</span>
            <span><i class="fas fa-heart"></i></span>
        </div>
    `;
    
    return card;
}

// Generate star rating
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '⭐';
    }
    
    if (hasHalfStar) {
        stars += '⭐'; // Simplified - just add full star
    }
    
    return stars;
}

// Format price with thousand separators
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Open product modal
function openProductModal(product) {
    currentProduct = product;
    currentQuantity = 1;
    
    const modal = document.getElementById('productModal');
    const modalImage = document.getElementById('modalProductImage');
    const modalTitle = document.getElementById('modalProductTitle');
    const modalStars = document.getElementById('modalProductStars');
    const modalReviews = document.getElementById('modalProductReviews');
    const modalCurrentPrice = document.getElementById('modalCurrentPrice');
    const modalOriginalPrice = document.getElementById('modalOriginalPrice');
    const modalDiscount = document.getElementById('modalDiscount');
    const quantitySpan = document.getElementById('quantity');
    
    // Set modal content
    modalImage.style.fontSize = '200px';
    modalImage.innerHTML = product.image;
    modalTitle.textContent = product.title;
    modalStars.innerHTML = generateStars(product.rating);
    modalReviews.textContent = `(${product.reviews || 0} ulasan)`;
    modalCurrentPrice.textContent = `Rp ${formatPrice(product.price)}`;
    
    if (product.originalPrice) {
        modalOriginalPrice.textContent = `Rp ${formatPrice(product.originalPrice)}`;
        modalOriginalPrice.style.display = 'inline';
    } else {
        modalOriginalPrice.style.display = 'none';
    }
    
    if (product.discount) {
        modalDiscount.textContent = `-${product.discount}%`;
        modalDiscount.style.display = 'inline';
    } else {
        modalDiscount.style.display = 'none';
    }
    
    quantitySpan.textContent = currentQuantity;
    
    modal.style.display = 'block';
}

// Close product modal
function closeModal() {
    document.getElementById('productModal').style.display = 'none';
    currentProduct = null;
    currentQuantity = 1;
}

// Quantity controls
function increaseQuantity() {
    if (currentProduct && currentQuantity < currentProduct.stock) {
        currentQuantity++;
        document.getElementById('quantity').textContent = currentQuantity;
    }
}

function decreaseQuantity() {
    if (currentQuantity > 1) {
        currentQuantity--;
        document.getElementById('quantity').textContent = currentQuantity;
    }
}

// Add product to cart
function addToCart() {
    if (!currentProduct) return;
    
    const existingItem = cart.find(item => item.id === currentProduct.id);
    
    if (existingItem) {
        existingItem.quantity += currentQuantity;
    } else {
        cart.push({
            ...currentProduct,
            quantity: currentQuantity
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    updateCartDropdown();
    
    // Show success message
    showNotification('Produk berhasil ditambahkan ke keranjang!');
    closeModal();
}

// Update cart badge
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
}

// Update cart dropdown
function updateCartDropdown() {
    const cartItems = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Keranjang belanja kosong</p>';
        return;
    }
    
    cartItems.innerHTML = '';
    
    cart.slice(0, 3).forEach(item => { // Show only first 3 items
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                <span style="font-size: 20px;">${item.image}</span>
                <div style="flex: 1;">
                    <div style="font-size: 12px; font-weight: bold;">${item.title.substring(0, 30)}...</div>
                    <div style="font-size: 11px; color: #666;">${item.quantity}x Rp ${formatPrice(item.price)}</div>
                </div>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    if (cart.length > 3) {
        const moreItems = document.createElement('div');
        moreItems.style.textAlign = 'center';
        moreItems.style.padding = '8px';
        moreItems.style.fontSize = '12px';
        moreItems.style.color = '#666';
        moreItems.textContent = `+${cart.length - 3} produk lainnya`;
        cartItems.appendChild(moreItems);
    }
}

// Toggle cart dropdown
function toggleCart() {
    const dropdown = document.getElementById('cartDropdown');
    dropdown.classList.toggle('active');
    updateCartDropdown();
}

// Setup event listeners
function setupEventListeners() {
    // Close modal button
    document.querySelector('.close').addEventListener('click', closeModal);
    
    // Sort filter
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', function() {
            sortProducts(this.value);
        });
    }
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Load more button
    const loadMoreBtn = document.querySelector('.load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreProducts);
    }
    
    // Popular search tags
    const tags = document.querySelectorAll('.tag');
    tags.forEach(tag => {
        tag.addEventListener('click', function() {
            searchInput.value = this.textContent;
            handleSearch();
        });
    });
    
    // Category items
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => {
        item.addEventListener('click', function() {
            const category = this.textContent.trim();
            filterByCategory(category);
        });
    });
    
    // Close cart dropdown when clicking outside
    document.addEventListener('click', function(event) {
        const cartContainer = document.querySelector('.cart-container');
        const cartDropdown = document.getElementById('cartDropdown');
        
        if (!cartContainer.contains(event.target)) {
            cartDropdown.classList.remove('active');
        }
    });
}

// Handle search
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (searchTerm === '') {
        displayProducts(products);
        return;
    }
    
    const filteredProducts = products.filter(product => 
        product.title.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    displayProducts(filteredProducts);
    
    if (filteredProducts.length === 0) {
        document.getElementById('productsGrid').innerHTML = 
            '<div style="text-align: center; padding: 40px; color: #666;">Tidak ada produk yang ditemukan</div>';
    }
}

// Sort products
function sortProducts(sortBy) {
    let sortedProducts = [...products];
    
    switch(sortBy) {
        case 'newest':
            sortedProducts.sort((a, b) => b.id - a.id);
            break;
        case 'price-low':
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            sortedProducts.sort((a, b) => b.rating - a.rating);
            break;
        case 'popular':
        default:
            sortedProducts.sort((a, b) => (b.sold || 0) - (a.sold || 0));
            break;
    }
    
    displayProducts(sortedProducts);
}

// Filter by category
function filterByCategory(category) {
    const filteredProducts = products.filter(product => 
        product.category.toLowerCase().includes(category.toLowerCase()) ||
        category.toLowerCase().includes('elektronik') && (
            product.category.toLowerCase().includes('elektronik') ||
            product.category.toLowerCase().includes('komputer') ||
            product.category.toLowerCase().includes('gaming')
        )
    );
    
    displayProducts(filteredProducts);
}

// Load more products (simulation)
function loadMoreProducts() {
    // In a real app, this would load more products from server
    showNotification('Semua produk sudah dimuat');
}

// Start countdown timer
function startCountdownTimer() {
    const hoursSpan = document.getElementById('hours');
    const minutesSpan = document.getElementById('minutes');
    const secondsSpan = document.getElementById('seconds');
    
    if (!hoursSpan || !minutesSpan || !secondsSpan) return;
    
    let hours = 2;
    let minutes = 30;
    let seconds = 45;
    
    const timer = setInterval(() => {
        seconds--;
        
        if (seconds < 0) {
            seconds = 59;
            minutes--;
        }
        
        if (minutes < 0) {
            minutes = 59;
            hours--;
        }
        
        if (hours < 0) {
            clearInterval(timer);
            hours = 0;
            minutes = 0;
            seconds = 0;
        }
        
        hoursSpan.textContent = hours.toString().padStart(2, '0');
        minutesSpan.textContent = minutes.toString().padStart(2, '0');
        secondsSpan.textContent = seconds.toString().padStart(2, '0');
    }, 1000);
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: bold;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Initialize on page load
window.addEventListener('load', function() {
    // Hide loading spinner if exists
    const loader = document.querySelector('.loader');
    if (loader) {
        loader.style.display = 'none';
    }
    
    // Add fade-in animation to main content
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
