// Search Component
// Implements search functionality across topics
// Handles search query processing and result display

/**
 * SearchComponent class
 * Provides real-time search across topics with relevance ranking
 * 
 * Validates: Requirements 6.2, 6.3
 */
class SearchComponent {
  /**
   * Initialize SearchComponent with topics data
   * @param {Object} topicsData - Object containing all topic data from content.js
   */
  constructor(topicsData) {
    if (!topicsData || typeof topicsData !== 'object') {
      throw new Error('SearchComponent requires valid topics data');
    }
    
    this.topics = topicsData;
    this.topicArray = Object.values(topicsData);
    
    // Performance tracking
    this.performanceBudget = 500; // milliseconds
  }

  /**
   * Tokenize a string into lowercase words
   * @param {string} text - Text to tokenize
   * @returns {string[]} Array of lowercase words
   */
  tokenize(text) {
    if (!text || typeof text !== 'string') {
      return [];
    }
    
    // Remove special characters and split on whitespace
    // Convert to lowercase for case-insensitive matching
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ') // Replace special chars except hyphens with space
      .split(/\s+/)
      .filter(word => word.length > 0);
  }

  /**
   * Calculate relevance score for a topic against query tokens
   * @param {Object} topic - Topic object to score
   * @param {string[]} queryTokens - Array of query tokens
   * @returns {Object} Score object with total and breakdown
   */
  calculateRelevance(topic, queryTokens) {
    let score = 0;
    const scoreBreakdown = {
      titleExact: 0,
      titlePartial: 0,
      definitionMatch: 0,
      tagMatch: 0
    };

    // Tokenize topic fields
    const titleTokens = this.tokenize(topic.title);
    const definitionTokens = this.tokenize(topic.definition);
    const tagTokens = topic.tags ? topic.tags.flatMap(tag => this.tokenize(tag)) : [];

    queryTokens.forEach(queryToken => {
      // Title matches (highest weight)
      // Exact title match
      if (titleTokens.some(token => token === queryToken)) {
        scoreBreakdown.titleExact += 10;
        score += 10;
      }
      // Partial title match (substring)
      else if (titleTokens.some(token => token.includes(queryToken) || queryToken.includes(token))) {
        scoreBreakdown.titlePartial += 5;
        score += 5;
      }

      // Tag matches (high weight)
      if (tagTokens.some(token => token === queryToken || token.includes(queryToken))) {
        scoreBreakdown.tagMatch += 7;
        score += 7;
      }

      // Definition matches (lower weight)
      if (definitionTokens.some(token => token === queryToken)) {
        scoreBreakdown.definitionMatch += 2;
        score += 2;
      } else if (definitionTokens.some(token => token.includes(queryToken) || queryToken.includes(token))) {
        scoreBreakdown.definitionMatch += 1;
        score += 1;
      }
    });

    return {
      total: score,
      breakdown: scoreBreakdown
    };
  }

  /**
   * Search topics with real-time performance
   * @param {string} query - Search query string
   * @returns {Object} Search results with metadata
   */
  search(query) {
    const startTime = performance.now();

    // Handle empty query
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return {
        results: [],
        query: '',
        count: 0,
        performanceMs: 0,
        withinBudget: true
      };
    }

    // Tokenize query
    const queryTokens = this.tokenize(query);
    
    if (queryTokens.length === 0) {
      return {
        results: [],
        query: query.trim(),
        count: 0,
        performanceMs: performance.now() - startTime,
        withinBudget: true
      };
    }

    // Score all topics
    const scoredTopics = this.topicArray.map(topic => {
      const relevance = this.calculateRelevance(topic, queryTokens);
      return {
        topic,
        score: relevance.total,
        scoreBreakdown: relevance.breakdown
      };
    });

    // Filter topics with score > 0 and sort by relevance
    const results = scoredTopics
      .filter(item => item.score > 0)
      .sort((a, b) => {
        // Primary sort: by score (descending)
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        // Secondary sort: alphabetically by title
        return a.topic.title.localeCompare(b.topic.title);
      })
      .map(item => ({
        id: item.topic.id,
        title: item.topic.title,
        category: item.topic.category,
        definition: item.topic.definition,
        tags: item.topic.tags,
        score: item.score,
        scoreBreakdown: item.scoreBreakdown
      }));

    const endTime = performance.now();
    const performanceMs = endTime - startTime;
    const withinBudget = performanceMs <= this.performanceBudget;

    // Log performance warning if over budget
    if (!withinBudget) {
      console.warn(
        `Search performance warning: ${performanceMs.toFixed(2)}ms exceeds budget of ${this.performanceBudget}ms`
      );
    }

