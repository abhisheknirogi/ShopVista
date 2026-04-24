/* ============================================================
   Pages — Page Renderers (Home, Product Detail, Cart, Login)
   ============================================================ */

const Pages = {

  // ==================== HOME PAGE ====================
  async renderHome() {
    const app = document.getElementById('app');

    // Show hero + skeleton while loading
    app.innerHTML = `
      ${Pages.heroSection()}
      <div class="container" style="margin-top:-1.5rem;position:relative;z-index:2;">
        <div id="category-bar" class="category-bar mb-4"></div>
        <div id="product-grid" class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          ${Components.skeletonCards(8)}
        </div>
      </div>
    `;

    try {
      // Fetch products and categories in parallel
      const [products, categories] = await Promise.all([
        Api.getProducts(),
        Api.getCategories()
      ]);

      // Cache products globally for add-to-cart lookups
      window._cachedProducts = products;
      window._allProducts = products;
      window._currentCategory = 'all';
      window._searchQuery = '';

      // Render category pills
      Pages.renderCategories(categories);

      // Render products grid
      Pages.renderProductGrid(products);

      // Attach search handler
      const searchInput = document.getElementById('hero-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          window._searchQuery = e.target.value.toLowerCase();
          Pages.filterAndRender();
        });
      }

    } catch (err) {
      document.getElementById('product-grid').innerHTML =
        Components.errorMessage(err.message, 'Pages.renderHome()');
    }
  },

  /** Hero section with search bar */
  heroSection() {
    return `
      <section class="hero-section">
        <div class="container">
          <h1 class="page-enter">Discover Premium Products</h1>
          <p class="page-enter" style="animation-delay:0.1s;">Curated collections at unbeatable prices</p>
          <div class="hero-search page-enter" style="animation-delay:0.2s;">
            <i class="bi bi-search"></i>
            <input type="text" id="hero-search" placeholder="Search products..." autocomplete="off" />
          </div>
        </div>
      </section>
    `;
  },

  /** Render category filter pills */
  renderCategories(categories) {
    const bar = document.getElementById('category-bar');
    if (!bar) return;

    let html = `<button class="category-pill active" data-cat="all">All Products</button>`;
    categories.forEach(cat => {
      html += `<button class="category-pill" data-cat="${cat}">${cat}</button>`;
    });
    bar.innerHTML = html;

    // Attach click handlers
    bar.querySelectorAll('.category-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        bar.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        window._currentCategory = pill.dataset.cat;
        Pages.filterAndRender();
      });
    });
  },

  /** Filter products by category + search, then render */
  filterAndRender() {
    let filtered = window._allProducts || [];
    const cat = window._currentCategory;
    const query = window._searchQuery;

    if (cat && cat !== 'all') {
      filtered = filtered.filter(p => p.category === cat);
    }
    if (query) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }
    Pages.renderProductGrid(filtered);
  },

  /** Render the product grid from an array */
  renderProductGrid(products) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-search"></i>
            <h4>No products found</h4>
            <p>Try a different search term or category.</p>
          </div>
        </div>`;
      return;
    }

    grid.innerHTML = products.map((p, i) => {
      const card = Components.productCard(p);
      // Stagger animation delay
      return card.replace('class="col"', `class="col page-enter" style="animation-delay:${i * 0.05}s"`);
    }).join('');
  },


  // ==================== PRODUCT DETAIL PAGE ====================
  async renderProductDetail(id) {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="container py-5">${Components.spinner()}</div>`;

    try {
      const product = await Api.getProduct(id);

      // Cache this product for add-to-cart
      if (!window._cachedProducts) window._cachedProducts = [];
      if (!window._cachedProducts.find(p => p.id === product.id)) {
        window._cachedProducts.push(product);
      }

      // Store detail quantity
      window._detailQty = 1;

      app.innerHTML = `
        <div class="container py-5 page-enter">
          <!-- Breadcrumb -->
          <div class="sv-breadcrumb">
            <a href="#/"><i class="bi bi-house-door"></i> Home</a>
            <i class="bi bi-chevron-right" style="font-size:0.7rem;"></i>
            <span style="text-transform:capitalize;">${product.category}</span>
            <i class="bi bi-chevron-right" style="font-size:0.7rem;"></i>
            <span>${product.title.substring(0, 40)}...</span>
          </div>

          <div class="row g-4 g-lg-5">
            <!-- Product Image -->
            <div class="col-lg-6">
              <div class="detail-img-wrap pop-in">
                <img src="${product.image}" alt="${product.title}" />
              </div>
            </div>

            <!-- Product Info -->
            <div class="col-lg-6 detail-info">
              <span class="detail-category">${product.category}</span>
              <h1 class="detail-title">${product.title}</h1>

              <!-- Rating -->
              <div class="d-flex align-items-center gap-2 my-2">
                <span style="color:var(--warning);">${Components.starRating(product.rating.rate)}</span>
                <span class="text-muted" style="font-size:0.9rem;">
                  ${product.rating.rate} (${product.rating.count} reviews)
                </span>
              </div>

              <div class="detail-price">$${product.price.toFixed(2)}</div>

              <p class="detail-desc">${product.description}</p>

              <!-- Quantity Selector -->
              <div class="d-flex align-items-center gap-3 mt-4 mb-3">
                <span class="fw-semibold" style="font-size:0.9rem;">Quantity:</span>
                <div class="qty-selector">
                  <button onclick="Pages.detailQty(-1)" aria-label="Decrease">
                    <i class="bi bi-dash"></i>
                  </button>
                  <span class="qty-val" id="detail-qty-val">1</span>
                  <button onclick="Pages.detailQty(1)" aria-label="Increase">
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="d-flex gap-3 flex-wrap mt-3">
                <button class="btn-gradient px-4 py-2" id="detail-add-btn"
                  onclick="Pages.detailAddToCart(${product.id})" style="font-size:1rem;">
                  <i class="bi bi-cart-plus me-2"></i>Add to Cart
                </button>
                <a href="#/" class="btn-outline-sv px-4 py-2" style="font-size:1rem;text-decoration:none;">
                  <i class="bi bi-arrow-left me-2"></i>Back to Shop
                </a>
              </div>
            </div>
          </div>
        </div>
      `;

    } catch (err) {
      app.innerHTML = `<div class="container py-5">${Components.errorMessage(err.message, `Pages.renderProductDetail(${id})`)}</div>`;
    }
  },

  /** Change quantity on product detail page */
  detailQty(delta) {
    window._detailQty = Math.max(1, (window._detailQty || 1) + delta);
    const el = document.getElementById('detail-qty-val');
    if (el) el.textContent = window._detailQty;
  },

  /** Add to cart from product detail page */
  detailAddToCart(id) {
    const product = window._cachedProducts?.find(p => p.id === id);
    if (!product) return;

    CartStore.addToCart(product, window._detailQty || 1);
    Components.showToast(`Added ${window._detailQty || 1}x "${product.title.substring(0, 25)}..." to cart`, 'success');

    // Button feedback
    const btn = document.getElementById('detail-add-btn');
    if (btn) {
      const original = btn.innerHTML;
      btn.classList.add('btn-added');
      btn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Added to Cart!';
      setTimeout(() => {
        btn.classList.remove('btn-added');
        btn.innerHTML = original;
      }, 1500);
    }
    Components.renderNavbar();
  },


  // ==================== CART PAGE ====================
  renderCart() {
    const app = document.getElementById('app');
    const items = CartStore.items;

    if (items.length === 0) {
      app.innerHTML = `
        <div class="container py-5 page-enter">
          <div class="empty-state">
            <i class="bi bi-cart-x"></i>
            <h4>Your cart is empty</h4>
            <p>Looks like you haven't added anything yet. Let's fix that!</p>
            <a href="#/" class="btn-gradient px-4 py-2" style="text-decoration:none;font-size:1rem;">
              <i class="bi bi-bag me-2"></i>Continue Shopping
            </a>
          </div>
        </div>
      `;
      return;
    }

    const subtotal = CartStore.getSubtotal();
    const tax = CartStore.getTax();
    const total = CartStore.getTotal();

    app.innerHTML = `
      <div class="container py-5 page-enter">
        <h2 class="mb-1"><i class="bi bi-cart3 me-2 text-gradient"></i>Shopping Cart</h2>
        <p class="text-muted mb-4">${items.length} item${items.length > 1 ? 's' : ''} in your cart</p>

        <div class="row g-4">
          <!-- Cart Items -->
          <div class="col-lg-8">
            <div id="cart-items-list">
              ${items.map(item => Components.cartItem(item)).join('')}
            </div>
            <div class="d-flex justify-content-between mt-3">
              <button class="btn-outline-sv" onclick="Pages.clearEntireCart()">
                <i class="bi bi-trash3 me-1"></i>Clear Cart
              </button>
              <a href="#/" class="btn-outline-sv" style="text-decoration:none;">
                <i class="bi bi-arrow-left me-1"></i>Continue Shopping
              </a>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="col-lg-4">
            <div class="order-summary">
              <h5><i class="bi bi-receipt me-2"></i>Order Summary</h5>
              <div class="summary-row">
                <span>Subtotal</span><span>$${subtotal.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span><span class="text-success">Free</span>
              </div>
              <div class="summary-row">
                <span>Tax (8%)</span><span>$${tax.toFixed(2)}</span>
              </div>
              <div class="summary-row total">
                <span>Total</span><span class="val">$${total.toFixed(2)}</span>
              </div>
              <button class="btn-gradient w-100 py-2 mt-3" style="font-size:1rem;"
                onclick="Pages.checkout()">
                <i class="bi bi-lock me-2"></i>Proceed to Checkout
              </button>
              <div class="text-center mt-3" style="font-size:0.8rem;color:var(--text-light);">
                <i class="bi bi-shield-check me-1"></i>Secure checkout · Free returns
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /** Change item quantity in cart */
  changeQty(id, delta) {
    const item = CartStore.items.find(i => i.id === id);
    if (item) {
      CartStore.updateQuantity(id, item.quantity + delta);
      Pages.renderCart();
      Components.renderNavbar();
    }
  },

  /** Remove item from cart */
  removeItem(id) {
    const item = CartStore.items.find(i => i.id === id);
    CartStore.removeFromCart(id);
    if (item) Components.showToast(`"${item.title.substring(0, 25)}..." removed from cart`, 'error');
    Pages.renderCart();
    Components.renderNavbar();
  },

  /** Clear entire cart */
  clearEntireCart() {
    CartStore.clearCart();
    Components.showToast('Cart cleared', 'error');
    Pages.renderCart();
    Components.renderNavbar();
  },

  /** Handle checkout button */
  checkout() {
    if (!AuthStore.isLoggedIn()) {
      Components.showToast('Please login to continue', 'error');
      window.location.hash = '#/login';
      return;
    }
    Components.showToast('🎉 Order placed successfully! (Demo)', 'success');
    CartStore.clearCart();
    Pages.renderCart();
    Components.renderNavbar();
  },


  // ==================== LOGIN PAGE ====================
  renderLogin() {
    const app = document.getElementById('app');

    // If already logged in, show a profile-like message
    if (AuthStore.isLoggedIn()) {
      app.innerHTML = `
        <div class="login-wrapper page-enter">
          <div class="login-card text-center">
            <i class="bi bi-person-check-fill text-gradient" style="font-size:3.5rem;display:block;margin-bottom:1rem;"></i>
            <h2>Welcome Back!</h2>
            <p class="subtitle">You're logged in as <strong>${AuthStore.user.email}</strong></p>
            <a href="#/" class="btn-gradient px-4 py-2 d-inline-block" style="text-decoration:none;">
              <i class="bi bi-bag me-2"></i>Continue Shopping
            </a>
            <div class="mt-3">
              <a href="#" id="page-logout-btn" style="font-size:0.88rem;">
                <i class="bi bi-box-arrow-right me-1"></i>Logout
              </a>
            </div>
          </div>
        </div>
      `;
      document.getElementById('page-logout-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        AuthStore.logout();
        Components.showToast('Logged out', 'success');
        Components.renderNavbar();
        Pages.renderLogin();
      });
      return;
    }

    app.innerHTML = `
      <div class="login-wrapper">
        <div class="login-card">
          <div class="text-center mb-2">
            <i class="bi bi-person-circle text-gradient" style="font-size:3rem;display:block;margin-bottom:0.5rem;"></i>
          </div>
          <h2>Welcome Back</h2>
          <p class="subtitle">Sign in to your account</p>

          <form id="login-form" novalidate>
            <div id="login-error" class="alert alert-danger d-none" role="alert" style="font-size:0.88rem;border-radius:var(--radius-sm);"></div>

            <div class="form-floating mb-3">
              <input type="email" class="form-control" id="login-email" placeholder="Email" required />
              <label for="login-email"><i class="bi bi-envelope me-1"></i>Email address</label>
              <div class="invalid-feedback">Please enter a valid email address.</div>
            </div>

            <div class="form-floating mb-3">
              <input type="password" class="form-control" id="login-password" placeholder="Password" required minlength="6" />
              <label for="login-password"><i class="bi bi-lock me-1"></i>Password</label>
              <div class="invalid-feedback">Password must be at least 6 characters.</div>
            </div>

            <div class="d-flex justify-content-between align-items-center mb-3">
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="remember-me" />
                <label class="form-check-label" for="remember-me" style="font-size:0.85rem;">Remember me</label>
              </div>
              <a href="#" style="font-size:0.85rem;">Forgot password?</a>
            </div>

            <button type="submit" class="btn-gradient w-100 py-2" style="font-size:1rem;" id="login-submit-btn">
              <i class="bi bi-box-arrow-in-right me-2"></i>Sign In
            </button>
          </form>

          <div class="login-hint">
            <i class="bi bi-info-circle me-1"></i>
            <strong>Demo credentials:</strong><br/>
            Email: <code>user@store.com</code><br/>
            Password: <code>password123</code>
          </div>
        </div>
      </div>
    `;

    // Attach form submit handler
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      Pages.handleLogin();
    });
  },

  /** Handle login form submission */
  handleLogin() {
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const errorDiv = document.getElementById('login-error');
    const submitBtn = document.getElementById('login-submit-btn');

    // Reset validation states
    emailInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');
    errorDiv.classList.add('d-none');

    let valid = true;

    // Validate email
    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailInput.classList.add('is-invalid');
      valid = false;
    }

    // Validate password
    const password = passwordInput.value;
    if (!password || password.length < 6) {
      passwordInput.classList.add('is-invalid');
      valid = false;
    }

    if (!valid) return;

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Signing in...';

    // Simulate network delay
    setTimeout(() => {
      const result = AuthStore.login(email, password);

      if (result.success) {
        Components.showToast('Welcome back, John! 🎉', 'success');
        Components.renderNavbar();
        window.location.hash = '#/';
      } else {
        errorDiv.textContent = result.message;
        errorDiv.classList.remove('d-none');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Sign In';
      }
    }, 800);
  }
};
