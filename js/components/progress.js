// Progress Tracker Component
// Tracks and displays user's learning progress
// Manages visited topics and progress percentage

/**
 * ProgressTracker class - Tracks learning progress and integrates with state management
 * Requirements: 8.1, 8.2, 8.3, 8.4
 */
class ProgressTracker {
  /**
   * Initialize ProgressTracker with StateManager and learningPath
   * @param {StateManager} stateManager - Application state manager
   * @param {Object} learningPath - Learning path structure from content.js
   */
  constructor(stateManager, learningPath) {
    if (!stateManager) {
      throw new Error('StateManager is required for ProgressTracker');
    }
    
    if (!learningPath) {
      throw new Error('learningPath is required for ProgressTracker');
    }
    
    this.stateManager = stateManager;
    this.learningPath = learningPath;
  }

  /**
   * Mark a topic as visited
   * Requirement 8.1: Track visited topics
   * Requirement 8.3: Update StateManager
   * Requirement 8.4: Persist to localStorage
   * 
   * @param {string} topicId - The ID of the topic to mark as visited
   */
  markTopicVisited(topicId) {
    if (!topicId || typeof topicId !== 'string') {
      console.warn('Invalid topicId provided to markTopicVisited:', topicId);
      return;
    }

    // Get current state
    const currentState = this.stateManager.getState();
    
    // Create new Set with visited topics
    const visitedTopics = new Set(currentState.visitedTopics);
    
    // Add the new topic to the set
    visitedTopics.add(topicId);
    
    // Update StateManager with new visited topics
    // Requirement 8.3: Updates StateManager
    this.stateManager.setState({
      visitedTopics: visitedTopics
    });
    
    // Persist to localStorage
    // Requirement 8.4: Persists to localStorage
    this.stateManager.persistToStorage();
  }

  /**
   * Get progress statistics
   * Requirement 8.2: Calculate percentage (visited/total * 100)
   * Integrates with learning path structure to calculate progress by category
   * 
   * @returns {Object} Progress object with overall and per-category statistics
   */
  getProgress() {
    // Get current visited topics from state
    const currentState = this.stateManager.getState();
    const visitedTopics = currentState.visitedTopics || [];
    
    // Convert to array if it's a Set (for compatibility)
    const visitedArray = Array.isArray(visitedTopics) 
      ? visitedTopics 
      : Array.from(visitedTopics);
    
    // Get overall progress using learningPath
    // Requirement 8.2: Calculate percentage (visited/total * 100)
    const overallProgress = this.learningPath.getOverallProgress(visitedArray);
    
    // Get progress by category using learningPath
    // Integrates with learning path structure to calculate progress by category
    const categoryProgress = this.learningPath.getCategoryProgress(visitedArray);
    
    // Return comprehensive progress object
    return {
      overall: {
        total: overallProgress.total,
        visited: overallProgress.visited,
        percentage: overallProgress.percentage
      },
      categories: categoryProgress,
      visitedTopics: visitedArray
    };
  }

  /**
   * Check if a specific topic has been visited
   * @param {string} topicId - The ID of the topic to check
   * @returns {boolean} True if topic has been visited, false otherwise
   */
  isTopicVisited(topicId) {
    const currentState = this.stateManager.getState();
    const visitedTopics = currentState.visitedTopics || [];
    
    // Handle both Set and Array formats
    if (visitedTopics instanceof Set) {
      return visitedTopics.has(topicId);
    } else if (Array.isArray(visitedTopics)) {
      return visitedTopics.includes(topicId);
    }
    
    return false;
  }

  /**
   * Get the count of visited topics
   * @returns {number} Number of topics visited
   */
  getVisitedCount() {
    const currentState = this.stateManager.getState();
    const visitedTopics = currentState.visitedTopics || [];
    
    // Handle both Set and Array formats
    if (visitedTopics instanceof Set) {
      return visitedTopics.size;
    } else if (Array.isArray(visitedTopics)) {
      return visitedTopics.length;
    }
    
    return 0;
  }

  /**
   * Get total number of topics in the learning path
   * @returns {number} Total number of topics
   */
  getTotalTopics() {
    const allTopics = this.learningPath.getRecommendedSequence();
    return allTopics.length;
  }

