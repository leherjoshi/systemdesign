# System Design Learning Hub

A comprehensive learning platform for mastering system design concepts from basics to advanced topics.

## Features

- 📚 **21 System Design Topics** - From fundamentals to advanced concepts
- 🗺️ **Learning Roadmap** - Structured path with categories and dependencies
- 📊 **Progress Tracking** - Visual progress bar and completion tracking
- 🎨 **Dark/Light Theme** - Toggle between themes with localStorage persistence
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- 🔍 **Search Functionality** - Quick topic search
- 💡 **Interactive Navigation** - Collapsible sidebar with category organization
- 📝 **Practice Questions** - Interview questions organized by difficulty

## Topics Covered

### Basics
- Introduction to System Design
- Client-Server Architecture
- HTTP/REST APIs

### Databases
- SQL vs NoSQL
- Database Sharding
- Database Replication

### Caching
- Caching Strategies
- CDN (Content Delivery Network)
- Cache Invalidation

### Load Balancing
- Load Balancers
- Load Balancing Algorithms
- Health Checks

### Scalability
- Horizontal vs Vertical Scaling
- Rate Limiting
- API Gateway

### Distributed Systems
- CAP Theorem
- Message Queues
- Consistent Hashing

### Microservices
- Microservices Architecture
- Service Discovery

### DevOps
- CI/CD Pipelines

## Getting Started

### Quick Start

1. Clone the repository:
```bash
git clone <repository-url>
cd system-design
```

2. Serve the files with a local HTTP server:
```bash
# Using Python 3
python3 -m http.server 8000

# Or using Node.js http-server
npx http-server -p 8000
```

3. Open your browser:
```
http://localhost:8000
```

### Project Structure

```
system-design/
├── index.html          # Main entry point
├── css/
│   ├── themes.css      # Theme variables (light/dark)
│   ├── main.css        # Core layout styles
│   ├── components.css  # Component-specific styles
│   └── responsive.css  # Responsive breakpoints
├── js/
│   ├── app.js          # Application initialization
│   ├── content.js      # All topic data
│   ├── router.js       # Client-side routing
│   ├── state.js        # State management
│   ├── utils.js        # Utility functions
│   └── components/
│       ├── navigation.js  # Sidebar navigation
│       ├── renderer.js    # Content rendering
│       ├── progress.js    # Progress tracking
│       ├── search.js      # Search functionality
│       └── theme.js       # Theme management
└── assets/
    └── diagrams/       # SVG diagrams (placeholder)
```

## Technologies

- **Vanilla JavaScript** - No frameworks, pure ES6+
- **CSS Variables** - For theming and consistency
- **LocalStorage** - For progress and theme persistence
- **Responsive Design** - Mobile-first approach
- **Semantic HTML** - Accessible markup

## Features in Detail

### Navigation
- Hierarchical category-based organization
- Active topic highlighting
- Visited topic indicators
- Collapsible sidebar for mobile

### Content Rendering
- Dynamic topic loading
- Structured sections (Definition, Use Cases, Examples, etc.)
- Visual diagrams for each topic
- Interview questions with answers

### Progress Tracking
- Automatic tracking of visited topics
- Visual progress bar
- Category-based progress
- Persistent across sessions

### Theming
- Light and dark mode
- Smooth transitions
- WCAG AA compliant colors
- LocalStorage persistence

### Responsive Design
- Mobile: < 768px (collapsible sidebar)
- Tablet: 768px - 1024px
- Desktop: > 1024px
- Touch-friendly targets on mobile

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## License

This project is open source and available for educational purposes.

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## Author

Built with passion for learning system design concepts.
