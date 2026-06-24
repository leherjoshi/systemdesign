// Theme Manager Component
// Handles theme switching between light and dark modes
// Manages theme persistence in localStorage
// Requirements: 10.1, 10.2, 10.4, 10.5

/**
 * ThemeManager class - Manages theme switching between light and dark modes
 * Works with StateManager to persist theme preferences
 * Integrates with safeStorage for localStorage persistence
 * Requirement 10.1: Provide Dark_Mode toggle accessible from all pages
 * Requirement 10.2: Use dark backgrounds and light text when Dark_Mode is enabled
 * Requirement 10.4: Persist user's Dark_Mode preference in local storage
 * Requirement 10.5: Apply previously selected theme when user returns to the site
 */
class ThemeManager {
  /**
   * Initialize ThemeManager with a reference to StateManager
   * @param {StateManager} stateManager - Reference to the application state manager
   * @param {Object} storage - Optional storage utility (defaults to safeStorage from utils.js)
   */
  constructor(stateManager, storage = null) {
    this.stateManager = stateManager;
    // Use provided storage or fall back to global safeStorage
    this.storage = storage || (typeof safeStorage !== 'undefined' ? safeStorage : null);
  }

  /**
   * Initialize theme from localStorage and apply it
   * Loads saved theme preference or defaults to 'light'
   * Should be called during application initialization
   * Requirement 10.5: Apply previously selected theme when user returns
   */
  initialize() {
    let savedTheme = 'light'; // Default theme

    // Try to load theme from localStorage using safeStorage
    if (this.storage) {
      const storedTheme = this.storage.getItem('themePreference');
      if (storedTheme && (storedTheme === 'light' || storedTheme === 'dark')) {
        savedTheme = storedTheme;
      }
    }

    // Apply the loaded theme without triggering another save
    this.applyThemeToDOM(savedTheme);
    
    // Update state manager (this will trigger persistence through state manager)
    this.stateManager.setState({ theme: savedTheme });
  }

  /**
   * Set the current theme
   * Adds/removes data-theme="dark" attribute on <html> element
   * Updates state and persists to localStorage
   * @param {string} theme - Theme to set: 'light' or 'dark'
   * Requirement 10.4: Persist theme preference to localStorage
   */
  setTheme(theme) {
    // Validate theme value
    if (theme !== 'light' && theme !== 'dark') {
      console.warn(`Invalid theme: ${theme}. Must be 'light' or 'dark'. Defaulting to 'light'.`);
      theme = 'light';
    }

    // Apply theme to DOM
    this.applyThemeToDOM(theme);

    // Update state to persist preference through StateManager
    this.stateManager.setState({ theme });

    // Persist theme to localStorage using safeStorage
    if (this.storage) {
      this.storage.setItem('themePreference', theme);
    }
  }

  /**
   * Apply theme to the DOM by setting data-theme attribute
   * @param {string} theme - Theme to apply: 'light' or 'dark'
   * @private
   */
  applyThemeToDOM(theme) {
    // Get the <html> element
    const htmlElement = document.documentElement;

    // Add or remove data-theme attribute based on theme
    if (theme === 'dark') {
      htmlElement.setAttribute('data-theme', 'dark');
    } else {
      htmlElement.removeAttribute('data-theme');
    }
  }

  /**
   * Get the current theme from state
   * @returns {string} Current theme: 'light' or 'dark'
   */
  getTheme() {
    const state = this.stateManager.getState();
    return state.theme;
  }

  /**
   * Toggle between light and dark themes
   * Switches to the opposite of the current theme
   */
  toggle() {
    const currentTheme = this.getTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }
}

// Export ThemeManager class
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ThemeManager;
}