  /**
   * Reset all progress (clear visited topics)
   * Requirement 8.4: Persist changes to localStorage
   * @returns {boolean} True if reset was successful
   */
  reset() {
    try {
      // Clear visited topics in state
      this.stateManager.setState({
        visitedTopics: new Set()
      });
      
      // Persist to localStorage
      this.stateManager.persistToStorage();
      
      return true;
    } catch (error) {
      console.error('Error resetting progress:', error);
      return false;
    }
  }

  /**
   * Get next recommended topics based on current progress
   * @returns {Array} Array of recommended topic IDs
   */
  getNextRecommendedTopics() {
    const currentState = this.stateManager.getState();
    const visitedTopics = currentState.visitedTopics || [];
    
    // Convert to array if needed
    const visitedArray = Array.isArray(visitedTopics) 
      ? visitedTopics 
      : Array.from(visitedTopics);
    
    return this.learningPath.getNextRecommendedTopics(visitedArray);
  }

  /**
   * Render progress visualization HTML
   * Requirements: 8.2, 8.5
   * @returns {string} HTML string for progress visualization
   */
  render() {
    const progress = this.getProgress();
    const overall = progress.overall;
    const categories = progress.categories;

    return `
      <div class="progress-tracker-widget" role="region" aria-label="Learning Progress Tracker">
        <!-- Overall Progress -->
        <div class="overall-progress">
          <h3 class="progress-heading">Overall Progress</h3>
          <div class="progress-stats">
            <span class="progress-percentage">${overall.percentage}%</span>
            <span class="progress-count">${overall.visited} / ${overall.total} topics</span>
          </div>
          <div class="progress-bar-container" role="progressbar" 
               aria-valuenow="${overall.percentage}" 
               aria-valuemin="0" 
               aria-valuemax="100"
               aria-label="Overall learning progress ${overall.percentage}%">
            <div class="progress-bar-fill" style="width: ${overall.percentage}%"></div>
          </div>
        </div>

        <!-- Category Breakdown -->
        <div class="category-progress">
          <h4 class="category-progress-heading">Progress by Category</h4>
          <ul class="category-list" role="list">
            ${categories.map(cat => this.renderCategoryProgress(cat)).join('')}
          </ul>
        </div>

        <!-- Actions -->
        <div class="progress-actions">
          <button 
            id="reset-progress-btn" 
            class="btn btn-secondary btn-small"
            aria-label="Reset all progress">
            Reset Progress
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render progress for a single category
   * @param {Object} category - Category progress object
   * @returns {string} HTML string
   * @private
   */
  renderCategoryProgress(category) {
    return `
      <li class="category-progress-item" role="listitem">
        <div class="category-header">
          <span class="category-name">${this.escapeHtml(category.category)}</span>
          <span class="category-percentage">${category.percentage}%</span>
        </div>
        <div class="category-bar" role="progressbar"
             aria-valuenow="${category.percentage}"
             aria-valuemin="0"
             aria-valuemax="100"
             aria-label="${category.category} progress ${category.percentage}%">
          <div class="category-bar-fill" style="width: ${category.percentage}%"></div>
        </div>
        <span class="category-count">${category.visited} / ${category.total}</span>
      </li>
    `;
  }

  /**
   * Render compact progress indicator for sidebar
   * Requirements: 8.2, 8.5
   * @returns {string} HTML string for compact progress display
   */
  renderCompact() {
    const progress = this.getProgress();
    const overall = progress.overall;

    return `
      <aside class="progress-tracker-compact" aria-label="Learning progress">
        <h3>Your Progress</h3>
        <div class="progress-bar-container" role="progressbar" 
             aria-valuenow="${overall.percentage}" 
             aria-valuemin="0" 
             aria-valuemax="100"
             aria-label="Overall progress ${overall.percentage}%">
          <div class="progress-bar-fill" style="width: ${overall.percentage}%"></div>
        </div>
        <p class="progress-text">
          <span id="progress-count">${overall.visited}</span> of 
          <span id="progress-total">${overall.total}</span> topics completed
          <span class="progress-percentage-text">(${overall.percentage}%)</span>
        </p>
      </aside>
    `;
  }

  /**
   * Escape HTML to prevent XSS
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   * @private
   */
  escapeHtml(text) {
    if (!text) return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Export ProgressTracker class
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProgressTracker;
}
