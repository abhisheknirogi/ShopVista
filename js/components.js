/* ============================================================
   Components — Reusable HTML Component Generators
   ============================================================ */

const Components = {

  /** Render the main navigation bar */
  renderNavbar() {
    const isLoggedIn = AuthStore.isLoggedIn();
    const cartCount = CartStore.getCount();
    const currentHash = window.location.hash || '#/';

    document.getElementById('main-navbar').innerHTML = `
      <div class="sv-navbar">
        <div class="container">
          <nav class="navbar navbar-expand-lg p-0">
            <a class="navbar-brand sv-brand" href="#/">
              <i class="bi bi-bag-heart-fill"></i>ShopVista
            </a>
            <button class="navbar-toggler border-0 shadow-none" type="button"
              data-bs-toggle="collapse" data-bs-target="#navContent"
              aria-controls="navContent" aria-expanded="false" aria-label="Toggle navigation">
              <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navContent">
              <ul class="navbar-nav ms-auto align-items-lg-center gap-1">
                <li class="nav-item">
                  <a class="nav-link sv-nav-link ${currentHash === '#/' ? 'active' : ''}" href="#/">
                    <i class="bi bi-house-door me-1"></i>Home
                  </a>
                </li>
                <li class="nav-item">
                  <a class="nav-link sv-nav-link ${currentHash === '#/cart' ? 'active' : ''}" href="#/cart" style="position:relative;">
                    <i class="bi bi-cart3 me-1"></i>Cart
                    <span id="cart-badge" class="cart-badge" style="display:${cartCount > 0 ? 'flex' : 'none'}">
                      ${cartCount}
                    </span>
                  </a>
                </li>
                <li class="nav-item">
                  ${isLoggedIn
                    ? `<a class="nav-link sv-nav-link" href="#" id="logout-btn">
                         <i class="bi bi-box-arrow-right me-1"></i>Logout
                       </a>`
                    : `<a class="nav-link sv-nav-link ${currentHash === '#/login' ? 'active' : ''}" href="#/login">
                         <i class="bi bi-person-circle me-1"></i>Login
                       </a>`
                  }
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </div>
    `;

    // Attach logout handler
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        AuthStore.logout();
        Components.showToast('Logged out successfully', 'success');
        Components.renderNavbar();
        window.location.hash = '#/';
      });
    }

    // Navbar scroll shadow
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('.sv-navbar');
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
    });
  },

  /**
   * Generate a product card HTML string
   * @param {Object} product - Product data
   * @returns {string} HTML string
   */
  productCard(product) {
    return `
      <div class="col">
        <div class="product-card" onclick="window.location.hash='#/product/${product.id}'" role="button">
          <div class="product-card-img">
            <span class="product-card-category">${product.category}</span>
            <img src="${product.image}" alt="${product.title}" loading="lazy" />
          </div>
          <div class="product-card-body">
            <div class="product-card-title">${product.title}</div>
            <div class="product-card-rating">
              <span class="stars">${Components.starRating(product.rating.rate)}</span>
              <span class="count">(${product.rating.count})</span>
            </div>
            <div class="product-card-footer">
              <span class="product-card-price">$${product.price.toFixed(2)}</span>
              <button class="btn-gradient btn-add-cart" data-id="${product.id}"
                onclick="event.stopPropagation(); Components.handleAddToCart(this, ${product.id})">
                <i class="bi bi-cart-plus me-1"></i>Add
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Handle add-to-cart button click with animation feedback
   * @param {HTMLElement} btn - The clicked button
   * @param {number} id - Product ID
   */
  handleAddToCart(btn, id) {
    // Find the product in cached data
    const product = window._cachedProducts?.find(p => p.id === id);
    if (!product) return;

    CartStore.addToCart(product);
    Components.showToast(`"${product.title.substring(0, 30)}..." added to cart`, 'success');

    // Button feedback animation
    const originalHTML = btn.innerHTML;
    btn.classList.add('btn-added');
    btn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Added!';
    setTimeout(() => {
      btn.classList.remove('btn-added');
      btn.innerHTML = originalHTML;
    }, 1200);
  },

  /**
   * Generate star rating HTML
   * @param {number} rate - Rating value (0-5)
   * @returns {string} HTML string of star icons
   */
  starRating(rate) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      if (rate >= i) {
        stars += '<i class="bi bi-star-fill"></i>';
      } else if (rate >= i - 0.5) {
        stars += '<i class="bi bi-star-half"></i>';
      } else {
        stars += '<i class="bi bi-star"></i>';
      }
    }
    return stars;
  },

  /**
   * Generate a cart item row HTML
   * @param {Object} item - Cart item
   * @returns {string} HTML string
   */
  cartItem(item) {
    const subtotal = (item.price * item.quantity).toFixed(2);
    return `
      <div class="cart-item" data-cart-id="${item.id}">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.title}" />
        </div>
        <div class="cart-item-info">
          <div class="cart-item-title" title="${item.title}">${item.title}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
        </div>
        <div class="qty-selector">
          <button onclick="Pages.changeQty(${item.id}, -1)" aria-label="Decrease quantity">
            <i class="bi bi-dash"></i>
          </button>
          <span class="qty-val">${item.quantity}</span>
          <button onclick="Pages.changeQty(${item.id}, 1)" aria-label="Increase quantity">
            <i class="bi bi-plus"></i>
          </button>
        </div>
        <div class="cart-item-subtotal">$${subtotal}</div>
        <button class="btn-icon danger" onclick="Pages.removeItem(${item.id})" aria-label="Remove item">
          <i class="bi bi-trash3"></i>
        </button>
      </div>
    `;
  },

  /** Render skeleton loading cards */
  skeletonCards(count = 8) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<div class="col"><div class="skeleton skeleton-card"></div></div>`;
    }
    return html;
  },

  /** Render a centered spinner */
  spinner() {
    return `
      <div class="spinner-wrap">
        <div class="spinner-border text-primary" role="status" style="width:3rem;height:3rem;">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
    `;
  },

  /**
   * Render an error message with retry button
   * @param {string} message - Error message
   * @param {string} retryFn - Global function name to call on retry
   * @returns {string} HTML string
   */
  errorMessage(message, retryFn) {
    return `
      <div class="error-state page-enter">
        <i class="bi bi-exclamation-triangle"></i>
        <h4>Oops! Something went wrong</h4>
        <p>${message}</p>
        <button class="btn-gradient" onclick="${retryFn}">
          <i class="bi bi-arrow-clockwise me-1"></i>Try Again
        </button>
      </div>
    `;
  },

  /** Render the footer */
  renderFooter() {
    document.getElementById('main-footer').innerHTML = `
      <div class="sv-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-4 col-md-6">
              <div class="footer-brand mb-2"><i class="bi bi-bag-heart-fill me-2"></i>ShopVista</div>
              <p class="mb-3" style="font-size:0.9rem;">Your premium destination for quality products at unbeatable prices. Shop with confidence.</p>
              <div class="footer-socials">
                <a href="#"><i class="bi bi-facebook"></i></a>
                <a href="#"><i class="bi bi-twitter-x"></i></a>
                <a href="#"><i class="bi bi-instagram"></i></a>
                <a href="#"><i class="bi bi-github"></i></a>
              </div>
            </div>
            <div class="col-lg-2 col-md-6">
              <h6>Shop</h6>
              <ul class="list-unstyled" style="font-size:0.88rem;">
                <li class="mb-2"><a href="#/">All Products</a></li>
                <li class="mb-2"><a href="#/">Electronics</a></li>
                <li class="mb-2"><a href="#/">Jewelry</a></li>
                <li class="mb-2"><a href="#/">Clothing</a></li>
              </ul>
            </div>
            <div class="col-lg-2 col-md-6">
              <h6>Account</h6>
              <ul class="list-unstyled" style="font-size:0.88rem;">
                <li class="mb-2"><a href="#/login">Login</a></li>
                <li class="mb-2"><a href="#/cart">Cart</a></li>
                <li class="mb-2"><a href="#">Wishlist</a></li>
                <li class="mb-2"><a href="#">Orders</a></li>
              </ul>
            </div>
            <div class="col-lg-4 col-md-6">
              <h6>Newsletter</h6>
              <p style="font-size:0.88rem;">Subscribe for exclusive deals and updates.</p>
              <div class="input-group">
                <input type="email" class="form-control" placeholder="Your email" style="border-radius:8px 0 0 8px;border:none;" />
                <button class="btn-gradient" style="border-radius:0 8px 8px 0;">Subscribe</button>
              </div>
            </div>
          </div>
          <hr />
          <div class="footer-bottom d-flex flex-wrap justify-content-between align-items-center">
            <span>&copy; ${new Date().getFullYear()} ShopVista. All rights reserved.</span>
            <span>Built with <i class="bi bi-heart-fill" style="color:var(--danger);"></i> using HTML, CSS & JS</span>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Show a toast notification
   * @param {string} message - Toast message
   * @param {string} type - 'success' or 'error'
   */
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-x-circle-fill';
    const toast = document.createElement('div');
    toast.className = `sv-toast ${type}`;
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    // Auto-remove after 2.5 seconds
    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 350);
    }, 2500);
  }
};
