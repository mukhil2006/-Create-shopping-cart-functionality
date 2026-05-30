/**
 * AETHER STORE - Application Logic
 * Implements cart, wishlist, search, filter, sort, checkout flow,
 * custom validations, toast alerts, and theme switching.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE MANAGEMENT ---
  let cart = [];
  let wishlist = [];
  let currentTheme = 'dark';
  
  const filters = {
    search: '',
    category: 'all',
    maxPrice: 600,
    sortBy: 'featured'
  };

  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 0.1 },
    'UPGRADE20': { type: 'percent', value: 0.2 },
    'FREESHIP': { type: 'shipping', value: 0 }
  };

  let appliedPromo = null;
  let activeDetailsProduct = null;
  let detailsQuantity = 1;
  let checkoutStep = 'shipping'; // shipping | payment | success
  let checkoutAddressInfo = {};

  // Default constants
  const TAX_RATE = 0.08;
  const STANDARD_SHIPPING_FEE = 15.00;
  const FREE_SHIPPING_THRESHOLD = 200.00;

  // --- DOM SELECTORS ---
  const productsGrid = document.getElementById('products-grid');
  const noProductsState = document.getElementById('no-products-state');
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const priceSlider = document.getElementById('price-slider');
  const priceLimitDisplay = document.getElementById('price-limit-display');
  const sortSelect = document.getElementById('sort-select');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const clearFiltersEmptyBtn = document.getElementById('clear-filters-empty-btn');
  const categoryButtons = document.querySelectorAll('.cat-btn');
  const currentCategoryBreadcrumb = document.getElementById('current-category-breadcrumb');
  const filteredCount = document.getElementById('filtered-count');

  // Badges
  const cartBadge = document.getElementById('cart-badge');
  const wishlistBadge = document.getElementById('wishlist-badge');

  // Cart Drawer
  const cartTriggerBtn = document.getElementById('cart-trigger-btn');
  const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');
  const emptyCartView = document.getElementById('empty-cart-view');
  const exploreStoreBtn = document.getElementById('explore-store-btn');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSummaryFooter = document.getElementById('cart-summary-footer');
  
  // Cart Summary Pricing
  const cartSubtotal = document.getElementById('cart-subtotal');
  const discountRow = document.getElementById('discount-row');
  const appliedPromoBadge = document.getElementById('applied-promo-badge');
  const cartDiscount = document.getElementById('cart-discount');
  const cartTax = document.getElementById('cart-tax');
  const cartShipping = document.getElementById('cart-shipping');
  const cartTotal = document.getElementById('cart-total');

  // Promo Controls
  const promoCodeInput = document.getElementById('promo-code-input');
  const promoApplyBtn = document.getElementById('promo-apply-btn');
  const promoStatusMsg = document.getElementById('promo-status-msg');

  // Product Details Modal
  const detailsModalOverlay = document.getElementById('details-modal-overlay');
  const detailsCloseBtn = document.getElementById('details-close-btn');
  const detailsImg = document.getElementById('details-img');
  const detailsCategoryBadge = document.getElementById('details-category-badge');
  const detailsTitle = document.getElementById('details-title');
  const detailsStars = document.getElementById('details-stars');
  const detailsReviewsCount = document.getElementById('details-reviews-count');
  const detailsPrice = document.getElementById('details-price');
  const detailsDescription = document.getElementById('details-description');
  const detailsSpecsList = document.getElementById('details-specs-list');
  const detailsQtyMinus = document.getElementById('details-qty-minus');
  const detailsQtyPlus = document.getElementById('details-qty-plus');
  const detailsQtyVal = document.getElementById('details-qty-val');
  const detailsAddToCartBtn = document.getElementById('details-add-to-cart-btn');

  // Checkout Modal
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutModalOverlay = document.getElementById('checkout-modal-overlay');
  const checkoutCloseBtn = document.getElementById('checkout-close-btn');
  const checkoutItemsList = document.getElementById('checkout-items-list');
  
  const checkoutSubtotal = document.getElementById('checkout-subtotal');
  const checkoutDiscountRow = document.getElementById('checkout-discount-row');
  const checkoutDiscount = document.getElementById('checkout-discount');
  const checkoutShipping = document.getElementById('checkout-shipping');
  const checkoutTax = document.getElementById('checkout-tax');
  const checkoutTotal = document.getElementById('checkout-total');
  const payAmountDisplay = document.getElementById('pay-amount-display');

  // Stepper Indicators
  const stepIndShipping = document.getElementById('step-ind-shipping');
  const stepIndPayment = document.getElementById('step-ind-payment');
  const stepIndSuccess = document.getElementById('step-ind-success');
  const stepLine1 = document.getElementById('step-line-1');
  const stepLine2 = document.getElementById('step-line-2');

  // Checkout Forms
  const shippingForm = document.getElementById('shipping-form');
  const paymentForm = document.getElementById('payment-form');
  const successScreen = document.getElementById('success-screen');
  const paymentBackBtn = document.getElementById('payment-back-btn');
  
  const shipEmail = document.getElementById('ship-email');
  const cardNumberInput = document.getElementById('card-number');
  const cardExpiryInput = document.getElementById('card-expiry');
  const cardCvvInput = document.getElementById('card-cvv');

  const successOrderId = document.getElementById('success-order-id');
  const successEmail = document.getElementById('success-email');
  const successDoneBtn = document.getElementById('success-done-btn');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // Theme Toggle Button
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const brandLogo = document.querySelector('.brand');

  // --- INITIALIZE APPLICATION ---
  function init() {
    loadLocalStorage();
    renderProducts();
    updateCartCount();
    updateWishlistCount();
    setupEventListeners();
    
    // Initialize Lucide Icons
    lucide.createIcons();
  }

  // --- LOCAL STORAGE WORKFLOW ---
  function loadLocalStorage() {
    try {
      const storedCart = localStorage.getItem('aether_cart');
      if (storedCart) {
        cart = JSON.parse(storedCart);
      }
      
      const storedWishlist = localStorage.getItem('aether_wishlist');
      if (storedWishlist) {
        wishlist = JSON.parse(storedWishlist);
      }

      const storedTheme = localStorage.getItem('aether_theme');
      if (storedTheme) {
        currentTheme = storedTheme;
      } else {
        // Fallback to system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        currentTheme = prefersDark ? 'dark' : 'light';
      }
      applyTheme(currentTheme);
    } catch (e) {
      console.error("Failed to load local storage state:", e);
    }
  }

  function saveCartToLocalStorage() {
    localStorage.setItem('aether_cart', JSON.stringify(cart));
  }

  function saveWishlistToLocalStorage() {
    localStorage.setItem('aether_wishlist', JSON.stringify(wishlist));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aether_theme', theme);
  }

  // --- TOAST NOTIFICATIONS ---
  function showToast(title, message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'danger') iconName = 'alert-triangle';

    toast.innerHTML = `
      <div class="toast-icon ${type}">
        <i data-lucide="${iconName}"></i>
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;

    toastContainer.appendChild(toast);
    lucide.createIcons();

    // Trigger animate-in after a micro-tick
    setTimeout(() => {
      toast.classList.add('active');
    }, 10);

    // Auto dismiss after 3 seconds
    setTimeout(() => {
      toast.classList.remove('active');
      // Remove element completely after animation completes
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // --- PRODUCTS RENDERING & CATALOG ---
  function renderProducts() {
    // Filter logic
    let filteredProducts = products.filter(p => {
      // Search filter
      const matchesSearch = p.title.toLowerCase().includes(filters.search.toLowerCase()) || 
                            p.description.toLowerCase().includes(filters.search.toLowerCase());
      // Category filter
      const matchesCategory = filters.category === 'all' || p.category === filters.category;
      // Price filter
      const matchesPrice = p.price <= filters.maxPrice;

      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sorting logic
    if (filters.sortBy === 'price-low') {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price-high') {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'rating') {
      filteredProducts.sort((a, b) => b.rating - a.rating);
    } // 'featured' keeps original array ordering

    // Update count display
    filteredCount.textContent = filteredProducts.length;

    // Render grid
    if (filteredProducts.length === 0) {
      productsGrid.style.display = 'none';
      noProductsState.style.display = 'flex';
    } else {
      productsGrid.style.display = 'grid';
      noProductsState.style.display = 'none';

      productsGrid.innerHTML = filteredProducts.map(p => {
        const isWishlisted = wishlist.includes(p.id);
        const ratingStars = generateStarsHTML(p.rating);

        return `
          <article class="product-card" data-id="${p.id}">
            <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${p.id}" aria-label="Toggle Wishlist">
              <i data-lucide="heart" ${isWishlisted ? 'fill="currentColor"' : ''}></i>
            </button>
            <div class="product-card-image" data-id="${p.id}">
              <img src="${p.image}" alt="${p.title}" loading="lazy">
            </div>
            <div class="product-card-content">
              <span class="product-category">${p.category.replace('-', ' ')}</span>
              <h3 class="product-title" data-id="${p.id}">${p.title}</h3>
              <div class="product-rating">
                <div class="stars">${ratingStars}</div>
                <span class="reviews-count">(${p.reviewsCount})</span>
              </div>
              <div class="product-card-footer">
                <span class="product-price">$${p.price.toFixed(2)}</span>
                <button class="add-cart-btn" data-id="${p.id}" aria-label="Add to cart">
                  <i data-lucide="shopping-cart"></i>
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
      
      // Update icons for the newly injected cards
      lucide.createIcons();
    }
  }

  function generateStarsHTML(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let starsHTML = '';
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        starsHTML += '<i data-lucide="star" fill="currentColor"></i>';
      } else if (i === fullStars + 1 && hasHalf) {
        // Simplified rendering for simplicity: let's use the outline star, or if Lucide support is there: star-half
        starsHTML += '<i data-lucide="star-half" fill="currentColor"></i>';
      } else {
        starsHTML += '<i data-lucide="star"></i>';
      }
    }
    return starsHTML;
  }

  // --- CART MANAGEMENT ---
  function addToCart(productId, quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.product.id === productId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ product, quantity });
    }

    saveCartToLocalStorage();
    updateCartCount();
    renderCartDrawer();
    showToast("Added to Cart", `${product.title} has been added.`, "success");
  }

  function removeFromCart(productId) {
    const itemIndex = cart.findIndex(item => item.product.id === productId);
    if (itemIndex > -1) {
      const itemTitle = cart[itemIndex].product.title;
      cart.splice(itemIndex, 1);
      saveCartToLocalStorage();
      updateCartCount();
      renderCartDrawer();
      showToast("Removed from Cart", `${itemTitle} has been removed.`, "danger");
    }
  }

  function updateQuantity(productId, amount) {
    const item = cart.find(item => item.product.id === productId);
    if (!item) return;

    const newQty = item.quantity + amount;
    if (newQty <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = newQty;
      saveCartToLocalStorage();
      updateCartCount();
      renderCartDrawer();
    }
  }

  function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    appliedPromo = null;
    promoCodeInput.value = '';
    promoStatusMsg.className = 'promo-msg';
    promoStatusMsg.textContent = '';
    
    saveCartToLocalStorage();
    updateCartCount();
    renderCartDrawer();
    showToast("Cart Cleared", "All items have been removed from your cart.", "info");
  }

  function updateCartCount() {
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartBadge.textContent = totalCount;
    
    // Animate badge slightly on change
    cartBadge.classList.add('pulse');
    setTimeout(() => cartBadge.classList.remove('pulse'), 300);
  }

  function updateWishlistCount() {
    wishlistBadge.textContent = wishlist.length;
    wishlistBadge.classList.add('pulse');
    setTimeout(() => wishlistBadge.classList.remove('pulse'), 300);
  }

  function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const index = wishlist.indexOf(productId);
    if (index > -1) {
      wishlist.splice(index, 1);
      showToast("Removed from Wishlist", `${product.title} removed.`, "info");
    } else {
      wishlist.push(productId);
      showToast("Added to Wishlist", `${product.title} saved to wishlist.`, "success");
    }

    saveWishlistToLocalStorage();
    updateWishlistCount();
    renderProducts();
  }

  // --- CART DRAWER RENDERING ---
  function renderCartDrawer() {
    if (cart.length === 0) {
      emptyCartView.style.display = 'flex';
      cartItemsList.style.display = 'none';
      cartSummaryFooter.style.display = 'none';
    } else {
      emptyCartView.style.display = 'none';
      cartItemsList.style.display = 'flex';
      cartSummaryFooter.style.display = 'block';

      cartItemsList.innerHTML = cart.map(item => {
        const itemTotal = item.product.price * item.quantity;
        return `
          <div class="cart-item" data-id="${item.product.id}">
            <div class="cart-item-img">
              <img src="${item.product.image}" alt="${item.product.title}">
            </div>
            <div class="cart-item-details">
              <div class="cart-item-title">${item.product.title}</div>
              <div class="cart-item-price">$${item.product.price.toFixed(2)}</div>
              <div class="cart-item-controls">
                <div class="quantity-controls">
                  <button class="qty-btn item-qty-minus" data-id="${item.product.id}" aria-label="Decrease quantity">
                    <i data-lucide="minus"></i>
                  </button>
                  <span class="qty-val">${item.quantity}</span>
                  <button class="qty-btn item-qty-plus" data-id="${item.product.id}" aria-label="Increase quantity">
                    <i data-lucide="plus"></i>
                  </button>
                </div>
              </div>
            </div>
            <div class="cart-item-actions">
              <button class="item-remove-btn" data-id="${item.product.id}" aria-label="Remove item">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');

      lucide.createIcons();
      updatePricingSummary();
    }
  }

  function updatePricingSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    
    // Promos Calculation
    let discount = 0;
    let shipping = STANDARD_SHIPPING_FEE;

    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      shipping = 0;
    }

    if (appliedPromo) {
      const promo = PROMO_CODES[appliedPromo];
      if (promo.type === 'percent') {
        discount = subtotal * promo.value;
      } else if (promo.type === 'shipping') {
        shipping = promo.value;
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * TAX_RATE;
    const total = taxableAmount + tax + shipping;

    // Render calculations to Drawer Footer
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    
    if (discount > 0) {
      discountRow.style.display = 'flex';
      appliedPromoBadge.textContent = appliedPromo;
      cartDiscount.textContent = `-$${discount.toFixed(2)}`;
    } else {
      discountRow.style.display = 'none';
    }

    cartTax.textContent = `$${tax.toFixed(2)}`;
    cartShipping.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
    cartTotal.textContent = `$${total.toFixed(2)}`;
  }

  // --- DETAILS MODAL VIEW ---
  function openDetailsModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    activeDetailsProduct = product;
    detailsQuantity = 1;
    detailsQtyVal.textContent = detailsQuantity;

    detailsImg.src = product.image;
    detailsImg.alt = product.title;
    detailsCategoryBadge.textContent = product.category.replace('-', ' ');
    detailsTitle.textContent = product.title;
    detailsStars.innerHTML = generateStarsHTML(product.rating);
    detailsReviewsCount.textContent = `(${product.reviewsCount} customer reviews)`;
    detailsPrice.textContent = `$${product.price.toFixed(2)}`;
    detailsDescription.textContent = product.description;

    // Specs List
    detailsSpecsList.innerHTML = product.specs.map(spec => `
      <li>${spec}</li>
    `).join('');

    lucide.createIcons();

    // Toggle accessibility and class
    detailsModalOverlay.setAttribute('aria-hidden', 'false');
    detailsModalOverlay.classList.add('active');
  }

  function closeDetailsModal() {
    detailsModalOverlay.setAttribute('aria-hidden', 'true');
    detailsModalOverlay.classList.remove('active');
    activeDetailsProduct = null;
  }

  // --- CHECKOUT PROCESS ---
  function openCheckoutModal() {
    if (cart.length === 0) return;
    
    // Render Order Summary Sidebar on the right
    renderCheckoutSummary();

    // Reset steps
    checkoutStep = 'shipping';
    showCheckoutStep(checkoutStep);

    checkoutModalOverlay.setAttribute('aria-hidden', 'false');
    checkoutModalOverlay.classList.add('active');
    
    // Pre-populate if we have cached email
    if (checkoutAddressInfo.email) {
      document.getElementById('ship-name').value = checkoutAddressInfo.name || '';
      shipEmail.value = checkoutAddressInfo.email;
      document.getElementById('ship-address').value = checkoutAddressInfo.address || '';
      document.getElementById('ship-city').value = checkoutAddressInfo.city || '';
      document.getElementById('ship-zip').value = checkoutAddressInfo.zip || '';
    }
  }

  function closeCheckoutModal() {
    checkoutModalOverlay.setAttribute('aria-hidden', 'true');
    checkoutModalOverlay.classList.remove('active');
  }

  function renderCheckoutSummary() {
    checkoutItemsList.innerHTML = cart.map(item => `
      <div class="checkout-item-mini">
        <div class="mini-title-qty"><span>${item.quantity}x</span> ${item.product.title}</div>
        <div class="checkout-item-mini-price">$${(item.product.price * item.quantity).toFixed(2)}</div>
      </div>
    `).join('');

    const subtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    
    let discount = 0;
    let shipping = STANDARD_SHIPPING_FEE;

    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      shipping = 0;
    }

    if (appliedPromo) {
      const promo = PROMO_CODES[appliedPromo];
      if (promo.type === 'percent') {
        discount = subtotal * promo.value;
      } else if (promo.type === 'shipping') {
        shipping = promo.value;
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * TAX_RATE;
    const total = taxableAmount + tax + shipping;

    // Apply values
    checkoutSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    if (discount > 0) {
      checkoutDiscountRow.style.display = 'flex';
      checkoutDiscount.textContent = `-$${discount.toFixed(2)}`;
    } else {
      checkoutDiscountRow.style.display = 'none';
    }
    checkoutShipping.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
    checkoutTax.textContent = `$${tax.toFixed(2)}`;
    checkoutTotal.textContent = `$${total.toFixed(2)}`;
    payAmountDisplay.textContent = `$${total.toFixed(2)}`;
  }

  function showCheckoutStep(step) {
    shippingForm.style.display = 'none';
    paymentForm.style.display = 'none';
    successScreen.style.display = 'none';

    // Reset indicator classes
    stepIndShipping.className = 'step';
    stepIndPayment.className = 'step';
    stepIndSuccess.className = 'step';
    stepLine1.className = 'step-line';
    stepLine2.className = 'step-line';

    if (step === 'shipping') {
      shippingForm.style.display = 'block';
      stepIndShipping.classList.add('active');
    } else if (step === 'payment') {
      paymentForm.style.display = 'block';
      
      stepIndShipping.classList.add('completed');
      stepLine1.classList.add('completed');
      stepIndPayment.classList.add('active');
    } else if (step === 'success') {
      successScreen.style.display = 'block';
      
      stepIndShipping.classList.add('completed');
      stepLine1.classList.add('completed');
      stepIndPayment.classList.add('completed');
      stepLine2.classList.add('completed');
      stepIndSuccess.classList.add('completed');
    }
  }

  // --- EVENTS SETUP ---
  function setupEventListeners() {
    // Search inputs
    searchInput.addEventListener('input', (e) => {
      filters.search = e.target.value;
      if (filters.search.length > 0) {
        clearSearchBtn.style.display = 'block';
      } else {
        clearSearchBtn.style.display = 'none';
      }
      renderProducts();
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      filters.search = '';
      clearSearchBtn.style.display = 'none';
      renderProducts();
    });

    // Category buttons
    categoryButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        filters.category = btn.getAttribute('data-category');
        currentCategoryBreadcrumb.textContent = btn.innerText.trim();
        renderProducts();
      });
    });

    // Price range slider
    priceSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      filters.maxPrice = val;
      priceLimitDisplay.textContent = `Max: $${val}`;
      renderProducts();
    });

    // Sorting selector
    sortSelect.addEventListener('change', (e) => {
      filters.sortBy = e.target.value;
      renderProducts();
    });

    // Reset filters buttons
    const handleResetFilters = () => {
      searchInput.value = '';
      filters.search = '';
      clearSearchBtn.style.display = 'none';

      priceSlider.value = 600;
      filters.maxPrice = 600;
      priceLimitDisplay.textContent = 'Max: $600';

      sortSelect.value = 'featured';
      filters.sortBy = 'featured';

      categoryButtons.forEach(b => b.classList.remove('active'));
      const allBtn = document.querySelector('.cat-btn[data-category="all"]');
      if (allBtn) allBtn.classList.add('active');
      filters.category = 'all';
      currentCategoryBreadcrumb.textContent = 'All Products';

      renderProducts();
      showToast("Filters Reset", "Catalog shows all products.", "info");
    };

    resetFiltersBtn.addEventListener('click', handleResetFilters);
    clearFiltersEmptyBtn.addEventListener('click', handleResetFilters);

    // Event delegation on products grid
    productsGrid.addEventListener('click', (e) => {
      // Find parent with product ID
      const card = e.target.closest('.product-card');
      if (!card) return;

      const productId = parseInt(card.getAttribute('data-id'));

      // If clicked on quick-add cart button
      if (e.target.closest('.add-cart-btn')) {
        e.stopPropagation();
        addToCart(productId, 1);
        return;
      }

      // If clicked on wishlist button
      if (e.target.closest('.wishlist-btn')) {
        e.stopPropagation();
        toggleWishlist(productId);
        return;
      }

      // If clicked on details-trigger triggers (image, title)
      if (e.target.closest('.product-card-image') || e.target.closest('.product-title')) {
        openDetailsModal(productId);
      }
    });

    // Brand click returns to main screen
    brandLogo.addEventListener('click', () => {
      handleResetFilters();
      closeDetailsModal();
      closeCheckoutModal();
      cartDrawerOverlay.classList.remove('active');
      cartDrawerOverlay.setAttribute('aria-hidden', 'true');
    });

    // Cart Drawer Toggle
    cartTriggerBtn.addEventListener('click', () => {
      renderCartDrawer();
      cartDrawerOverlay.classList.add('active');
      cartDrawerOverlay.setAttribute('aria-hidden', 'false');
    });

    cartCloseBtn.addEventListener('click', () => {
      cartDrawerOverlay.classList.remove('active');
      cartDrawerOverlay.setAttribute('aria-hidden', 'true');
    });

    cartDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === cartDrawerOverlay) {
        cartDrawerOverlay.classList.remove('active');
        cartDrawerOverlay.setAttribute('aria-hidden', 'true');
      }
    });

    exploreStoreBtn.addEventListener('click', () => {
      cartDrawerOverlay.classList.remove('active');
      cartDrawerOverlay.setAttribute('aria-hidden', 'true');
    });

    // Cart clear
    clearCartBtn.addEventListener('click', clearCart);

    // Cart quantity & delete controls inside Drawer (event delegation)
    cartItemsList.addEventListener('click', (e) => {
      const btn = e.target.closest('.qty-btn, .item-remove-btn');
      if (!btn) return;

      const productId = parseInt(btn.getAttribute('data-id'));
      if (btn.classList.contains('item-qty-minus')) {
        updateQuantity(productId, -1);
      } else if (btn.classList.contains('item-qty-plus')) {
        updateQuantity(productId, 1);
      } else if (btn.classList.contains('item-remove-btn')) {
        removeFromCart(productId);
      }
    });

    // Apply promo code
    promoApplyBtn.addEventListener('click', () => {
      const code = promoCodeInput.value.trim().toUpperCase();
      
      if (!code) {
        promoStatusMsg.className = 'promo-msg error';
        promoStatusMsg.textContent = 'Please enter a code.';
        return;
      }

      if (PROMO_CODES[code]) {
        appliedPromo = code;
        updatePricingSummary();
        promoStatusMsg.className = 'promo-msg success';
        promoStatusMsg.textContent = `Promo code "${code}" applied successfully!`;
        showToast("Coupon Applied", `Coupon "${code}" saved.`, "success");
      } else {
        promoStatusMsg.className = 'promo-msg error';
        promoStatusMsg.textContent = 'Invalid promo code. Try WELCOME10 or FREESHIP';
      }
    });

    // Detail Modal actions
    detailsQtyMinus.addEventListener('click', () => {
      if (detailsQuantity > 1) {
        detailsQuantity--;
        detailsQtyVal.textContent = detailsQuantity;
      }
    });

    detailsQtyPlus.addEventListener('click', () => {
      detailsQuantity++;
      detailsQtyVal.textContent = detailsQuantity;
    });

    detailsAddToCartBtn.addEventListener('click', () => {
      if (activeDetailsProduct) {
        addToCart(activeDetailsProduct.id, detailsQuantity);
        closeDetailsModal();
      }
    });

    detailsCloseBtn.addEventListener('click', closeDetailsModal);
    
    detailsModalOverlay.addEventListener('click', (e) => {
      if (e.target === detailsModalOverlay) {
        closeDetailsModal();
      }
    });

    // Checkout modal actions
    checkoutBtn.addEventListener('click', () => {
      cartDrawerOverlay.classList.remove('active');
      cartDrawerOverlay.setAttribute('aria-hidden', 'true');
      openCheckoutModal();
    });

    checkoutCloseBtn.addEventListener('click', closeCheckoutModal);

    checkoutModalOverlay.addEventListener('click', (e) => {
      // Don't close if payment succeeded (must explicitly press done to clear cart)
      if (e.target === checkoutModalOverlay && checkoutStep !== 'success') {
        closeCheckoutModal();
      }
    });

    // Shipping Form Submit
    shippingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Save details cache
      checkoutAddressInfo = {
        name: document.getElementById('ship-name').value.trim(),
        email: shipEmail.value.trim(),
        address: document.getElementById('ship-address').value.trim(),
        city: document.getElementById('ship-city').value.trim(),
        zip: document.getElementById('ship-zip').value.trim(),
      };

      // Proceed to Step 2
      checkoutStep = 'payment';
      showCheckoutStep(checkoutStep);
    });

    // Card Input Auto Formatting
    cardNumberInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      let formattedValue = '';
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
          formattedValue += ' ';
        }
        formattedValue += value[i];
      }
      e.target.value = formattedValue;
    });

    cardExpiryInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      if (value.length > 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
      } else {
        e.target.value = value;
      }
    });

    cardCvvInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    });

    // Payment Back Button
    paymentBackBtn.addEventListener('click', () => {
      checkoutStep = 'shipping';
      showCheckoutStep(checkoutStep);
    });

    // Payment Form Submit
    paymentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const cardNum = cardNumberInput.value.replace(/\s+/g, '');
      const expiry = cardExpiryInput.value.trim();
      const cvv = cardCvvInput.value.trim();

      // Card basic validation length
      if (cardNum.length < 16) {
        showToast("Validation Error", "Please check your card number details.", "danger");
        return;
      }
      if (expiry.length < 5) {
        showToast("Validation Error", "Please check expiration format (MM/YY).", "danger");
        return;
      }
      if (cvv.length < 3) {
        showToast("Validation Error", "CVV should be 3 or 4 digits.", "danger");
        return;
      }

      // Show payment loading state
      const submitBtn = paymentForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i data-lucide="loader-2" class="spin"></i> Processing...';
      lucide.createIcons();

      setTimeout(() => {
        // Success workflow
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
        
        // Generate random order id
        const orderId = `AETH-${Math.floor(10000 + Math.random() * 90000)}`;
        successOrderId.textContent = orderId;
        successEmail.textContent = checkoutAddressInfo.email;

        // Transition step
        checkoutStep = 'success';
        showCheckoutStep(checkoutStep);
        showToast("Payment Complete", "Thank you for your purchase!", "success");
      }, 2000);
    });

    // Success Screen Done
    successDoneBtn.addEventListener('click', () => {
      // Clear cart completely
      cart = [];
      appliedPromo = null;
      promoCodeInput.value = '';
      promoStatusMsg.textContent = '';
      promoStatusMsg.className = 'promo-msg';

      saveCartToLocalStorage();
      updateCartCount();
      closeCheckoutModal();
      
      // Reset forms
      shippingForm.reset();
      paymentForm.reset();
      
      // Update catalog and sidebar displays
      renderProducts();
    });

    // Theme toggle listener
    themeToggleBtn.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(currentTheme);
      showToast("Theme Updated", `Switched to ${currentTheme} mode.`, "info");
    });
  }

  // --- RUN APP ---
  init();
});
