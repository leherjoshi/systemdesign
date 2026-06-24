// Utility Functions
// Helper functions used across the application
// DOM manipulation, data formatting, validation utilities
// Requirement 14.2: Support keyboard navigation and accessibility

/**
 * Debounce function - delays execution until after a specified wait time
 * Used for search input to avoid excessive processing during typing
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds (default 250ms for search)
 * @returns {Function} Debounced function
 * 
 * Example:
 * const debouncedSearch = debounce(searchFunction, 250);
 * inputElement.addEventListener('input', debouncedSearch);
 */
function debounce(func, wait = 250) {
  let timeoutId;
  
  return function executedFunction(...args) {
    const context = this;
    
    // Clear previous timeout
    clearTimeout(timeoutId);
    
    // Set new timeout
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}

/**
 * Throttle function - ensures function is called at most once per specified time period
 * Useful for scroll events and resize handlers
 * @param {Function} func - Function to throttle
 * @param {number} limit - Minimum time between calls in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 100) {
  let inThrottle;
  
  return function executedFunction(...args) {
    const context = this;
    
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Sanitize HTML to prevent XSS attacks
 * Escapes special HTML characters
 * @param {string} html - Raw HTML string
 * @returns {string} Sanitized HTML string
 * 
 * Example:
 * const safe = sanitizeHTML('<script>alert("XSS")</script>');
 * // Returns: "&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;"
 */
function sanitizeHTML(html) {
  if (typeof html !== 'string') {
    return '';
  }
  
  const escapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;'
  };
  
  return html.replace(/[&<>"'/]/g, (char) => escapeMap[char]);
}

/**
 * Format date for display in the application
 * @param {Date|number|string} date - Date to format
 * @param {string} format - Format type: 'short', 'long', 'relative'
 * @returns {string} Formatted date string
 * 
 * Examples:
 * formatDate(new Date(), 'short') // "Jan 15, 2024"
 * formatDate(new Date(), 'long') // "January 15, 2024 at 3:45 PM"
 * formatDate(new Date(Date.now() - 3600000), 'relative') // "1 hour ago"
 */
function formatDate(date, format = 'short') {
  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    
    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }
    
    switch (format) {
      case 'short':
        return dateObj.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      
      case 'long':
        return dateObj.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        });
      
      case 'relative':
        return getRelativeTime(dateObj);
      
      default:
        return dateObj.toLocaleDateString();
    }
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
}

/**
 * Get relative time string (e.g., "2 hours ago")
 * @param {Date} date - Date to compare
 * @returns {string} Relative time string
 * @private
 */
function getRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSeconds < 60) {
    return 'just now';
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else if (diffDays < 30) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else {
    return formatDate(date, 'short');
  }
}

/**
 * Generate a unique ID
 * @param {string} prefix - Optional prefix for the ID
 * @returns {string} Unique ID string
 * 
 * Example:
 * generateUniqueId('topic') // "topic-abc123def456"
 * generateUniqueId() // "abc123def456"
 */
function generateUniqueId(prefix = '') {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 9);
  const uniqueId = `${timestamp}${randomStr}`;
  
  return prefix ? `${prefix}-${uniqueId}` : uniqueId;
}

/**
 * Safe localStorage operations with error handling
 * Handles QuotaExceededError, SecurityError, and other localStorage issues
 * Falls back to in-memory storage when localStorage is unavailable
 */
const safeStorage = (() => {
  // In-memory fallback storage
  const memoryStorage = new Map();
  let useMemory = false;
  
  /**
   * Check if localStorage is available
   * @returns {boolean} True if localStorage is available
   */
  function isLocalStorageAvailable() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }
  
  // Check availability on module load
  useMemory = !isLocalStorageAvailable();
  
  if (useMemory) {
    console.warn('localStorage unavailable, using in-memory storage. Data will not persist across page reloads.');
  }
  
  return {
    /**
     * Set item in storage
     * @param {string} key - Storage key
     * @param {*} value - Value to store (will be JSON stringified)
     * @returns {boolean} True if successful
     */
    setItem(key, value) {
      try {
        if (useMemory) {
          memoryStorage.set(key, JSON.stringify(value));
          return true;
        }
        
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        if (error.name === 'QuotaExceededError') {
          console.warn('Storage quota exceeded. Attempting to clear old data...');
          
          // Try to clear some space and retry
          try {
            // Clear oldest entries if we have a strategy
            // For now, just try to set in memory storage
            useMemory = true;
            memoryStorage.set(key, JSON.stringify(value));
            return true;
          } catch (retryError) {
            console.error('Failed to store data even after clearing:', retryError);
            return false;
          }
        } else if (error.name === 'SecurityError') {
          console.warn('localStorage access denied (private browsing or security restrictions)');
          useMemory = true;
          memoryStorage.set(key, JSON.stringify(value));
          return true;
        } else {
          console.error('Error storing data:', error);
          return false;
        }
      }
    },
    
    /**
     * Get item from storage
     * @param {string} key - Storage key
     * @returns {*} Parsed value or null if not found
     */
    getItem(key) {
      try {
        if (useMemory) {
          const value = memoryStorage.get(key);
          return value ? JSON.parse(value) : null;
        }
        
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
      } catch (error) {
        console.error('Error retrieving data:', error);
        return null;
      }
    },
    
    /**
     * Remove item from storage
     * @param {string} key - Storage key
     * @returns {boolean} True if successful
     */
    removeItem(key) {
      try {
        if (useMemory) {
          memoryStorage.delete(key);
          return true;
        }
        
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        console.error('Error removing data:', error);
        return false;
      }
    },
    
    /**
     * Clear all storage
     * @returns {boolean} True if successful
     */
    clear() {
      try {
        if (useMemory) {
          memoryStorage.clear();
          return true;
        }
        
        localStorage.clear();
        return true;
      } catch (error) {
        console.error('Error clearing storage:', error);
        return false;
      }
    },
    
    /**
     * Check if storage is available
     * @returns {boolean} True if localStorage is available (not in-memory mode)
     */
    isAvailable() {
      return !useMemory;
    }
  };
})();

