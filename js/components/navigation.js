// Navigation Component
// Manages sidebar navigation functionality
// Handles topic highlighting and mobile menu toggle

/**
 * Navigation class - Generates and manages sidebar navigation
 * Organizes topics by category with hierarchical structure
 * 
 * **Validates: Requirements 7.1, 7.2**
 */
class Navigation {
  /**
   * Create a Navigation instance
   * @param {Object} learningPath - Learning path data with categories and topics
   * @param {Object} topicsData - Topics data object with topic details
   * @param {Object} router - Router instance for navigation
   * @param {Object} stateManager - StateManager instance for state tracking
   */
  constructor(learningPath, topicsData, router, stateManager) {
    this.learningPath = learningPath;
    this.topicsData = topicsData;
    this.router = router;
    this.stateManager = stateManager;
  }

  /**
   * Render the navigation sidebar HTML
   * Organizes topics by category with hierarchical structure
   * Generates clickable topic links that trigger router navigation
   * 
   * @returns {string} HTML string for the navigation sidebar
   */
  render() {
    // Start building the navigation HTML
    let html = '<nav class="navigation-sidebar" role="navigation" aria-label="Topic navigation">';
    
    // Add navigation header
    html += '<div class="nav-header">';
    html += '<h2 class="nav-title">Learning Path</h2>';
    html += '</div>';
    
    // Add navigation content wrapper
    html += '<div class="nav-content">';
    
    // Iterate through each category
    this.learningPath.categories.forEach(category => {
      html += this.renderCategory(category);
    });
    
    html += '</div>'; // Close nav-content
    html += '</nav>';
    
    return html;
  }

  /**
   * Render a single category with its topics
   * @param {Object} category - Category object with name, description, and topics
   * @returns {string} HTML string for the category
   * @private
   */
  renderCategory(category) {
    let html = '<div class="nav-category">';
    
    // Category header
    html += `<div class="nav-category-header">`;
    html += `<h3 class="category-name">${this.escapeHtml(category.name)}</h3>`;
    html += `<span class="category-description">${this.escapeHtml(category.description)}</span>`;
    html += '</div>';
    
    // Category topics list
    html += '<ul class="nav-topic-list">';
    
    category.topics.forEach(topicId => {
      html += this.renderTopicLink(topicId);
    });
    
    html += '</ul>';
    html += '</div>';
    
    return html;
  }

  /**
   * Render a single topic link
   * @param {string} topicId - Topic identifier (e.g., 'load-balancing')
   * @returns {string} HTML string for the topic link
   * @private
   */
  renderTopicLink(topicId) {
    // Get topic data
    const topic = this.topicsData[topicId];
    
    // If topic data not found, return empty string
    if (!topic) {
      console.warn(`Topic data not found for: ${topicId}`);
      return '';
    }
    
    // Build the topic link
    let html = '<li class="nav-topic-item">';
    html += `<a href="/topic/${topicId}" `;
    html += `class="topic-link" `;
    html += `data-topic="${topicId}" `;
    html += `data-navigate `;
    html += `role="link" `;
    html += `aria-label="${this.escapeHtml(topic.title)}">`;
    html += `<span class="topic-title">${this.escapeHtml(topic.title)}</span>`;
    html += '</a>';
    html += '</li>';
    
    return html;
  }

