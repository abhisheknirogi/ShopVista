/* ============================================================
   API — Data Fetching Utilities for FakeStore API
   ============================================================ */

const Api = {
  BASE: 'https://fakestoreapi.com',

  /**
   * Fetch all products
   * @returns {Promise<Array>} Array of product objects
   */
  async getProducts() {
    const res = await fetch(`${this.BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  /**
   * Fetch a single product by ID
   * @param {number|string} id - Product ID
   * @returns {Promise<Object>} Product object
   */
  async getProduct(id) {
    const res = await fetch(`${this.BASE}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  },

  /**
   * Fetch all available categories
   * @returns {Promise<Array<string>>} Array of category names
   */
  async getCategories() {
    const res = await fetch(`${this.BASE}/products/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  }
};
