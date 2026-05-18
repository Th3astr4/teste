/**
 * Aether Premium E-Commerce Core Frontend JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let products = [];
  let cart = JSON.parse(localStorage.getItem('aether_cart')) || [];
  let currentCategory = 'all';
  let searchQuery = '';
  let sortBy = 'featured';

  // --- SELECTORS ---
  const header = document.getElementById('main-header');
  const productsGrid = document.getElementById('products-grid');
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const categoriesContainer = document.getElementById('categories-container');

  // Cart Drawer Selectors
  const cartToggleBtn = document.getElementById('cart-toggle');
  const cartCloseBtn = document.getElementById('cart-close');
  const cartDrawer = document.getElementById('cart-drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const emptyCartMessage = document.getElementById('empty-cart-message');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const drawerFooter = document.getElementById('drawer-footer');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartBadge = document.getElementById('cart-badge');
  const cartCountLabel = document.getElementById('cart-count');
  const shopNowBtn = document.getElementById('shop-now-btn');

  // Product Modal Selectors
  const productModal = document.getElementById('product-modal');
  const productModalClose = document.getElementById('product-modal-close');
  const modalProductDetail = document.getElementById('modal-product-detail');

  // Checkout Modal Selectors
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutModalClose = document.getElementById('checkout-modal-close');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutTotalPrice = document.getElementById('checkout-total-price');

  // Checkout Stepper Navigation
  const shippingNextBtn = document.getElementById('shipping-next-btn');
  const paymentBackBtn = document.getElementById('payment-back-btn');
  const submitOrderBtn = document.getElementById('submit-order-btn');
  const successCloseBtn = document.getElementById('success-close-btn');

  const step1 = document.getElementById('checkout-step-1');
  const step2 = document.getElementById('checkout-step-2');
  const step3 = document.getElementById('checkout-step-3');
  
  const stepInd1 = document.getElementById('step-ind-1');
  const stepInd2 = document.getElementById('step-ind-2');
  const stepInd3 = document.getElementById('step-ind-3');
  
  const stepLine1 = document.getElementById('step-line-1');
  const stepLine2 = document.getElementById('step-line-2');

  // Receipt Elements
  const receiptOrderId = document.getElementById('receipt-order-id');
  const receiptDelivery = document.getElementById('receipt-delivery');
  const receiptTotal = document.getElementById('receipt-total');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // --- INITIALIZATION ---
  init();

  function init() {
    fetchProducts();
    updateCartUI();
    setupEventListeners();
  }

  // --- FETCH PRODUCTS ---
  async function fetchProducts() {
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to load products from API');
      products = await response.json();
      renderProducts();
    } catch (error) {
      console.error(error);
      productsGrid.innerHTML = `
        <div class="loading-spinner-container">
          <svg class="icon" style="width: 3rem; height: 3rem; color: var(--error);" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <p>Failed to connect to Aether Servers. Make sure the Node.js backend is running.</p>
        </div>
      `;
      showToast('Could not load products. Please refresh.', 'error');
    }
  }

  // --- RENDER SHOP PRODUCTS ---
  function renderProducts() {
    // 1. Filter
    let filtered = products.filter(p => {
      const matchesCategory = currentCategory === 'all' || p.category.toLowerCase() === currentCategory.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    // 2. Sort
    if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } // "featured" keeps original order

    // 3. Render
    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div class="loading-spinner-container" style="grid-column: 1/-1;">
          <svg class="icon" style="width: 3.5rem; height: 3.5rem; color: var(--text-muted);" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <p>No products match your filters. Try a different search query!</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = filtered.map(product => {
      const stars = getStarRatingHTML(product.rating);
      const isOutOfStock = product.inStock <= 0;
      
      return `
        <article class="product-card" data-id="${product.id}">
          <div class="product-img-wrapper" onclick="openProductDetails(${product.id})">
            <img class="product-card-img" src="${product.image}" alt="${product.name}">
            ${isOutOfStock ? `<span class="stock-badge-out">Sold Out</span>` : ''}
            <span class="card-badge category-badge">${product.category}</span>
          </div>
          
          <div class="product-info">
            <div class="product-meta">
              <span class="product-category">${product.category}</span>
              <div class="product-rating">
                ${stars}
                <span>(${product.reviews})</span>
              </div>
            </div>
            
            <h3 class="product-title" onclick="openProductDetails(${product.id})" style="cursor:pointer;">${product.name}</h3>
            <p class="product-desc-snippet">${product.description}</p>
            
            <div class="product-actions">
              <span class="product-price">$${product.price.toFixed(2)}</span>
              <button 
                class="add-to-cart-btn" 
                onclick="addToCart(${product.id})" 
                ${isOutOfStock ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}
              >
                <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                ${isOutOfStock ? 'Sold Out' : 'Add to Bag'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Dynamic mouse hover glow coordinate mapping for premium microinteraction
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', `${x}px`);
        card.style.setProperty('--y', `${y}px`);
      });
    });
  }

  // Helper to generate star icons HTML
  function getStarRatingHTML(rating) {
    let starsHTML = '';
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        starsHTML += `<svg class="icon rating-star" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
      } else if (i === fullStars + 1 && hasHalf) {
        starsHTML += `
          <svg class="icon rating-star" viewBox="0 0 24 24" style="position:relative;">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="currentColor" stroke-width="2"></polygon>
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" clip-path="inset(0 50% 0 0)"></polygon>
          </svg>
        `;
      } else {
        starsHTML += `<svg class="icon rating-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
      }
    }
    return starsHTML;
  }

  // --- CART OPERATIONS ---
  window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingIndex = cart.findIndex(item => item.id === productId);
    if (existingIndex > -1) {
      if (cart[existingIndex].quantity >= product.inStock) {
        showToast(`Cannot add more. Only ${product.inStock} items are available in stock.`, 'info');
        return;
      }
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        maxStock: product.inStock
      });
    }

    saveCart();
    updateCartUI();
    showToast(`"${product.name}" added to shopping bag!`, 'success');
  };

  function saveCart() {
    localStorage.setItem('aether_cart', JSON.stringify(cart));
  }

  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Update Headers badges
    cartBadge.textContent = totalItems;
    cartCountLabel.textContent = totalItems;
    
    // Scale badge as feedback animation
    cartBadge.style.transform = 'scale(1.25)';
    setTimeout(() => cartBadge.style.transform = 'scale(1)', 200);

    // Toggle Empty Cart State
    if (cart.length === 0) {
      emptyCartMessage.style.display = 'flex';
      cartItemsContainer.style.display = 'none';
      drawerFooter.style.display = 'none';
    } else {
      emptyCartMessage.style.display = 'none';
      cartItemsContainer.style.display = 'flex';
      drawerFooter.style.display = 'block';

      // Render items
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-info">
            <h4 class="cart-item-title">${item.name}</h4>
            <span class="cart-item-price">$${item.price.toFixed(2)}</span>
            
            <div class="cart-item-actions">
              <div class="quantity-controller">
                <button class="qty-btn" onclick="adjustQuantity(${item.id}, -1)">−</button>
                <span class="qty-value">${item.quantity}</span>
                <button class="qty-btn" onclick="adjustQuantity(${item.id}, 1)">+</button>
              </div>
              <button class="cart-item-remove" onclick="removeCartItem(${item.id})">Remove</button>
            </div>
          </div>
        </div>
      `).join('');

      cartSubtotal.textContent = `$${totalPrice.toFixed(2)}`;
    }
  }

  window.adjustQuantity = function(productId, amount) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    if (amount > 0 && item.quantity >= item.maxStock) {
      showToast(`Limit reached. Only ${item.maxStock} items in stock.`, 'info');
      return;
    }

    item.quantity += amount;
    
    if (item.quantity <= 0) {
      cart.splice(itemIndex, 1);
    }

    saveCart();
    updateCartUI();
  };

  window.removeCartItem = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    showToast('Product removed from bag.', 'info');
  };

  // --- MODALS (PRODUCT DETAIL) ---
  window.openProductDetails = async function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const stars = getStarRatingHTML(product.rating);
    const specsHTML = Object.entries(product.specs).map(([key, val]) => `
      <div class="spec-item">
        <span class="spec-name">${key}</span>
        <span class="spec-value">${val}</span>
      </div>
    `).join('');

    const isOutOfStock = product.inStock <= 0;

    modalProductDetail.innerHTML = `
      <div class="modal-image-col">
        <div class="hero-card-glow" style="opacity: 0.2;"></div>
        <img src="${product.image}" alt="${product.name}" class="modal-product-img">
      </div>
      <div class="modal-info-col">
        <span class="category-badge" style="align-self: flex-start;">${product.category}</span>
        <h2>${product.name}</h2>
        
        <div class="modal-price-rating">
          <span class="modal-price">$${product.price.toFixed(2)}</span>
          <div class="product-rating">
            ${stars}
            <span>(${product.reviews} customer reviews)</span>
          </div>
        </div>
        
        <p class="modal-desc">${product.description}</p>
        
        <h4 class="modal-specs-title">Technical Specifications</h4>
        <div class="modal-specs">
          ${specsHTML}
        </div>
        
        <div class="modal-actions">
          <button 
            class="btn btn-primary" 
            style="flex: 1;" 
            onclick="addToCart(${product.id}); document.getElementById('product-modal').classList.remove('active');"
            ${isOutOfStock ? 'disabled style="opacity: 0.5;"' : ''}
          >
            <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            ${isOutOfStock ? 'Sold Out' : 'Add to Shopping Bag'}
          </button>
          <button class="btn btn-secondary" onclick="document.getElementById('product-modal').classList.remove('active');">Close</button>
        </div>
      </div>
    `;

    productModal.classList.add('active');
  };

  // --- MULTI-STEP CHECKOUT WIZARD ---
  function openCheckout() {
    if (cart.length === 0) {
      showToast('Your cart is empty. Add items before checking out.', 'info');
      return;
    }

    // Reset Form & Steps
    checkoutForm.reset();
    resetCheckoutSteps();

    // Calculate dynamic order price
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;

    // Close Cart Drawer & Open Checkout Modal
    cartDrawer.classList.remove('active');
    drawerOverlay.classList.remove('active');
    checkoutModal.classList.add('active');
  }

  function resetCheckoutSteps() {
    step1.classList.add('active');
    step2.classList.remove('active');
    step3.classList.remove('active');

    stepInd1.className = 'step-indicator active';
    stepInd2.className = 'step-indicator';
    stepInd3.className = 'step-indicator';

    stepLine1.className = 'step-line';
    stepLine2.className = 'step-line';

    submitOrderBtn.querySelector('.btn-text').style.display = 'inline';
    submitOrderBtn.querySelector('.btn-spinner').classList.add('hidden');
    submitOrderBtn.disabled = false;
  }

  function navigateToPayment() {
    // Basic Step 1 Validation
    const name = document.getElementById('shipping-name').value.trim();
    const email = document.getElementById('shipping-email').value.trim();
    const address = document.getElementById('shipping-address').value.trim();
    const city = document.getElementById('shipping-city').value.trim();
    const zip = document.getElementById('shipping-zip').value.trim();

    if (!name || !email || !address || !city || !zip) {
      showToast('Please fill out all required shipping fields.', 'error');
      return;
    }
    if (!validateEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    // Transite to Step 2
    step1.classList.remove('active');
    step2.classList.add('active');

    stepInd1.className = 'step-indicator completed';
    stepLine1.className = 'step-line completed';
    stepInd2.className = 'step-indicator active';
  }

  function navigateBackToShipping() {
    step2.classList.remove('active');
    step1.classList.add('active');

    stepInd1.className = 'step-indicator active';
    stepLine1.className = 'step-line';
    stepInd2.className = 'step-indicator';
  }

  // --- SUBMIT SECURE ORDER POST API ---
  async function submitCheckoutOrder(e) {
    e.preventDefault();

    // Step 2 Validation
    const cardNumber = document.getElementById('payment-card').value.replace(/\s+/g, '');
    const expiry = document.getElementById('payment-expiry').value.trim();
    const cvv = document.getElementById('payment-cvv').value.trim();

    if (!cardNumber || !expiry || !cvv) {
      showToast('Please enter your complete payment details.', 'error');
      return;
    }

    // Toggle loading animations on button
    submitOrderBtn.disabled = true;
    submitOrderBtn.querySelector('.btn-text').style.display = 'none';
    submitOrderBtn.querySelector('.btn-spinner').classList.remove('hidden');

    const customerData = {
      name: document.getElementById('shipping-name').value,
      email: document.getElementById('shipping-email').value,
      address: `${document.getElementById('shipping-address').value}, ${document.getElementById('shipping-city').value}, ${document.getElementById('shipping-zip').value}`
    };

    const paymentData = {
      cardNumber: cardNumber,
      expiry: expiry,
      cvv: cvv
    };

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customer: customerData,
          payment: paymentData,
          items: cart
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Server error occurred during checkout processing.');
      }

      // Success order execution
      if (result.success) {
        // Load receipt details
        receiptOrderId.textContent = result.orderId;
        receiptDelivery.textContent = result.summary.estimatedDelivery;
        receiptTotal.textContent = `$${result.summary.total}`;

        // Clear cart
        cart = [];
        saveCart();
        updateCartUI();

        // Animate Step indicators
        step2.classList.remove('active');
        step3.classList.add('active');

        stepInd2.className = 'step-indicator completed';
        stepLine2.className = 'step-line completed';
        stepInd3.className = 'step-indicator completed active';
        
        showToast('Order processed successfully!', 'success');
      } else {
        throw new Error('Unknown response state during payment check.');
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Checkout failed. Please try again.', 'error');
      
      // Reset button animations
      submitOrderBtn.disabled = false;
      submitOrderBtn.querySelector('.btn-text').style.display = 'inline';
      submitOrderBtn.querySelector('.btn-spinner').classList.add('hidden');
    }
  }

  // --- EVENTS SETUP ---
  function setupEventListeners() {
    // Scrolled header state
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });

    // Cart Drawer Toggle controls
    cartToggleBtn.addEventListener('click', () => {
      cartDrawer.classList.add('active');
      drawerOverlay.classList.add('active');
    });

    cartCloseBtn.addEventListener('click', closeCartDrawer);
    drawerOverlay.addEventListener('click', () => {
      closeCartDrawer();
      productModal.classList.remove('active');
      checkoutModal.classList.remove('active');
    });

    shopNowBtn.addEventListener('click', closeCartDrawer);

    function closeCartDrawer() {
      cartDrawer.classList.remove('active');
      drawerOverlay.classList.remove('active');
    }

    // Modal close hooks
    productModalClose.addEventListener('click', () => productModal.classList.remove('active'));
    checkoutModalClose.addEventListener('click', () => {
      if (!step3.classList.contains('active')) {
        if (confirm('Are you sure you want to cancel your checkout? Your bag state will be preserved.')) {
          checkoutModal.classList.remove('active');
        }
      } else {
        checkoutModal.classList.remove('active');
      }
    });

    // Esc Key closes all overlays
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        productModal.classList.remove('active');
        closeCartDrawer();
        checkoutModal.classList.remove('active');
      }
    });

    // Shop Live Filters
    categoriesContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-btn')) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.getAttribute('data-category');
        renderProducts();
      }
    });

    // live search inputs
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });

    // live sorting selectors
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      renderProducts();
    });

    // Checkout Navigation Triggers
    checkoutBtn.addEventListener('click', openCheckout);
    shippingNextBtn.addEventListener('click', navigateToPayment);
    paymentBackBtn.addEventListener('click', navigateBackToShipping);
    checkoutForm.addEventListener('submit', submitCheckoutOrder);
    successCloseBtn.addEventListener('click', () => {
      checkoutModal.classList.remove('active');
    });

    // Credit Card formatting helper
    const cardInput = document.getElementById('payment-card');
    cardInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 16) val = val.substring(0, 16);
      let formatted = val.match(/.{1,4}/g);
      e.target.value = formatted ? formatted.join(' ') : '';
    });

    // Expiry date formatting helper
    const expiryInput = document.getElementById('payment-expiry');
    expiryInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 4) val = val.substring(0, 4);
      if (val.length > 2) {
        e.target.value = val.substring(0, 2) + '/' + val.substring(2);
      } else {
        e.target.value = val;
      }
    });
  }

  // --- GENERAL UTILITIES ---
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Toast spawners
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconHTML = '';
    if (type === 'success') {
      iconHTML = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === 'error') {
      iconHTML = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    } else {
      iconHTML = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `
      ${iconHTML}
      <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Dismiss toast after 3.5 seconds
    setTimeout(() => {
      toast.style.animation = 'toast-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3500);
  }
});

// Injection of extra CSS rule for toast exiting
const style = document.createElement('style');
style.textContent = `
  @keyframes toast-out {
    to { transform: translateX(120%); opacity: 0; }
  }
`;
document.head.appendChild(style);