    return {
      results,
      query: query.trim(),
      count: results.length,
      performanceMs: parseFloat(performanceMs.toFixed(2)),
      withinBudget
    };
  }

  /**
   * Get a brief description for search result display
   * @param {string} definition - Full topic definition
   * @param {number} maxLength - Maximum length of description
   * @returns {string} Truncated description
   */
  getBriefDescription(definition, maxLength = 150) {
    if (!definition || typeof definition !== 'string') {
      return '';
    }

    if (definition.length <= maxLength) {
      return definition;
    }

    // Truncate at word boundary
    const truncated = definition.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    
    if (lastSpace > 0) {
      return truncated.substring(0, lastSpace) + '...';
    }
    
    return truncated + '...';
  }

  /**
   * Get search suggestions based on partial query
   * Useful for autocomplete functionality
   * @param {string} partial - Partial query string
   * @param {number} limit - Maximum number of suggestions
   * @returns {string[]} Array of suggested topic titles
   */
  getSuggestions(partial, limit = 5) {
    if (!partial || typeof partial !== 'string' || partial.trim().length < 2) {
      return [];
    }

    const partialLower = partial.toLowerCase().trim();
    const suggestions = [];

    for (const topic of this.topicArray) {
      const titleLower = topic.title.toLowerCase();
      
      // Check if title starts with or contains the partial query
      if (titleLower.startsWith(partialLower) || titleLower.includes(partialLower)) {
        suggestions.push(topic.title);
        
        if (suggestions.length >= limit) {
          break;
        }
      }
    }

    return suggestions;
  }

  /**
   * Search by category
   * @param {string} category - Category name
   * @returns {Object[]} Array of topics in the category
   */
  searchByCategory(category) {
    if (!category || typeof category !== 'string') {
      return [];
    }

    const categoryLower = category.toLowerCase().trim();
    
    return this.topicArray
      .filter(topic => topic.category.toLowerCase() === categoryLower)
      .sort((a, b) => a.order - b.order)
      .map(topic => ({
        id: topic.id,
        title: topic.title,
        category: topic.category,
        definition: this.getBriefDescription(topic.definition),
        order: topic.order
      }));
  }

  /**
   * Search by tag
   * @param {string} tag - Tag to search for
   * @returns {Object[]} Array of topics with the tag
   */
  searchByTag(tag) {
    if (!tag || typeof tag !== 'string') {
      return [];
    }

    const tagLower = tag.toLowerCase().trim();
    
    return this.topicArray
      .filter(topic => 
        topic.tags && 
        topic.tags.some(t => t.toLowerCase() === tagLower)
      )
      .map(topic => ({
        id: topic.id,
        title: topic.topic,
        category: topic.category,
        definition: this.getBriefDescription(topic.definition),
        tags: topic.tags
      }));
  }

  /**
   * Get all unique tags from topics
   * @returns {string[]} Sorted array of unique tags
   */
  getAllTags() {
    const tagsSet = new Set();
    
    this.topicArray.forEach(topic => {
      if (topic.tags && Array.isArray(topic.tags)) {
        topic.tags.forEach(tag => tagsSet.add(tag));
      }
    });

    return Array.from(tagsSet).sort();
  }

  /**
   * Get statistics about searchable content
   * @returns {Object} Statistics object
   */
  getStats() {
    return {
      totalTopics: this.topicArray.length,
      categories: [...new Set(this.topicArray.map(t => t.category))].length,
      tags: this.getAllTags().length,
      performanceBudget: this.performanceBudget
    };
  }

  /**
   * Render search results as HTML
   * Requirements: 6.1, 6.4, 6.5
   * @param {Object} searchResult - Result from search() method
   * @returns {string} HTML string for search results
   */
  renderResults(searchResult) {
    if (!searchResult || !searchResult.results) {
      return '<p class="no-results">No search performed.</p>';
    }

    const { results, query, count, performanceMs } = searchResult;

    // No results case - Requirement 6.5
    if (count === 0) {
      return `
        <div class="search-results-empty">
          <p class="no-results">No results found for "<strong>${this.escapeHtml(query)}</strong>"</p>
          <p class="search-suggestion">Try using different keywords or browse topics from the navigation menu.</p>
        </div>
      `;
    }

    // Results found - Requirement 6.4
    return `
      <div class="search-results-container">
        <div class="search-results-header">
          <h2>Search Results</h2>
          <p class="results-meta">
            Found <strong>${count}</strong> result${count !== 1 ? 's' : ''} for "<strong>${this.escapeHtml(query)}</strong>"
            <span class="search-time">(${performanceMs}ms)</span>
          </p>
        </div>
        <ul class="search-results-list" role="list">
          ${results.map(result => this.renderResultItem(result)).join('')}
        </ul>
      </div>
    `;
  }

  /**
   * Render a single search result item
   * Requirement 6.4: Display topic names with brief descriptions
   * @param {Object} result - Search result object
   * @returns {string} HTML string for result item
   * @private
   */
  renderResultItem(result) {
    const briefDesc = this.getBriefDescription(result.definition, 120);
    
    return `
      <li class="search-result-item" role="listitem">
        <article class="result-card">
          <header class="result-header">
            <h3 class="result-title">
              <a href="/topic/${result.id}" class="result-link">
                ${this.escapeHtml(result.title)}
              </a>
            </h3>
            <span class="result-category">${this.escapeHtml(result.category)}</span>
          </header>
          <p class="result-description">${this.escapeHtml(briefDesc)}</p>
          ${result.tags && result.tags.length > 0 ? `
            <div class="result-tags" role="list" aria-label="Topic tags">
              ${result.tags.slice(0, 3).map(tag => `
                <span class="result-tag" role="listitem">${this.escapeHtml(tag)}</span>
              `).join('')}
            </div>
          ` : ''}
        </article>
      </li>
    `;
  }

  /**
   * Clear search results and reset UI
   * Requirement 6.5: Clear search state
   * @returns {string} HTML string for cleared state
   */
  clear() {
    return `
      <div class="search-cleared">
        <p>Search cleared. Use the search bar above to find topics.</p>
      </div>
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

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SearchComponent;
}
