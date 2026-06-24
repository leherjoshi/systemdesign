// Router Module
// Handles client-side routing and navigation
// Manages URL changes and page transitions

/**
 * Router class - Implements client-side routing without page reloads
 * 
 * Supports the following routes:
 * - / → Homepage
 * - /topic/:topicId → Topic detail page
 * - /practice → Practice questions page
 * 
 * **Validates: Requirements 7.3**
 */
class Router {
  constructor() {
    this.routes = [];
    this.listeners = [];
    this.notFoundHandlers = [];
    this.stateManager = null; // Will be set via setStateManager()
    
    // Initialize popstate listener for browser back/forward buttons
    // This handles navigation via back/forward buttons and ensures
    // the application state updates when the route changes
    window.addEventListener('popstate', (event) => {
      this.handleNavigation();
    });
  }
  
  /**
   * Set the state manager for state updates
   * @param {StateManager} stateManager - StateManager instance
   */
  setStateManager(stateManager) {
    this.stateManager = stateManager;
  }
  
  /**
   * Handle navigation events and update application state
   * Called on popstate events and after navigateTo()
   * @private
   */
  handleNavigation() {
    const route = this.getCurrentRoute();
    
    // Check if route is valid
    if (route.page === 'notFound') {
      this.handleNotFound(route.path);
      return;
    }
    
    // Update state manager if available
    if (this.stateManager) {
      this.stateManager.setState({
        currentPage: route.page,
        currentTopicId: route.params.topicId || null
      });
    }
    
    // Notify all registered listeners
    this.notifyListeners();
  }
  
  /**
   * Handle invalid/not found routes
   * @param {string} path - The invalid path
   * @private
   */
  handleNotFound(path) {
    console.warn('Route not found:', path);
    
    // Trigger not found handlers
    this.notFoundHandlers.forEach(handler => {
      try {
        handler(path);
      } catch (error) {
        console.error('Error in notFound handler:', error);
      }
    });
    
    // Display error message
    this.renderErrorMessage(`Page not found: ${path}`);
    
    // Redirect to homepage after 2 seconds
    setTimeout(() => {
      this.navigateTo('/');
    }, 2000);
  }
  
  /**
   * Register a handler for not found routes
   * @param {Function} handler - Callback function invoked when route is not found
   */
  onNotFound(handler) {
    if (typeof handler === 'function') {
      this.notFoundHandlers.push(handler);
    }
  }
  
  /**
   * Register event handlers (supports 'notFound' event)
   * @param {string} eventName - Event name ('notFound')
   * @param {Function} handler - Callback function
   */
  on(eventName, handler) {
    if (eventName === 'notFound') {
      this.onNotFound(handler);
    } else {
      console.warn(`Unknown event type: ${eventName}`);
    }
  }
  
  /**
   * Render error message to the user
   * @param {string} message - Error message to display
   * @private
   */
  renderErrorMessage(message) {
    // Check if we're in a browser environment
    if (typeof document === 'undefined' || !document.body) {
      console.error('Error message:', message);
      return;
    }
    
    // Create error message element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'router-error-message';
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background-color: #f44336;
      color: white;
      padding: 16px 24px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 10000;
      max-width: 90%;
      text-align: center;
      animation: slideDown 0.3s ease-out;
    `;
    errorDiv.textContent = message;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `;
    
    // Append to body
    if (!document.querySelector('style[data-router-styles]')) {
      if (style.setAttribute) {
        style.setAttribute('data-router-styles', 'true');
      }
      if (document.head && document.head.appendChild) {
        document.head.appendChild(style);
      }
    }
    
    if (document.body.appendChild) {
      document.body.appendChild(errorDiv);
    }
    
    // Remove after 2 seconds
    setTimeout(() => {
      if (errorDiv.style) {
        errorDiv.style.animation = 'slideDown 0.3s ease-out reverse';
      }
      setTimeout(() => {
        if (errorDiv.parentNode && errorDiv.parentNode.removeChild) {
          errorDiv.parentNode.removeChild(errorDiv);
        }
      }, 300);
    }, 2000);
  }

  /**
   * Navigate to a new path using pushState
   * @param {string} path - The path to navigate to (e.g., "/topic/load-balancing")
   */
  navigateTo(path) {
    // Update browser history without page reload
    window.history.pushState(null, '', path);
    
    // Handle the navigation (validate route, update state, notify listeners)
    this.handleNavigation();
  }

  /**
   * Get the current route object with parsed parameters
   * @returns {Object} Route object with path, page, and params
   */
  getCurrentRoute() {
    const path = window.location.pathname;
    
    // Parse the current path and extract route information
    const route = this.parsePath(path);
    
    return route;
  }

  /**
   * Parse a path and return route information
   * @param {string} path - The path to parse
   * @returns {Object} Route object { path, page, params }
   */
  parsePath(path) {
    // Default route object
    const route = {
      path: path,
      page: 'home',
      params: {}
    };

    // Remove trailing slash (except for root)
    const cleanPath = path === '/' ? path : path.replace(/\/$/, '');

    // Route: / → Homepage
    if (cleanPath === '' || cleanPath === '/') {
      route.page = 'home';
      return route;
    }

    // Route: /practice → Practice page
    if (cleanPath === '/practice') {
      route.page = 'practice';
      return route;
    }

    // Route: /topic/:topicId → Topic detail page
    const topicMatch = cleanPath.match(/^\/topic\/([^\/]+)$/);
    if (topicMatch) {
      route.page = 'topic';
      route.params.topicId = topicMatch[1];
      return route;
    }

    // Unknown route - default to home
    route.page = 'notFound';
    return route;
  }

  /**
   * Register a callback to be invoked when the route changes
   * @param {Function} callback - Function to call on route change
   */
  onRouteChange(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
  }

  /**
   * Notify all registered listeners of a route change
   * @private
   */
  notifyListeners() {
    const currentRoute = this.getCurrentRoute();
    this.listeners.forEach(listener => {
      try {
        listener(currentRoute);
      } catch (error) {
        console.error('Error in route change listener:', error);
      }
    });
  }

  /**
   * Remove a route change listener
   * @param {Function} callback - The callback to remove
   */
  removeListener(callback) {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }

  /**
   * Get all registered listeners (for testing/debugging)
   * @returns {Array} Array of listener functions
   */
  getListeners() {
    return [...this.listeners];
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Router;
}
