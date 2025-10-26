// Cart functionality
class ShoppingCart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
        this.isOpen = false;
        this.init();
    }

    init() {
        this.updateDisplay();
        this.attachEventListeners();
    }

    attachEventListeners() {
        // Cart button click
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleCart();
            });
        }

        // Close cart when clicking outside
        document.addEventListener('click', (e) => {
            const cartContainer = document.querySelector('.cart-container');
            if (!cartContainer.contains(e.target) && this.isOpen) {
                this.closeCart();
            }
        });

        // View cart button
        const viewCartBtn = document.querySelector('.view-cart-btn');
        if (viewCartBtn) {
            viewCartBtn.addEventListener('click', () => {
                this.viewFullCart();
            });
        }
    }

    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
            if (existingItem.quantity > product.stock) {
                existingItem.quantity = product.stock;
                this.showNotification('Jumlah melebihi stok tersedia!', 'warning');
                return false;
            }
        } else {
            if (quantity > product.stock) {
                this.showNotification('Jumlah melebihi stok tersedia!', 'warning');
                return false;
            }
            this.items.push({
                ...product,
                quantity: quantity,
                addedAt: new Date().toISOString()
            });
        }

        this.saveToStorage();
        this.updateDisplay();
        this.showNotification('Produk berhasil ditambahkan ke keranjang!', 'success');
        return true;
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToStorage();
        this.updateDisplay();
        this.showNotification('Produk dihapus dari keranjang', 'info');
    }

    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        if (!item) return;

        if (newQuantity <= 0) {
            this.removeItem(productId);
            return;
        }

        if (newQuantity > item.stock) {
            this.showNotification('Jumlah melebihi stok tersedia!', 'warning');
            return;
        }

        item.quantity = newQuantity;
        this.saveToStorage();
        this.updateDisplay();
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateDisplay();
        this.showNotification('Keranjang berhasil dikosongkan', 'info');
    }

    toggleCart() {
        const dropdown = document.getElementById('cartDropdown');
        if (!dropdown) return;

        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            dropdown.classList.add('active');
            this.renderCartItems();
        } else {
            dropdown.classList.remove('active');
        }
    }

    closeCart() {
        const dropdown = document.getElementById('cartDropdown');
        if (dropdown) {
            dropdown.classList.remove('active');
            this.isOpen = false;
        }
    }

    renderCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;

        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart" style="font-size: 40px; color: #ddd; margin-bottom: 10px;"></i>
                    <p>Keranjang belanja kosong</p>
                    <p style="font-size: 12px; color: #999;">Yuk, mulai belanja sekarang!</p>
                </div>
            `;
            return;
        }

        const itemsToShow = this.items.slice(0, 3);
        let html = '';

        itemsToShow.forEach(item => {
            html += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-content">
                        <div class="cart-item-image">
                            <span style="font-size: 24px;">${item.image}</span>
                        </div>
                        <div class="cart-item-info">
                            <div class="cart-item-title">${this.truncateText(item.title, 35)}</div>
                            <div class="cart-item-price">
                                <span class="price">Rp ${this.formatPrice(item.price)}</span>
                                <span class="quantity">x${item.quantity}</span>
                            </div>
                        </div>
                        <div class="cart-item-actions">
                            <button class="remove-item" onclick="shoppingCart.removeItem(${item.id})" title="Hapus">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        if (this.items.length > 3) {
            html += `
                <div class="more-items">
                    <i class="fas fa-ellipsis-h"></i> +${this.items.length - 3} produk lainnya
                </div>
            `;
        }

        html += `
            <div class="cart-summary">
                <div class="cart-total">
                    <strong>Total: Rp ${this.formatPrice(this.getTotalPrice())}</strong>
                </div>
            </div>
        `;

        cartItemsContainer.innerHTML = html;
    }

    updateDisplay() {
        this.updateCartBadge();
        if (this.isOpen) {
            this.renderCartItems();
        }
    }

    updateCartBadge() {
        const badge = document.getElementById('cartBadge');
        if (!badge) return;

        const totalItems = this.getTotalItems();
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
        
        // Add animation when count changes
        if (totalItems > 0) {
            badge.classList.add('bounce');
            setTimeout(() => badge.classList.remove('bounce'), 300);
        }
    }

    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getItemsCount() {
        return this.items.length;
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
        
        // Also trigger custom event for other components
        window.dispatchEvent(new CustomEvent('cartUpdated', { 
            detail: { 
                items: this.items, 
                totalItems: this.getTotalItems(),
                totalPrice: this.getTotalPrice()
            } 
        }));
    }

    formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    truncateText(text, length) {
        return text.length > length ? text.substring(0, length) + '...' : text;
    }

    viewFullCart() {
        // Close dropdown first
        this.closeCart();
        
        // In a real application, this would navigate to cart page
        // For now, we'll show a detailed modal
        this.showCartModal();
    }

    showCartModal() {
        const modal = document.createElement('div');
        modal.className = 'modal cart-modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 900px;">
                <div class="modal-header">
                    <h2><i class="fas fa-shopping-cart"></i> Keranjang Belanja</h2>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    ${this.renderFullCartContent()}
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'block';

        // Event listeners for modal
        const closeBtn = modal.querySelector('.close');
        closeBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    renderFullCartContent() {
        if (this.items.length === 0) {
            return `
                <div class="empty-cart-full">
                    <i class="fas fa-shopping-cart" style="font-size: 80px; color: #ddd; margin-bottom: 20px;"></i>
                    <h3>Keranjang Belanja Kosong</h3>
                    <p>Belum ada produk yang ditambahkan ke keranjang</p>
                    <button class="cta-btn" onclick="document.body.removeChild(document.querySelector('.cart-modal'))">
                        Mulai Belanja
                    </button>
                </div>
            `;
        }

        let html = '<div class="cart-items-full">';
        
        this.items.forEach(item => {
            html += `
                <div class="cart-item-full" data-id="${item.id}">
                    <div class="item-image">
                        <span style="font-size: 40px;">${item.image}</span>
                    </div>
                    <div class="item-details">
                        <h4>${item.title}</h4>
                        <p class="item-category">${item.category}</p>
                        <div class="item-price-section">
                            <span class="item-price">Rp ${this.formatPrice(item.price)}</span>
                            ${item.originalPrice ? `<span class="item-original-price">Rp ${this.formatPrice(item.originalPrice)}</span>` : ''}
                        </div>
                    </div>
                    <div class="item-quantity">
                        <label>Jumlah:</label>
                        <div class="quantity-controls">
                            <button onclick="shoppingCart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="shoppingCart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                        </div>
                    </div>
                    <div class="item-subtotal">
                        <strong>Rp ${this.formatPrice(item.price * item.quantity)}</strong>
                    </div>
                    <div class="item-actions">
                        <button class="remove-btn" onclick="shoppingCart.removeItem(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        
        html += `
            <div class="cart-footer">
                <div class="cart-summary-full">
                    <div class="summary-row">
                        <span>Subtotal (${this.getTotalItems()} barang):</span>
                        <strong>Rp ${this.formatPrice(this.getTotalPrice())}</strong>
                    </div>
                    <div class="summary-row">
                        <span>Ongkos Kirim:</span>
                        <span>GRATIS</span>
                    </div>
                    <div class="summary-row total-row">
                        <strong>Total:</strong>
                        <strong class="total-price">Rp ${this.formatPrice(this.getTotalPrice())}</strong>
                    </div>
                </div>
                <div class="cart-actions-full">
                    <button class="clear-cart-btn" onclick="shoppingCart.clearCart(); document.body.removeChild(document.querySelector('.cart-modal'))">
                        Kosongkan Keranjang
                    </button>
                    <button class="checkout-btn">
                        <i class="fas fa-credit-card"></i> Checkout (${this.getTotalItems()})
                    </button>
                </div>
            </div>
        `;

        return html;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            error: 'fas fa-times-circle',
            info: 'fas fa-info-circle'
        };

        const colors = {
            success: '#28a745',
            warning: '#ffc107',
            error: '#dc3545',
            info: '#17a2b8'
        };

        notification.innerHTML = `
            <i class="${icons[type]}"></i>
            <span>${message}</span>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 10px;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 4000);

        // Manual close on click
        notification.addEventListener('click', () => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        });
    }

    // Get cart summary for checkout
    getCartSummary() {
        return {
            items: this.items,
            totalItems: this.getTotalItems(),
            totalPrice: this.getTotalPrice(),
            itemsCount: this.getItemsCount()
        };
    }

    // Validate cart before checkout
    validateCart() {
        const invalidItems = [];
        
        this.items.forEach(item => {
            if (item.quantity > item.stock) {
                invalidItems.push({
                    ...item,
                    issue: 'Quantity exceeds stock'
                });
            }
            if (item.quantity <= 0) {
                invalidItems.push({
                    ...item,
                    issue: 'Invalid quantity'
                });
            }
        });

        return {
            isValid: invalidItems.length === 0,
            invalidItems: invalidItems
        };
    }
}

// Initialize shopping cart
const shoppingCart = new ShoppingCart();

// Export for global access
window.shoppingCart = shoppingCart;

// Add CSS for cart animations and styles
const cartStyles = `
<style>
.cart-badge.bounce {
    animation: bounce 0.3s ease;
}

