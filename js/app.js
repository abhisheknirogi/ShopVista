/* ============================================================
   App — Router & Initialization
   ============================================================ */

const App = {

  /** Initialize the application */
  init() {
    // Render persistent shell components
    Components.renderNavbar();
    Components.renderFooter();

    // Set up hash-based routing
    window.addEventListener('hashchange', () => App.route());

    // Handle initial route
    App.route();
  },

  /** Hash-based router — maps URL hash to page renderers */
  route() {
    const hash = window.location.hash || '#/';
    const parts = hash.slice(2).split('/'); // Remove '#/' prefix and split
    const page = parts[0] || '';
    const param = parts[1] || '';

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update navbar active state
    Components.renderNavbar();

    // Route to the appropriate page
    switch (page) {
      case '':
      case 'home':
        Pages.renderHome();
        break;

      case 'product':
        if (param) {
          Pages.renderProductDetail(param);
        } else {
          window.location.hash = '#/';
        }
        break;

      case 'cart':
        Pages.renderCart();
        break;

      case 'login':
        Pages.renderLogin();
        break;

      default:
        // Fallback to home page for unknown routes
        Pages.renderHome();
        break;
    }
  }
};

// ----- Start the app when DOM is ready -----
document.addEventListener('DOMContentLoaded', () => App.init());