  /**
   * Escape HTML special characters to prevent XSS
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   * @private
   */
  escapeHtml(text) {
    // Check if we're in a browser environment
    if (typeof document !== 'undefined') {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
    
    // Fallback for Node.js environment
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Set up event listeners for navigation links
   * Intercepts clicks and uses router for navigation
   */
  setupEventListeners() {
    // Delegate click events for all navigation links
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-navigate]');
      
      if (link && link.href) {
        e.preventDefault();
        
        // Extract path from href
        const url = new URL(link.href);
        const path = url.pathname;
        
        // Navigate using router
        this.router.navigateTo(path);
      }
    });
  }

  /**
   * Highlight the active topic in navigation
   * Alias for highlightActiveTopic for consistency with task naming
   * @param {string} topicId - The topic identifier
   */
  highlightActive(topicId) {
    this.highlightActiveTopic(topicId);
  }

  /**
   * Highlight the active topic in navigation
   * @param {string} topicId - The topic identifier
   */
  highlightActiveTopic(topicId) {
    // Defensive check for DOM availability
    if (typeof document === 'undefined') return;
    
    const links = document.querySelectorAll('.topic-link');
    links.forEach(link => link.classList.remove('active'));
    
    const activeLink = document.querySelector(`[data-topic="${topicId}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
      
      // Scroll active link into view if needed
      activeLink.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /**
   * Mark a topic as visited
   * Alias for markTopicVisited for consistency with task naming
   * Syncs with StateManager to persist visited state
   * @param {string} topicId - The topic identifier
   */
  markVisited(topicId) {
    this.markTopicVisited(topicId);
  }

  /**
   * Mark a topic as visited
   * Syncs with StateManager to persist visited state
   * @param {string} topicId - The topic identifier
   */
  markTopicVisited(topicId) {
    // Defensive check for DOM availability
    if (typeof document === 'undefined') return;
    
    // Update DOM visual indicator
    const link = document.querySelector(`[data-topic="${topicId}"]`);
    if (link) {
      link.classList.add('visited');
    }
    
    // Sync with StateManager
    if (this.stateManager) {
      const currentState = this.stateManager.getState();
      const visitedTopics = new Set(currentState.visitedTopics);
      
      // Add topic to visited set
      visitedTopics.add(topicId);
      
      // Update state
      this.stateManager.setState({ visitedTopics });
      
      // Persist to localStorage
      this.stateManager.persistToStorage();
    }
  }

  /**
   * Toggle mobile sidebar visibility
   * Updates StateManager with sidebar open/close state
   * Requirements: 7.5 - Collapsible sidebar on mobile (<768px)
   */
  toggleMobile() {
    // Defensive check for DOM availability
    if (typeof document === 'undefined') return;
    
    const sidebar = document.getElementById('main-navigation');
    const overlay = document.querySelector('.sidebar-overlay');
    const toggle = document.getElementById('mobile-menu-toggle');
    
    if (!sidebar) return;
    
    // Check current state
    const isCurrentlyOpen = sidebar.classList.contains('mobile-open');
    const newState = !isCurrentlyOpen;
    
    // Update DOM
    if (newState) {
      // Open sidebar
      sidebar.classList.add('mobile-open');
      if (overlay) overlay.classList.add('active');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
      
      // Prevent body scroll when sidebar is open on mobile
      if (window.innerWidth < 768) {
        document.body.style.overflow = 'hidden';
      }
    } else {
      // Close sidebar
      sidebar.classList.remove('mobile-open');
      if (overlay) overlay.classList.remove('active');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      
      // Restore body scroll
      document.body.style.overflow = '';
    }
    
    // Sync with StateManager
    if (this.stateManager) {
      this.stateManager.setState({ sidebarOpen: newState });
    }
  }

  /**
   * Initialize visited topics from StateManager
   * Applies visited class to all previously visited topics
   */
  initializeVisitedTopics() {
    // Defensive check for DOM availability
    if (typeof document === 'undefined') return;
    
    if (this.stateManager) {
      const currentState = this.stateManager.getState();
      const visitedTopics = currentState.visitedTopics || [];
      
      // Apply visited class to each visited topic
      visitedTopics.forEach(topicId => {
        const link = document.querySelector(`[data-topic="${topicId}"]`);
        if (link) {
          link.classList.add('visited');
        }
      });
    }
  }
}

// Legacy functions for backward compatibility
// These are kept to support existing code that may use them

/**
 * Initialize navigation component
 */
function initNavigation() {
  setupMobileMenuToggle();
  setupNavigationLinks();
  setupCategoryCollapse();
}

/**
 * Setup mobile menu toggle functionality
 * Requirement 7.5 - Collapsible sidebar on mobile (<768px)
 */
function setupMobileMenuToggle() {
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('main-navigation');
  
  if (!sidebar) return;
  
  // Create overlay element if it doesn't exist
  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }
  
  // Toggle sidebar on button click
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.contains('mobile-open');
      
      if (isOpen) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    });
  }
  
  // Close sidebar when clicking overlay
  overlay.addEventListener('click', () => {
    closeMobileSidebar();
  });
  
  // Close sidebar when pressing Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('mobile-open')) {
      closeMobileSidebar();
    }
  });
}

/**
 * Open mobile sidebar
 */
function openMobileSidebar() {
  const sidebar = document.getElementById('main-navigation');
  const overlay = document.querySelector('.sidebar-overlay');
  const toggle = document.getElementById('mobile-menu-toggle');
  
  if (!sidebar) return;
  
  sidebar.classList.add('mobile-open');
  if (overlay) overlay.classList.add('active');
  
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'true');
  }
  
  // Prevent body scroll when sidebar is open on mobile
  if (window.innerWidth < 768) {
    document.body.style.overflow = 'hidden';
  }
}

/**
 * Close mobile sidebar
 */
function closeMobileSidebar() {
  const sidebar = document.getElementById('main-navigation');
  const overlay = document.querySelector('.sidebar-overlay');
  const toggle = document.getElementById('mobile-menu-toggle');
  
  if (!sidebar) return;
  
  sidebar.classList.remove('mobile-open');
  if (overlay) overlay.classList.remove('active');
  
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'false');
  }
  
  // Restore body scroll
  document.body.style.overflow = '';
}

/**
 * Setup navigation link interactions
 */
function setupNavigationLinks() {
  const navLinks = document.querySelectorAll('.topic-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Close mobile sidebar when a link is clicked
      if (window.innerWidth < 768) {
        closeMobileSidebar();
      }
      
      // Highlight active link
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

/**
 * Setup category collapse functionality (optional enhancement)
 */
function setupCategoryCollapse() {
  const categoryHeaders = document.querySelectorAll('.nav-category-header');
  
  categoryHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const category = header.parentElement;
      category.classList.toggle('collapsed');
    });
  });
}

/**
 * Mark a topic as visited
 * @param {string} topicId - The topic identifier
 */
function markTopicVisited(topicId) {
  const link = document.querySelector(`[data-topic="${topicId}"]`);
  if (link) {
    link.classList.add('visited');
  }
}

/**
 * Highlight the active topic in navigation
 * @param {string} topicId - The topic identifier
 */
function highlightActiveTopic(topicId) {
  const links = document.querySelectorAll('.topic-link');
  links.forEach(link => link.classList.remove('active'));
  
  const activeLink = document.querySelector(`[data-topic="${topicId}"]`);
  if (activeLink) {
    activeLink.classList.add('active');
    
    // Scroll active link into view if needed
    activeLink.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

/**
 * Close mobile sidebar on window resize to tablet/desktop
 */
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      closeMobileSidebar();
    }
  });
}

// Initialize when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Navigation,
    initNavigation,
    openMobileSidebar,
    closeMobileSidebar,
    markTopicVisited,
    highlightActiveTopic
  };
}
