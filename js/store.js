/* ============================================================
   Store — Cart & Auth State Management with localStorage
   ============================================================ */

// ----- Cart Store -----
const CartStore = {
  KEY: 'shopvista_cart',
  items: [],

  /** Load cart from localStorage on init */
  init() {
    try {
      const saved = localStorage.getItem(this.KEY);
      this.items = saved ? JSON.parse(saved) : [];
    } catch {
      this.items = [];
    }
  },

  /** Persist cart to localStorage */
  save() {
    localStorage.setItem(this.KEY, JSON.stringify(this.items));
  },

  /**
   * Add a product to the cart
   * @param {Object} product - Product object from API
   * @param {number} qty - Quantity to add (default 1)
   */
  addToCart(product, qty = 1) {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += qty;
    } else {
      this.items.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: qty
      });
    }
    this.save();
    this.updateBadge();
  },

  /**
   * Remove a product from the cart by ID
   * @param {number} id - Product ID
   */
  removeFromCart(id) {
    this.items = this.items.filter(item => item.id !== id);
    this.save();
    this.updateBadge();
  },

  /**
   * Update quantity for a specific product
   * @param {number} id - Product ID
   * @param {number} qty - New quantity (removes if <= 0)
   */
  updateQuantity(id, qty) {
    if (qty <= 0) {
      this.removeFromCart(id);
      return;
    }
    const item = this.items.find(item => item.id === id);
    if (item) {
      item.quantity = qty;
      this.save();
      this.updateBadge();
    }
  },

  /** Clear all items from the cart */
  clearCart() {
    this.items = [];
    this.save();
    this.updateBadge();
  },

  /** Get total number of items in cart */
  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  },

  /** Get subtotal price */
  getSubtotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  /** Get estimated tax (8%) */
  getTax() {
    return this.getSubtotal() * 0.08;
  },

  /** Get total price including tax */
  getTotal() {
    return this.getSubtotal() + this.getTax();
  },

  /** Update the cart badge in the navbar */
  updateBadge() {
    const badge = document.getElementById('cart-badge');
    const count = this.getCount();
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  }
};

// ----- Auth Store -----
const AuthStore = {
  KEY: 'shopvista_auth',
  VALID_EMAIL: 'user@store.com',
  VALID_PASSWORD: 'password123',
  user: null,

  /** Load auth state from localStorage */
  init() {
    try {
      const saved = localStorage.getItem(this.KEY);
      this.user = saved ? JSON.parse(saved) : null;
    } catch {
      this.user = null;
    }
  },

  /**
   * Attempt to login with email and password
   * @param {string} email
   * @param {string} password
   * @returns {{ success: boolean, message: string }}
   */
  login(email, password) {
    if (email === this.VALID_EMAIL && password === this.VALID_PASSWORD) {
      this.user = { email, name: 'John Doe', loggedInAt: Date.now() };
      localStorage.setItem(this.KEY, JSON.stringify(this.user));
      return { success: true, message: 'Login successful!' };
    }
    return { success: false, message: 'Invalid email or password. Please try again.' };
  },

  /** Logout and clear stored session */
  logout() {
    this.user = null;
    localStorage.removeItem(this.KEY);
  },

  /** Check if user is currently authenticated */
  isLoggedIn() {
    return this.user !== null;
  }
};

// Initialize both stores on load
CartStore.init();
AuthStore.init();
