// Application Initialization
// Main entry point for the application
// Initializes all components and sets up event listeners

/**
 * Main Application Class
 * Initializes all components and wires them together
 * Requirements: 10.5, 8.4, 7.3, 8.3
 */
class App {
  constructor() {
    // Component instances
    this.stateManager = null;
    this.router = null;
    this.navigation = null;
    this.themeManager = null;
    this.contentRenderer = null;
    this.searchComponent = null;
    this.progressTracker = null;
    
    // Debug: Check if global variables are available
    console.log('Checking global variables...');
    console.log('topics available:', typeof topics !== 'undefined');
    console.log('practiceQuestions available:', typeof practiceQuestions !== 'undefined');
    console.log('learningPath available:', typeof learningPath !== 'undefined');
    
    // Content data
    this.contentData = {
      topics: typeof topics !== 'undefined' ? topics : {},
      practiceQuestions: typeof practiceQuestions !== 'undefined' ? practiceQuestions : [],
      learningPath: typeof learningPath !== 'undefined' ? learningPath : { categories: [] }
    };
    
    console.log('Content data loaded:', this.contentData);
  }

  /**
   * Initialize the application
   * Task 12.1: Create main App class and initialization
   */
  init() {
    try {
      console.log('Initializing System Design Learning Hub...');
      
      // Check if required globals exist
      if (typeof StateManager === 'undefined') {
        throw new Error('StateManager class not found. Check if state.js loaded correctly.');
      }
      if (typeof Router === 'undefined') {
        throw new Error('Router class not found. Check if router.js loaded correctly.');
      }
      if (typeof ThemeManager === 'undefined') {
        throw new Error('ThemeManager class not found. Check if theme.js loaded correctly.');
      }
      if (typeof Navigation === 'undefined') {
        throw new Error('Navigation class not found. Check if navigation.js loaded correctly.');
      }
      if (typeof ContentRenderer === 'undefined') {
        throw new Error('ContentRenderer class not found. Check if renderer.js loaded correctly.');
      }
      if (typeof SearchComponent === 'undefined') {
        throw new Error('SearchComponent class not found. Check if search.js loaded correctly.');
      }
      if (typeof ProgressTracker === 'undefined') {
        throw new Error('ProgressTracker class not found. Check if progress.js loaded correctly.');
      }
      
      // Step 1: Initialize StateManager and load from localStorage
      this.initializeState();
      
      // Step 2: Initialize Router
      this.initializeRouter();
      
      // Step 3: Initialize ThemeManager and apply saved theme
      this.initializeTheme();
      
      // Step 4: Initialize Navigation component
      this.initializeNavigation();
      
      // Step 5: Initialize ContentRenderer
      this.initializeContentRenderer();
      
      // Step 6: Initialize SearchComponent
      this.initializeSearch();
      
      // Step 7: Initialize ProgressTracker
      this.initializeProgress();
      
      // Step 8: Wire component interactions (Task 12.2)
      this.wireComponents();
      
      // Step 9: Set up event listeners
      this.setupEventListeners();
      
      // Step 10: Handle initial route
      this.handleInitialRoute();
      
      console.log('Application initialized successfully!');
    } catch (error) {
      console.error('Error initializing application:', error);
      console.error('Error stack:', error.stack);
      this.showErrorMessage('Failed to initialize application: ' + error.message);
    }
  }

  /**
   * Initialize StateManager
   * Requirement 10.5: Load state from localStorage
   * Requirement 8.4: Restore theme and progress
   */
  initializeState() {
    this.stateManager = new StateManager();
    
    // Load state from localStorage
    this.stateManager.loadFromStorage();
    
    console.log('StateManager initialized');
  }

  /**
   * Initialize Router
   * Requirement 7.3: Set up client-side routing
   */
  initializeRouter() {
    this.router = new Router();
    this.router.setStateManager(this.stateManager);
    
    console.log('Router initialized');
  }