@keyframes bounce {
    0%, 20%, 60%, 100% {
        transform: translateY(0);
    }
    40% {
        transform: translateY(-3px);
    }
    80% {
        transform: translateY(-1px);
    }
}

.cart-item-content {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
}

.cart-item-image {
    flex-shrink: 0;
}

.cart-item-info {
    flex: 1;
}

.cart-item-title {
    font-size: 12px;
    font-weight: 500;
    margin-bottom: 4px;
    line-height: 1.3;
}

.cart-item-price {
    display: flex;
    align-items: center;
    gap: 8px;
}

.cart-item-price .price {
    font-size: 12px;
    font-weight: bold;
    color: #ee4d2d;
}

.cart-item-price .quantity {
    font-size: 11px;
    color: #666;
}

.cart-item-actions {
    flex-shrink: 0;
}

.remove-item {
    background: none;
    border: none;
    color: #999;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: all 0.2s;
}

.remove-item:hover {
    background: #f5f5f5;
    color: #ff4757;
}

.more-items {
    text-align: center;
    padding: 8px;
    font-size: 11px;
    color: #666;
    border-bottom: 1px solid #f0f0f0;
}

.cart-summary {
    padding: 10px 0;
    border-top: 1px solid #eee;
}

.cart-total {
    text-align: center;
    font-size: 14px;
    color: #ee4d2d;
}

