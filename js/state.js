// State Management Module
// Manages application state and provides state updates
// Handles localStorage persistence

/**
 * StateManager class - Centralized state management using observer pattern
 * Manages application state and notifies subscribers of changes
 * Requirement 8.3: Track visited topics
 */
class StateManager {
  constructor() {
    // Initialize state object
    this.state = {
      currentPage: 'home',           // Current page: 'home', 'topic', 'practice'
      currentTopicId: null,          // Current topic ID (e.g., 'load-balancing')
      theme: 'light',                // Theme: 'light' or 'dark'
      visitedTopics: new Set(),      // Set of visited topic IDs
      searchQuery: '',               // Current search query
      sidebarOpen: false             // Mobile sidebar state
    };

    // Array of listener functions subscribed to state changes
    this.listeners = [];
  }

  /**
   * Get the current state
   * @returns {Object} Current state object
   */
  getState() {
    // Return a copy of state with visitedTopics converted to array for serialization
    return {
      ...this.state,
      visitedTopics: Array.from(this.state.visitedTopics)
    };
  }

  /**
   * Update state with new values and notify subscribers
   * @param {Object} updates - Partial state object with properties to update
   */
  setState(updates) {
    // Merge updates into current state
    const prevState = { ...this.state };
    
    // Handle Set data type for visitedTopics
    if (updates.visitedTopics !== undefined) {
      if (updates.visitedTopics instanceof Set) {
        this.state.visitedTopics = updates.visitedTopics;
      } else if (Array.isArray(updates.visitedTopics)) {
        this.state.visitedTopics = new Set(updates.visitedTopics);
      }
      // Remove visitedTopics from updates to prevent overwriting with non-Set value
      const { visitedTopics, ...otherUpdates } = updates;
      updates = otherUpdates;
    }
    
    // Merge remaining updates
    this.state = {
      ...this.state,
      ...updates
    };

    // Notify all subscribers of state change
    this.notifyListeners(prevState);
  }

  /**
   * Subscribe to state changes
   * @param {Function} listener - Callback function to invoke on state changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(listener) {
    // Add listener to array
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Notify all subscribers of state change
   * @param {Object} prevState - Previous state before update
   * @private
   */
  notifyListeners(prevState) {
    // Call each listener with current and previous state
    this.listeners.forEach(listener => {
      try {
        listener(this.getState(), prevState);
      } catch (error) {
        console.error('Error in state listener:', error);
      }
    });
  }

  /**
   * Persist state to localStorage
   * Saves theme preference and visited topics to browser storage
   * Requirements: 8.4, 10.4, 10.5
   * Handles localStorage errors gracefully
   */
  persistToStorage() {
    try {
      // Prepare data to persist
      const dataToStore = {
        theme: this.state.theme,
        visitedTopics: Array.from(this.state.visitedTopics),
        lastUpdated: Date.now()
      };

      // Save to localStorage with separate keys
      localStorage.setItem('themePreference', this.state.theme);
      localStorage.setItem('learningProgress', JSON.stringify({
        visitedTopics: Array.from(this.state.visitedTopics),
        lastUpdated: Date.now()
      }));

    } catch (error) {
      // Handle localStorage errors gracefully
      if (error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded. Unable to save progress.');
        // Attempt to clear old data and retry
        try {
          localStorage.removeItem('learningProgress');
          localStorage.setItem('learningProgress', JSON.stringify({
            visitedTopics: Array.from(this.state.visitedTopics),
            lastUpdated: Date.now()
          }));
        } catch (retryError) {
          console.error('Failed to save after clearing storage:', retryError);
        }
      } else if (error.name === 'SecurityError') {
        // localStorage unavailable in private browsing or due to security settings
        console.warn('localStorage is unavailable (private browsing mode or security restrictions)');
      } else {
        console.error('Error saving to localStorage:', error);
      }
    }
  }

  /**
   * Load state from localStorage
   * Restores theme preference and visited topics from browser storage
   * Requirements: 8.4, 10.4, 10.5
   * Handles localStorage errors and corrupted data gracefully
   */
  loadFromStorage() {
    try {
      // Load theme preference
      const savedTheme = localStorage.getItem('themePreference');
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        this.state.theme = savedTheme;
      }

      // Load learning progress
      const savedProgress = localStorage.getItem('learningProgress');
      if (savedProgress) {
        try {
          const progressData = JSON.parse(savedProgress);
          
          // Validate and restore visitedTopics
          if (progressData.visitedTopics && Array.isArray(progressData.visitedTopics)) {
            this.state.visitedTopics = new Set(progressData.visitedTopics);
          }
        } catch (parseError) {
          console.warn('Failed to parse learning progress data. Starting fresh.', parseError);
          // Clear corrupted data
          localStorage.removeItem('learningProgress');
        }
      }

    } catch (error) {
      // Handle localStorage errors gracefully
      if (error.name === 'SecurityError') {
        console.warn('localStorage is unavailable (private browsing mode or security restrictions)');
      } else {
        console.error('Error loading from localStorage:', error);
      }
    }
  }
}

// Export StateManager class
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StateManager;
}