  /**
   * Initialize ThemeManager
   * Requirement 10.5: Apply saved theme on page load
   */
  initializeTheme() {
    this.themeManager = new ThemeManager(this.stateManager);
    
    // Apply saved theme
    const savedTheme = this.stateManager.getState().theme;
    this.themeManager.setTheme(savedTheme);
    
    console.log('ThemeManager initialized with theme:', savedTheme);
  }

  /**
   * Initialize Navigation component
   */
  initializeNavigation() {
    this.navigation = new Navigation(
      this.contentData.learningPath,  // First: learningPath
      this.contentData.topics,         // Second: topicsData
      this.router,                     // Third: router
      this.stateManager                // Fourth: stateManager
    );
    
    // Render navigation
    this.renderNavigation();
    
    console.log('Navigation initialized');
  }

  /**
   * Initialize ContentRenderer
   */
  initializeContentRenderer() {
    this.contentRenderer = new ContentRenderer(
      this.stateManager,
      this.contentData
    );
    
    console.log('ContentRenderer initialized');
  }

  /**
   * Initialize SearchComponent
   */
  initializeSearch() {
    this.searchComponent = new SearchComponent(this.contentData.topics);
    
    console.log('SearchComponent initialized');
  }

  /**
   * Initialize ProgressTracker
   * Requirement 8.4: Track and persist progress
   */
  initializeProgress() {
    this.progressTracker = new ProgressTracker(
      this.stateManager,
      this.contentData.learningPath
    );
    
    // Render progress tracker
    this.renderProgress();
    
    console.log('ProgressTracker initialized');
  }

  /**
   * Wire component interactions
   * Task 12.2: Wire component interactions
   * Requirement 7.3: Connect router to content renderer
   * Requirement 8.3: Connect components to state
   */
  wireComponents() {
    // Connect router changes to content renderer
    this.router.onRouteChange((route) => {
      this.handleRouteChange(route);
    });
    
    // Connect state changes to UI updates
    this.stateManager.subscribe((newState, prevState) => {
      this.handleStateChange(newState, prevState);
    });
    
    console.log('Components wired together');
  }