.empty-cart {
    text-align: center;
    padding: 20px;
    color: #999;
}

/* Full cart modal styles */
.cart-modal .modal-content {
    max-height: 90vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #eee;
    position: sticky;
    top: 0;
    background: white;
    z-index: 1;
}

.cart-items-full {
    padding: 20px;
}

.cart-item-full {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
}

.item-image {
    flex-shrink: 0;
    width: 60px;
    text-align: center;
}

.item-details {
    flex: 1;
}

.item-details h4 {
    margin: 0 0 5px 0;
    font-size: 14px;
}

.item-category {
    font-size: 12px;
    color: #666;
    margin: 0 0 8px 0;
}

.item-price-section {
    display: flex;
    align-items: center;
    gap: 10px;
}

.item-price {
    font-size: 16px;
    font-weight: bold;
    color: #ee4d2d;
}

.item-original-price {
    font-size: 12px;
    color: #999;
    text-decoration: line-through;
}

.item-quantity label {
    display: block;
    font-size: 12px;
    margin-bottom: 5px;
}

.quantity-controls {
    display: flex;
    align-items: center;
    border: 1px solid #ddd;
    border-radius: 4px;
    width: fit-content;
}

.quantity-controls button {
    background: none;
    border: none;
    padding: 5px 10px;
    cursor: pointer;
    font-size: 14px;
}

.quantity-controls span {
    padding: 5px 10px;
    border-left: 1px solid #ddd;
    border-right: 1px solid #ddd;
    min-width: 40px;
    text-align: center;
    font-size: 14px;
}

.item-subtotal {
    font-size: 16px;
    font-weight: bold;
    color: #333;
    min-width: 120px;
    text-align: right;
}

.remove-btn {
    background: #ff4757;
    color: white;
    border: none;
    padding: 8px 10px;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s;
}

.remove-btn:hover {
    background: #ff3838;
}

.cart-footer {
    background: #f8f9fa;
    padding: 20px;
    border-top: 1px solid #eee;
    position: sticky;
    bottom: 0;
}

.cart-summary-full {
    margin-bottom: 15px;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.total-row {
    border-top: 1px solid #ddd;
    padding-top: 8px;
    font-size: 18px;
}

.total-price {
    color: #ee4d2d;
}

.cart-actions-full {
    display: flex;
    gap: 15px;
    justify-content: flex-end;
}

.clear-cart-btn {
    background: #6c757d;
    color: white;
    border: none;
    padding: 12px 20px;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s;
}

.clear-cart-btn:hover {
    background: #545b62;
}

.checkout-btn {
    background: #ee4d2d;
    color: white;
    border: none;
    padding: 12px 30px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    transition: background 0.2s;
}

.checkout-btn:hover {
    background: #d73527;
}

.empty-cart-full {
    text-align: center;
    padding: 40px 20px;
}

.empty-cart-full h3 {
    margin: 0 0 10px 0;
    color: #333;
}

.empty-cart-full p {
    color: #666;
    margin: 0 0 20px 0;
}

@media (max-width: 767px) {
    .cart-item-full {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }
    
    .item-subtotal {
        min-width: auto;
        text-align: left;
    }
    
    .cart-actions-full {
        flex-direction: column;
    }
    
    .clear-cart-btn,
    .checkout-btn {
        width: 100%;
    }
}
</style>
`;

// Inject cart styles
document.head.insertAdjacentHTML('beforeend', cartStyles);
