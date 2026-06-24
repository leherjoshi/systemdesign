/**
 * Router Integration Example
 * Demonstrates how Router integrates with other components
 * This file shows the expected usage patterns in the main app
 */

// Example: Initialize router in app.js
function initializeApp() {
  const router = new Router();
  
  // Register route change handler
  router.onRouteChange((route) => {
    console.log('Route changed:', route);
    
    // Update page based on route
    switch (route.page) {
      case 'home':
        renderHomepage();
        break;
      
      case 'topic':
        if (route.params.topicId) {
          renderTopicPage(route.params.topicId);
        }
        break;
      
      case 'practice':
        renderPracticePage();
        break;
      
      case 'notFound':
        render404Page();
        break;
    }
    
    // Update navigation active state
    updateNavigationActiveState(route);
    
    // Track visited topics (for progress tracking)
    if (route.page === 'topic' && route.params.topicId) {
      trackTopicVisit(route.params.topicId);
    }
  });
  
  // Initial route rendering
  const initialRoute = router.getCurrentRoute();
  console.log('Initial route:', initialRoute);
  
  return router;
}

// Example: Navigation component integration
class NavigationComponent {
  constructor(router) {
    this.router = router;
  }
  
  setupEventListeners() {
    // Intercept clicks on navigation links
    document.querySelectorAll('[data-route]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const path = link.getAttribute('data-route');
        this.router.navigateTo(path);
      });
    });
  }
  
  highlightActive(route) {
    // Remove active class from all links
    document.querySelectorAll('[data-route]').forEach(link => {
      link.classList.remove('active');
    });
    
    // Add active class to current route
    if (route.page === 'topic' && route.params.topicId) {
      const activeLink = document.querySelector(`[data-route="/topic/${route.params.topicId}"]`);
      if (activeLink) {
        activeLink.classList.add('active');
      }
    } else {
      const activeLink = document.querySelector(`[data-route="/${route.page === 'home' ? '' : route.page}"]`);
      if (activeLink) {
        activeLink.classList.add('active');
      }
    }
  }
}

// Example: Content renderer integration
function renderTopicPage(topicId) {
  const contentContainer = document.getElementById('content');
  
  // Load topic data
  const topic = getTopicById(topicId);
  
  if (!topic) {
    console.error(`Topic not found: ${topicId}`);
    render404Page();
    return;
  }
  
  // Render topic content
  contentContainer.innerHTML = `
    <article class="topic-detail">
      <h1>${topic.title}</h1>
      <p class="category">${topic.category}</p>
      <div class="definition">
        ${topic.definition}
      </div>
      <!-- More topic content... -->
    </article>
  `;
}

// Example: Progress tracking integration
function trackTopicVisit(topicId) {
  // Get visited topics from localStorage
  const visited = JSON.parse(localStorage.getItem('visitedTopics') || '[]');
  
  // Add topic if not already visited
  if (!visited.includes(topicId)) {
    visited.push(topicId);
    localStorage.setItem('visitedTopics', JSON.stringify(visited));
    
    // Update progress display
    updateProgressDisplay(visited.length);
  }
}

// Example: Search component integration
class SearchComponent {
  constructor(router) {
    this.router = router;
  }
  
  handleSearchResultClick(topicId) {
    // Navigate to topic using router
    this.router.navigateTo(`/topic/${topicId}`);
    
    // Close search dropdown
    this.closeSearchResults();
  }
}

// Example HTML structure for navigation links
const exampleHTML = `
<!-- Navigation links with data-route attributes -->
<nav class="sidebar">
  <ul>
    <li><a href="/" data-route="/">Home</a></li>
    <li><a href="/practice" data-route="/practice">Practice</a></li>
    
    <li class="category">Basics</li>
    <li><a href="/topic/client-server" data-route="/topic/client-server">Client-Server Architecture</a></li>
    <li><a href="/topic/http-rest" data-route="/topic/http-rest">HTTP/REST APIs</a></li>
    
    <li class="category">Databases</li>
    <li><a href="/topic/database-sharding" data-route="/topic/database-sharding">Database Sharding</a></li>
    <li><a href="/topic/database-replication" data-route="/topic/database-replication">Database Replication</a></li>
  </ul>
</nav>
`;

console.log('Router integration patterns defined');
console.log('See comments above for usage examples');