/**
 * Safe content loading with error handling
 * Wraps content loading operations with try-catch and provides fallbacks
 * @param {Function} loader - Function that loads content
 * @param {*} fallback - Fallback value if loading fails
 * @returns {Promise} Promise resolving to content or fallback
 * 
 * Example:
 * const topic = await safeLoadContent(
 *   () => loadTopicData(topicId),
 *   { error: 'Topic not found' }
 * );
 */
async function safeLoadContent(loader, fallback = null) {
  try {
    const content = await loader();
    return content;
  } catch (error) {
    console.error('Error loading content:', error);
    return fallback;
  }
}

/**
 * Trap focus within a container element
 * Used for modals and mobile menus to keep keyboard navigation contained
 * Requirement 14.2: Support keyboard navigation
 * 
 * @param {HTMLElement} container - Container element to trap focus within
 * @returns {Function} Function to remove the focus trap
 * 
 * Example:
 * const removeTrap = trapFocus(modalElement);
 * // Later: removeTrap();
 */
function trapFocus(container) {
  if (!container) {
    console.warn('trapFocus: No container provided');
    return () => {};
  }
  
  // Get all focusable elements
  const focusableElements = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), ' +
    'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  
  if (focusableElements.length === 0) {
    return () => {};
  }
  
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];
  
  // Focus the first element
  firstFocusable.focus();
  
  // Handle tab key to trap focus
  function handleKeyDown(e) {
    if (e.key !== 'Tab') return;
    
    if (e.shiftKey) {
      // Shift + Tab: moving backwards
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      // Tab: moving forwards
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  }
  
  container.addEventListener('keydown', handleKeyDown);
  
  // Return cleanup function
  return () => {
    container.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Get all focusable elements within a container
 * @param {HTMLElement} container - Container to search within
 * @returns {NodeList} List of focusable elements
 */
function getFocusableElements(container) {
  return container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), ' +
    'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

/**
 * Check if an element is visible
 * @param {HTMLElement} element - Element to check
 * @returns {boolean} True if element is visible
 */
function isElementVisible(element) {
  if (!element) return false;
  
  return !!(
    element.offsetWidth ||
    element.offsetHeight ||
    element.getClientRects().length
  ) && window.getComputedStyle(element).visibility !== 'hidden';
}

/**
 * Announce message to screen readers
 * Creates a live region for accessibility announcements
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
function announceToScreenReader(message, priority = 'polite') {
  // Find or create live region
  let liveRegion = document.getElementById('screen-reader-announcements');
  
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.id = 'screen-reader-announcements';
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.style.position = 'absolute';
    liveRegion.style.left = '-10000px';
    liveRegion.style.width = '1px';
    liveRegion.style.height = '1px';
    liveRegion.style.overflow = 'hidden';
    document.body.appendChild(liveRegion);
  }
  
  // Update the message
  liveRegion.textContent = message;
  
  // Clear after announcement
  setTimeout(() => {
    liveRegion.textContent = '';
  }, 1000);
}

/**
 * Deep clone an object
 * @param {*} obj - Object to clone
 * @returns {*} Cloned object
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }
  
  if (obj instanceof Set) {
    return new Set(Array.from(obj).map(item => deepClone(item)));
  }
  
  if (obj instanceof Map) {
    const clonedMap = new Map();
    obj.forEach((value, key) => {
      clonedMap.set(deepClone(key), deepClone(value));
    });
    return clonedMap;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item));
  }
  
  const clonedObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      clonedObj[key] = deepClone(obj[key]);
    }
  }
  
  return clonedObj;
}

/**
 * Check if two values are deeply equal
 * @param {*} a - First value
 * @param {*} b - Second value
 * @returns {boolean} True if values are deeply equal
 */
function deepEqual(a, b) {
  if (a === b) return true;
  
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const item of a) {
      if (!b.has(item)) return false;
    }
    return true;
  }
  
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => deepEqual(item, b[index]));
  }
  
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  
  if (keysA.length !== keysB.length) return false;
  
  return keysA.every(key => deepEqual(a[key], b[key]));
}

/**
 * Create a safe event handler that catches errors
 * @param {Function} handler - Event handler function
 * @param {string} errorMessage - Custom error message
 * @returns {Function} Wrapped handler
 */
function safeEventHandler(handler, errorMessage = 'Error in event handler') {
  return function(...args) {
    try {
      return handler.apply(this, args);
    } catch (error) {
      console.error(errorMessage, error);
      // Optionally show user-friendly error
      return null;
    }
  };
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    debounce,
    throttle,
    sanitizeHTML,
    formatDate,
    generateUniqueId,
    safeStorage,
    safeLoadContent,
    trapFocus,
    getFocusableElements,
    isElementVisible,
    announceToScreenReader,
    deepClone,
    deepEqual,
    safeEventHandler
  };
}