  /**
   * Set up event listeners for user interactions
   * Task 12.2: Wire component interactions
   */
  setupEventListeners() {
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        console.log('Theme toggle clicked');
        const currentTheme = this.themeManager.getTheme();
        console.log('Current theme:', currentTheme);
        
        this.themeManager.toggle();
        
        const newTheme = this.themeManager.getTheme();
        console.log('New theme:', newTheme);
        
        // Verify HTML attribute
        const htmlElement = document.documentElement;
        console.log('HTML data-theme attribute:', htmlElement.getAttribute('data-theme'));
      });
    } else {
      console.warn('Theme toggle button not found');
    }
    
    // Mobile menu toggle
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        this.toggleMobileMenu();
      });
    }
    
    // Search input
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    
    if (searchInput) {
      // Search on Enter key
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.performSearch();
        }
      });
      
      // Clear results when input is cleared
      searchInput.addEventListener('input', (e) => {
        if (e.target.value.trim() === '') {
          this.clearSearch();
        }
      });
    }
    
    if (searchButton) {
      searchButton.addEventListener('click', () => {
        this.performSearch();
      });
    }
    
    // Navigation links (event delegation)
    const navElement = document.getElementById('main-navigation');
    if (navElement) {
      navElement.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="/topic"], a[href="/practice"], a[href="/"]');
        if (link) {
          e.preventDefault();
          const href = link.getAttribute('href');
          this.router.navigateTo(href);
        }
      });
    }
    
    // Main content area links (event delegation for dynamic content)
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="/topic"], a[href="/practice"], a[href="/"]');
        if (link) {
          e.preventDefault();
          const href = link.getAttribute('href');
          this.router.navigateTo(href);
        }
      });
    }
    
    // Progress reset button (delegated)
    document.addEventListener('click', (e) => {
      if (e.target.id === 'reset-progress-btn' || e.target.closest('#reset-progress-btn')) {
        this.resetProgress();
      }
    });
    
    // Keyboard shortcuts - Task 15.1
    this.setupKeyboardShortcuts();
    
    console.log('Event listeners set up');
  }

  /**
   * Set up keyboard shortcuts
   * Task 15.1: Add keyboard navigation support
   * Requirements: 14.2, 14.5
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // "/" key to focus search
      if (e.key === '/' && !this.isInputFocused()) {
        e.preventDefault();
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }
      
      // Escape key to close mobile menu or clear search
      if (e.key === 'Escape') {
        const currentState = this.stateManager.getState();
        
        // Close mobile menu if open
        if (currentState.sidebarOpen) {
          this.closeMobileMenu();
        }
        
        // Clear search if on search page
        else if (currentState.currentPage === 'search') {
          const searchInput = document.getElementById('search-input');
          if (searchInput) {
            searchInput.value = '';
            searchInput.blur();
          }
          this.router.navigateTo('/');
        }
        
        // Blur search input if focused
        else if (document.activeElement && document.activeElement.id === 'search-input') {
          document.activeElement.blur();
        }
      }
      
      // "h" key to go home (when not in input)
      if (e.key === 'h' && !this.isInputFocused()) {
        e.preventDefault();
        this.router.navigateTo('/');
      }
      
      // "p" key to go to practice (when not in input)
      if (e.key === 'p' && !this.isInputFocused()) {
        e.preventDefault();
        this.router.navigateTo('/practice');
      }
      
      // "t" key to toggle theme (when not in input)
      if (e.key === 't' && !this.isInputFocused()) {
        e.preventDefault();
        this.themeManager.toggle();
      }
    });
    
    // Trap focus in mobile menu when open
    this.setupFocusTrap();
    
    console.log('Keyboard shortcuts enabled: / (search), Esc (close), h (home), p (practice), t (theme)');
  }

  /**
   * Check if an input element is currently focused
   * @returns {boolean}
   */
  isInputFocused() {
    const activeElement = document.activeElement;
    return activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.isContentEditable
    );
  }

  /**
   * Set up focus trap for mobile menu
   * Task 15.1: Implement proper focus management
   * Requirement 14.2: Trap focus in mobile menu
   */
  setupFocusTrap() {
    const nav = document.getElementById('main-navigation');
    if (!nav) return;
    
    // Handle Tab key to trap focus in mobile menu
    nav.addEventListener('keydown', (e) => {
      const currentState = this.stateManager.getState();
      
      // Only trap focus if mobile menu is open
      if (!currentState.sidebarOpen) return;
      
      if (e.key === 'Tab') {
        const focusableElements = nav.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        
        // Shift + Tab (backwards)
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable.focus();
          }
        }
        // Tab (forwards)
        else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable.focus();
          }
        }
      }
    });
  }

  /**
   * Handle initial route on page load
   */
  handleInitialRoute() {
    const currentRoute = this.router.getCurrentRoute();
    this.handleRouteChange(currentRoute);
  }

  /**
   * Handle route changes
   * @param {Object} route - Route object from router
   */
  handleRouteChange(route) {
    console.log('Route changed to:', route.page, route.params);
    
    const mainContent = document.getElementById('main-content');
    if (!mainContent) {
      console.error('Main content element not found');
      return;
    }
    
    // Clear all content sections
    this.clearAllSections();
    
    // Render appropriate content based on route
    switch (route.page) {
      case 'home':
        mainContent.innerHTML = this.contentRenderer.renderHomepage();
        break;
        
      case 'topic':
        const topicId = route.params.topicId;
        mainContent.innerHTML = this.contentRenderer.renderTopic(topicId);
        
        // Update navigation to highlight active topic
        this.navigation.highlightActive(topicId);
        
        // Update progress
        this.renderProgress();
        break;
        
      case 'practice':
        mainContent.innerHTML = this.contentRenderer.renderPractice();
        break;
        
      case 'notFound':
        mainContent.innerHTML = `
          <div class="error-content">
            <h2>Page Not Found</h2>
            <p>The page you're looking for doesn't exist.</p>
            <a href="/" class="btn btn-primary">Go to Homepage</a>
          </div>
        `;
        break;
        
      default:
        mainContent.innerHTML = this.contentRenderer.renderHomepage();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Close mobile menu if open
    this.closeMobileMenu();
  }

  /**
   * Handle state changes
   * @param {Object} newState - New state
   * @param {Object} prevState - Previous state
   */
  handleStateChange(newState, prevState) {
    // Update progress visualization when visited topics change
    if (newState.visitedTopics !== prevState.visitedTopics) {
      this.renderProgress();
      
      // Update navigation to show visited topics
      if (this.navigation && this.navigation.updateVisitedTopics) {
        this.navigation.updateVisitedTopics(Array.from(newState.visitedTopics));
      }
    }
    
    // Update theme when theme changes
    if (newState.theme !== prevState.theme) {
      const themeToggle = document.getElementById('theme-toggle');
      if (themeToggle) {
        const icon = themeToggle.querySelector('.theme-icon');
        if (icon) {
          icon.textContent = newState.theme === 'dark' ? '☀️' : '🌙';
        }
        themeToggle.setAttribute('aria-pressed', newState.theme === 'dark');
      }
    }
  }

  /**
   * Render navigation
   */
  renderNavigation() {
    const navContainer = document.querySelector('#main-navigation .nav-content');
    if (navContainer && this.navigation) {
      navContainer.innerHTML = this.navigation.render();
    }
  }

  /**
   * Render progress tracker
   */
  renderProgress() {
    const progressContainer = document.querySelector('.progress-tracker');
    if (progressContainer && this.progressTracker) {
      progressContainer.innerHTML = this.progressTracker.renderCompact();
    }
  }

  /**
   * Perform search
   */
  performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    const query = searchInput.value.trim();
    if (!query) {
      this.clearSearch();
      return;
    }
    
    // Perform search
    const results = this.searchComponent.search(query);
    
    // Render results
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      this.clearAllSections();
      mainContent.innerHTML = this.searchComponent.renderResults(results);
    }
    
    // Update state
    this.stateManager.setState({ currentPage: 'search', searchQuery: query });
  }

  /**
   * Clear search
   */
  clearSearch() {
    // Navigate back to home if currently on search page
    const currentState = this.stateManager.getState();
    if (currentState.currentPage === 'search') {
      this.router.navigateTo('/');
    }
  }

  /**
   * Toggle mobile menu
   */
  toggleMobileMenu() {
    const nav = document.getElementById('main-navigation');
    const toggle = document.getElementById('mobile-menu-toggle');
    
    if (nav && toggle) {
      const isOpen = nav.classList.toggle('mobile-open');
      toggle.setAttribute('aria-expanded', isOpen);
      
      // Update state
      this.stateManager.setState({ sidebarOpen: isOpen });
    }
  }

  /**
   * Close mobile menu
   */
  closeMobileMenu() {
    const nav = document.getElementById('main-navigation');
    const toggle = document.getElementById('mobile-menu-toggle');
    
    if (nav && toggle) {
      nav.classList.remove('mobile-open');
      toggle.setAttribute('aria-expanded', 'false');
      this.stateManager.setState({ sidebarOpen: false });
    }
  }

  /**
   * Reset progress with confirmation
   */
  resetProgress() {
    const confirmed = confirm('Are you sure you want to reset all progress? This action cannot be undone.');
    
    if (confirmed) {
      const success = this.progressTracker.reset();
      
      if (success) {
        alert('Progress reset successfully!');
        this.renderProgress();
        this.renderNavigation();
      } else {
        alert('Failed to reset progress. Please try again.');
      }
    }
  }

  /**
   * Clear all content sections
   */
  clearAllSections() {
    // This is handled by directly setting innerHTML in handleRouteChange
  }

  /**
   * Show error message to user
   * @param {string} message - Error message
   */
  showErrorMessage(message) {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="error-content" role="alert">
          <h2>Error</h2>
          <p>${message}</p>
          <button onclick="location.reload()" class="btn btn-primary">Reload Page</button>
        </div>
      `;
    }
  }
}

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
    
    // Make app globally available for debugging
    window.app = app;
  });
} else {
  // DOM already loaded
  const app = new App();
  app.init();
  
  // Make app globally available for debugging
  window.app = app;
}
