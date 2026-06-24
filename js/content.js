// Content Data Module
// Contains all topic definitions and practice questions
// Provides content retrieval functions

// ========================================
// LEARNING PATH STRUCTURE
// ========================================

// Learning Path Structure
// Defines the recommended topic progression and dependencies
const learningPath = {
  categories: [
    {
      name: 'Basics',
      order: 1,
      description: 'Fundamental concepts of system design and architecture',
      topics: [
        'introduction-to-system-design',
        'client-server-architecture',
        'http-rest-apis'
      ]
    },
    {
      name: 'Databases',
      order: 2,
      description: 'Database concepts, types, and scaling strategies',
      topics: [
        'sql-vs-nosql',
        'database-sharding',
        'database-replication'
      ]
    },
    {
      name: 'Caching',
      order: 3,
      description: 'Caching strategies and content delivery optimization',
      topics: [
        'caching-strategies',
        'cdn-content-delivery-network',
        'cache-invalidation'
      ]
    },
    {
      name: 'Load Balancing',
      order: 4,
      description: 'Distributing traffic across multiple servers',
      topics: [
        'load-balancers',
        'load-balancing-algorithms',
        'health-checks'
      ]
    },
    {
      name: 'Scalability',
      order: 5,
      description: 'Scaling systems to handle growth',
      topics: [
        'horizontal-vs-vertical-scaling',
        'rate-limiting',
        'api-gateway'
      ]
    },
    {
      name: 'Distributed Systems',
      order: 6,
      description: 'Building reliable distributed systems',
      topics: [
        'cap-theorem',
        'message-queues',
        'consistent-hashing'
      ]
    },
    {
      name: 'Microservices',
      order: 7,
      description: 'Microservices architecture patterns',
      topics: [
        'microservices-architecture',
        'service-discovery'
      ]
    },
    {
      name: 'DevOps',
      order: 8,
      description: 'Deployment and delivery pipelines',
      topics: [
        'ci-cd-pipelines'
      ]
    }
  ],
  
  // Topic dependencies and prerequisites
  // Maps topic IDs to their prerequisite topic IDs
  dependencies: {
    // Basics - no prerequisites (foundation topics)
    'introduction-to-system-design': [],
    'client-server-architecture': ['introduction-to-system-design'],
    'http-rest-apis': ['client-server-architecture'],
    
    // Databases - requires basics
    'sql-vs-nosql': ['http-rest-apis'],
    'database-sharding': ['sql-vs-nosql', 'horizontal-vs-vertical-scaling'],
    'database-replication': ['sql-vs-nosql'],
    
    // Caching - requires basics and databases
    'caching-strategies': ['sql-vs-nosql'],
    'cdn-content-delivery-network': ['caching-strategies', 'load-balancers'],
    'cache-invalidation': ['caching-strategies'],
    
    // Load Balancing - requires basics
    'load-balancers': ['client-server-architecture', 'horizontal-vs-vertical-scaling'],
    'load-balancing-algorithms': ['load-balancers'],
    'health-checks': ['load-balancers'],
    
    // Scalability - requires basics and databases
    'horizontal-vs-vertical-scaling': ['sql-vs-nosql'],
    'rate-limiting': ['http-rest-apis'],
    'api-gateway': ['http-rest-apis', 'load-balancers'],
    
    // Distributed Systems - requires multiple previous concepts
    'cap-theorem': ['database-replication', 'database-sharding'],
    'message-queues': ['client-server-architecture', 'horizontal-vs-vertical-scaling'],
    'consistent-hashing': ['database-sharding', 'load-balancing-algorithms'],
    
    // Microservices - requires distributed systems knowledge
    'microservices-architecture': ['api-gateway', 'message-queues'],
    'service-discovery': ['load-balancers'],
    
    // DevOps - final topic requiring most concepts
    'ci-cd-pipelines': ['microservices-architecture']
  },
  
  // Get all topics in recommended learning order (flattened)
  getRecommendedSequence() {
    const sequence = [];
    this.categories.forEach(category => {
      category.topics.forEach(topicId => {
        sequence.push(topicId);
      });
    });
    return sequence;
  },
  
  // Get category for a specific topic ID
  getCategoryForTopic(topicId) {
    for (const category of this.categories) {
      if (category.topics.includes(topicId)) {
        return category;
      }
    }
    return null;
  },
  
  // Get prerequisites for a topic
  getPrerequisites(topicId) {
    return this.dependencies[topicId] || [];
  },
  
  // Check if prerequisites are met for a topic
  arePrerequisitesMet(topicId, visitedTopics) {
    const prerequisites = this.getPrerequisites(topicId);
    return prerequisites.every(prereqId => visitedTopics.has(prereqId));
  },
  
  // Get next recommended topics based on visited topics
  getNextRecommendedTopics(visitedTopics) {
    const visitedSet = new Set(visitedTopics);
    const recommendedSequence = this.getRecommendedSequence();
    const nextTopics = [];
    
    for (const topicId of recommendedSequence) {
      // Skip already visited topics
      if (visitedSet.has(topicId)) {
        continue;
      }
      
      // Check if prerequisites are met
      if (this.arePrerequisitesMet(topicId, visitedSet)) {
        nextTopics.push(topicId);
      }
      
      // Return up to 3 next recommended topics
      if (nextTopics.length >= 3) {
        break;
      }
    }
    
    return nextTopics;
  },
  
  // Get progress statistics by category
  getCategoryProgress(visitedTopics) {
    const visitedSet = new Set(visitedTopics);
    const progress = [];
    
    this.categories.forEach(category => {
      const totalTopics = category.topics.length;
      const visitedCount = category.topics.filter(topicId => 
        visitedSet.has(topicId)
      ).length;
      const percentage = totalTopics > 0 
        ? Math.round((visitedCount / totalTopics) * 100) 
        : 0;
      
      progress.push({
        category: category.name,
        order: category.order,
        total: totalTopics,
        visited: visitedCount,
        percentage: percentage,
        topics: category.topics
      });
    });
    
    return progress;
  },
  
  // Get overall progress
  getOverallProgress(visitedTopics) {
    const visitedSet = new Set(visitedTopics);
    const allTopics = this.getRecommendedSequence();
    const totalTopics = allTopics.length;
    const visitedCount = allTopics.filter(topicId => 
      visitedSet.has(topicId)
    ).length;
    
    return {
      total: totalTopics,
      visited: visitedCount,
      percentage: totalTopics > 0 
        ? Math.round((visitedCount / totalTopics) * 100) 
        : 0
    };
  },
  
  // Get topic relationships (topics that depend on this topic)
  getTopicDependents(topicId) {
    const dependents = [];
    
    for (const [topic, prerequisites] of Object.entries(this.dependencies)) {
      if (prerequisites.includes(topicId)) {
        dependents.push(topic);
      }
    }
    
    return dependents;
  },
  
  // Validate learning path structure
  validatePath() {
    const errors = [];
    const allTopicIds = this.getRecommendedSequence();
    
    // Check for duplicate topic IDs
    const uniqueTopics = new Set(allTopicIds);
    if (uniqueTopics.size !== allTopicIds.length) {
      errors.push('Duplicate topic IDs found in learning path');
    }
    
    // Check that all dependencies reference valid topics
    for (const [topicId, prerequisites] of Object.entries(this.dependencies)) {
      if (!allTopicIds.includes(topicId)) {
        errors.push(`Topic '${topicId}' in dependencies not found in categories`);
      }
      
      prerequisites.forEach(prereqId => {
        if (!allTopicIds.includes(prereqId)) {
          errors.push(`Prerequisite '${prereqId}' for '${topicId}' not found in categories`);
        }
      });
    }
    
    // Check for circular dependencies
    const checkCircular = (topicId, visited = new Set()) => {
      if (visited.has(topicId)) {
        return true; // Circular dependency found
      }
      
      visited.add(topicId);
      const prerequisites = this.getPrerequisites(topicId);
      
      for (const prereqId of prerequisites) {
        if (checkCircular(prereqId, new Set(visited))) {
          return true;
        }
      }
      
      return false;
    };
    
    allTopicIds.forEach(topicId => {
      if (checkCircular(topicId)) {
        errors.push(`Circular dependency detected for topic '${topicId}'`);
      }
    });
    
    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
};

// ========================================
// TOPIC DATA
// ========================================
const topics = {
  // Basics Category
  'introduction-to-system-design': {
    id: 'introduction-to-system-design',
    title: 'Introduction to System Design',
    category: 'basics',
    order: 1,
    definition: `System design is the process of defining the architecture, components, modules, interfaces, and data for a system to satisfy specified requirements. It involves making high-level decisions about how a software system will be structured and how its components will interact to deliver the desired functionality at scale.`,
    useCases: [
      'Designing scalable web applications that serve millions of users',
      'Planning the architecture for distributed systems',
      'Preparing for technical interviews at major tech companies',
      'Understanding trade-offs in software architecture decisions'
    ],
    realWorldExample: {
      company: 'Twitter',
      scenario: 'Twitter had to evolve from a simple monolithic application to a complex distributed system. They needed to handle millions of tweets per day, ensure high availability, and provide real-time updates to users globally. This required careful system design including database sharding, caching strategies, load balancing, and asynchronous message processing.',
      diagram: 'twitter-architecture'
    },
    advantages: [
      'Helps build scalable and maintainable systems',
      'Enables better decision-making through understanding trade-offs',
      'Improves communication between team members',
      'Identifies potential bottlenecks early in development',
      'Provides a blueprint for implementation'
    ],
    disadvantages: [
      'Can be time-consuming in the planning phase',
      'Requires experience to make optimal decisions',
      'May over-engineer solutions for simple problems',
      'Needs to balance theoretical best practices with practical constraints'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="50" width="150" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="125" y="95" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Client</text><rect x="325" y="50" width="150" height="80" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="95" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Server</text><rect x="600" y="50" width="150" height="80" fill="#50C878" stroke="#333" stroke-width="2"/><text x="675" y="95" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Database</text><line x1="200" y1="90" x2="325" y2="90" stroke="#333" stroke-width="2" marker-end="url(#arrowhead)"/><line x1="475" y1="90" x2="600" y2="90" stroke="#333" stroke-width="2" marker-end="url(#arrowhead)"/><defs><marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Basic three-tier architecture showing client, server, and database components'
    },
    interviewQuestions: [
      {
        question: 'What is system design and why is it important?',
        difficulty: 'beginner',
        answer: 'System design is the process of defining the architecture, components, and interactions of a software system to meet specified requirements. It\'s important because it helps us build scalable, reliable, and maintainable systems. Good system design enables systems to handle growth, ensures high availability, and makes systems easier to debug and modify.',
        keyPoints: [
          'Defines overall architecture and component interactions',
          'Ensures scalability and reliability',
          'Helps identify potential bottlenecks early',
          'Facilitates team communication and planning'
        ]
      },
      {
        question: 'What are the key considerations when designing a system?',
        difficulty: 'intermediate',
        answer: 'Key considerations include: scalability (handling growth), reliability (minimizing downtime), availability (system uptime), performance (response time), maintainability (ease of updates), security (data protection), and cost (infrastructure expenses). You must also consider trade-offs between these factors, such as consistency vs. availability (CAP theorem), and choose appropriate technologies for the use case.',
        keyPoints: [
          'Scalability, reliability, and availability',
          'Performance and latency requirements',
          'Security and data protection',
          'Cost and maintenance considerations',
          'Understanding trade-offs between factors'
        ]
      },
      {
        question: 'How do you approach a system design interview question?',
        difficulty: 'intermediate',
        answer: 'Start by clarifying requirements (functional and non-functional). Ask about scale (users, requests, data volume) and constraints. Then, define the high-level architecture with major components. Discuss data models and storage solutions. Address scalability concerns like caching, load balancing, and database scaling. Finally, discuss trade-offs and potential bottlenecks. Throughout, communicate your thought process clearly.',
        keyPoints: [
          'Clarify requirements and constraints',
          'Define high-level architecture first',
          'Discuss data models and storage',
          'Address scalability and reliability',
          'Communicate trade-offs clearly'
        ]
      },
      {
        question: 'What\'s the difference between vertical and horizontal scaling?',
        difficulty: 'beginner',
        answer: 'Vertical scaling (scaling up) means adding more resources (CPU, RAM, storage) to a single server. Horizontal scaling (scaling out) means adding more servers to distribute the load. Vertical scaling is simpler but has physical limits and creates a single point of failure. Horizontal scaling is more complex but provides better fault tolerance and virtually unlimited scaling potential.',
        keyPoints: [
          'Vertical: Add resources to one server',
          'Horizontal: Add more servers',
          'Vertical has limits, horizontal is more scalable',
          'Horizontal provides better fault tolerance'
        ]
      }
    ],
    tags: ['fundamentals', 'architecture', 'scalability', 'interview-prep', 'basics']
  },

  'client-server-architecture': {
    id: 'client-server-architecture',
    title: 'Client-Server Architecture',
    category: 'basics',
    order: 2,
    definition: `Client-server architecture is a distributed computing model where client applications request services and resources from server applications. The client initiates communication, the server processes requests and sends responses. This separation of concerns allows for centralized data management and business logic on the server while providing user interfaces on clients.`,
    useCases: [
      'Web applications where browsers (clients) communicate with web servers',
      'Mobile apps that fetch data from backend APIs',
      'Desktop applications that sync data with cloud services',
      'Email systems where email clients connect to mail servers'
    ],
    realWorldExample: {
      company: 'Gmail',
      scenario: 'Gmail uses a client-server architecture where the web browser or mobile app acts as the client. When you send an email, the client sends the email data to Google\'s servers. The servers handle storage, spam filtering, searching, and delivery to recipients. The client focuses on providing a clean user interface while servers handle the complex backend operations.',
      diagram: 'gmail-client-server'
    },
    advantages: [
      'Centralized data management and security',
      'Easier maintenance and updates on the server side',
      'Clients can be lightweight (thin clients)',
      'Multiple clients can access the same server resources',
      'Clear separation of concerns between presentation and business logic'
    ],
    disadvantages: [
      'Server can become a bottleneck or single point of failure',
      'Requires network connectivity',
      'Server maintenance and scaling costs',
      'Network latency affects user experience'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="50" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="110" y="95" text-anchor="middle" fill="white" font-size="12">Web Browser</text><rect x="50" y="180" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="110" y="225" text-anchor="middle" fill="white" font-size="12">Mobile App</text><rect x="50" y="310" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="110" y="355" text-anchor="middle" fill="white" font-size="12">Desktop App</text><rect x="340" y="180" width="150" height="120" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="415" y="230" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Server</text><text x="415" y="250" text-anchor="middle" fill="white" font-size="11">Request Handler</text><text x="415" y="270" text-anchor="middle" fill="white" font-size="11">Business Logic</text><rect x="600" y="180" width="120" height="120" fill="#50C878" stroke="#333" stroke-width="2"/><text x="660" y="235" text-anchor="middle" fill="white" font-size="12">Database</text><line x1="170" y1="90" x2="340" y2="220" stroke="#333" stroke-width="2"/><line x1="170" y1="220" x2="340" y2="230" stroke="#333" stroke-width="2"/><line x1="170" y1="350" x2="340" y2="260" stroke="#333" stroke-width="2"/><line x1="490" y1="240" x2="600" y2="240" stroke="#333" stroke-width="2" marker-end="url(#arrowhead2)"/><defs><marker id="arrowhead2" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs><text x="250" y="170" fill="#333" font-size="11">HTTP Requests</text></svg>',
      description: 'Multiple clients (web, mobile, desktop) communicating with a central server that connects to a database'
    },
    interviewQuestions: [
      {
        question: 'Explain the client-server architecture and its main components.',
        difficulty: 'beginner',
        answer: 'Client-server architecture consists of two main components: clients and servers. Clients are applications that request services (like web browsers or mobile apps). Servers are programs that provide services and resources. Clients initiate requests, servers process them and return responses. This model allows for centralized data management on servers while distributing user interfaces across many clients.',
        keyPoints: [
          'Clients request services, servers provide them',
          'Centralized data and logic on servers',
          'Distributed user interfaces on clients',
          'Communication via network protocols (HTTP, TCP, etc.)'
        ]
      },
      {
        question: 'What are the advantages and disadvantages of client-server architecture?',
        difficulty: 'intermediate',
        answer: 'Advantages include centralized data management, easier server-side updates, security control, and multiple clients accessing the same resources. Disadvantages include server becoming a bottleneck, single point of failure risk, network dependency, and scaling challenges. The server must handle all client requests, which can become expensive as traffic grows.',
        keyPoints: [
          'Pros: centralized control, security, easy updates',
          'Cons: potential bottleneck, single point of failure',
          'Network latency impacts user experience',
          'Scaling requires horizontal or vertical server scaling'
        ]
      },
      {
        question: 'How would you handle a situation where a server becomes overloaded with client requests?',
        difficulty: 'advanced',
        answer: 'Multiple strategies: 1) Implement load balancing to distribute requests across multiple servers, 2) Add caching layers (CDN, Redis) to reduce server load, 3) Use rate limiting to prevent abuse, 4) Implement asynchronous processing with message queues for heavy tasks, 5) Scale horizontally by adding more servers, 6) Optimize database queries and add database replicas for read scaling. The best approach depends on the bottleneck (CPU, memory, database, network).',
        keyPoints: [
          'Load balancing across multiple servers',
          'Caching to reduce repeated processing',
          'Rate limiting and throttling',
          'Asynchronous processing for heavy tasks',
          'Database optimization and replication'
        ]
      }
    ],
    tags: ['architecture', 'networking', 'client', 'server', 'distributed-systems']
  },

  'http-rest-apis': {
    id: 'http-rest-apis',
    title: 'HTTP/REST APIs',
    category: 'basics',
    order: 3,
    definition: `HTTP (Hypertext Transfer Protocol) is the foundation of data communication on the web. REST (Representational State Transfer) is an architectural style for designing networked applications using HTTP methods (GET, POST, PUT, DELETE) to perform operations on resources identified by URLs. RESTful APIs provide a standardized way for clients and servers to communicate.`,
    useCases: [
      'Building web APIs for mobile and web applications',
      'Creating microservices that communicate over HTTP',
      'Integrating third-party services and platforms',
      'Exposing backend functionality to frontend applications'
    ],
    realWorldExample: {
      company: 'Stripe',
      scenario: 'Stripe provides a RESTful API for payment processing. Developers make HTTP requests to endpoints like POST /v1/charges to create charges, GET /v1/customers/:id to retrieve customer data, and DELETE /v1/subscriptions/:id to cancel subscriptions. The API uses standard HTTP methods, status codes (200, 404, 500), and JSON for data exchange, making it intuitive and easy to integrate.',
      diagram: 'stripe-api'
    },
    advantages: [
      'Simple and standardized communication protocol',
      'Stateless nature makes servers easier to scale',
      'Human-readable URLs and resource-based design',
      'Wide language and framework support',
      'Caching capabilities built into HTTP'
    ],
    disadvantages: [
      'Over-fetching or under-fetching of data',
      'Multiple round trips may be needed for related data',
      'No built-in real-time communication (need WebSockets)',
      'Versioning can be challenging',
      'Limited query capabilities compared to GraphQL'
    ],
    diagram: {
      type: 'sequence',
      svg: '<svg viewBox="0 0 700 500" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="30" width="100" height="50" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="100" y="60" text-anchor="middle" fill="white" font-size="12">Client</text><rect x="500" y="30" width="100" height="50" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="550" y="60" text-anchor="middle" fill="white" font-size="12">Server</text><line x1="100" y1="80" x2="100" y2="450" stroke="#999" stroke-width="1" stroke-dasharray="5,5"/><line x1="550" y1="80" x2="550" y2="450" stroke="#999" stroke-width="1" stroke-dasharray="5,5"/><line x1="100" y1="120" x2="550" y2="120" stroke="#333" stroke-width="2" marker-end="url(#arrowhead3)"/><text x="325" y="110" text-anchor="middle" font-size="11">GET /api/users/123</text><rect x="520" y="140" width="100" height="60" fill="#FFE5B4" stroke="#333" stroke-width="1"/><text x="570" y="165" text-anchor="middle" font-size="10">Process</text><text x="570" y="180" text-anchor="middle" font-size="10">Request</text><line x1="550" y1="220" x2="100" y2="220" stroke="#333" stroke-width="2" marker-end="url(#arrowhead3)"/><text x="325" y="210" text-anchor="middle" font-size="11">200 OK + JSON Data</text><line x1="100" y1="280" x2="550" y2="280" stroke="#333" stroke-width="2" marker-end="url(#arrowhead3)"/><text x="325" y="270" text-anchor="middle" font-size="11">POST /api/users</text><text x="325" y="295" text-anchor="middle" font-size="10">{name: "John", email: "..."}</text><rect x="520" y="300" width="100" height="60" fill="#FFE5B4" stroke="#333" stroke-width="1"/><text x="570" y="325" text-anchor="middle" font-size="10">Create</text><text x="570" y="340" text-anchor="middle" font-size="10">User</text><line x1="550" y1="380" x2="100" y2="380" stroke="#333" stroke-width="2" marker-end="url(#arrowhead3)"/><text x="325" y="370" text-anchor="middle" font-size="11">201 Created + User ID</text><defs><marker id="arrowhead3" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'HTTP request-response cycle showing GET and POST operations in a RESTful API'
    },
    interviewQuestions: [
      {
        question: 'What is REST and what are its main principles?',
        difficulty: 'beginner',
        answer: 'REST (Representational State Transfer) is an architectural style for building web services. Main principles include: 1) Client-server separation, 2) Statelessness (each request contains all needed information), 3) Cacheability (responses can be cached), 4) Uniform interface (standard HTTP methods), 5) Layered system, and 6) Resource-based URLs. These principles make APIs scalable, maintainable, and easy to understand.',
        keyPoints: [
          'Stateless communication',
          'Resource-based URLs (/users/:id)',
          'Standard HTTP methods (GET, POST, PUT, DELETE)',
          'Cacheable responses',
          'Client-server separation'
        ]
      },
      {
        question: 'What are the different HTTP methods and when would you use each?',
        difficulty: 'beginner',
        answer: 'GET: Retrieve resources (idempotent, cacheable). POST: Create new resources. PUT: Update/replace entire resources (idempotent). PATCH: Partially update resources. DELETE: Remove resources (idempotent). HEAD: Like GET but without response body. OPTIONS: Get supported methods. GET and DELETE should not have request bodies. POST and PUT typically include data in the request body.',
        keyPoints: [
          'GET: Read, POST: Create',
          'PUT: Update/replace, PATCH: Partial update',
          'DELETE: Remove resource',
          'Idempotent: GET, PUT, DELETE (safe to retry)',
          'Non-idempotent: POST (creates duplicates if retried)'
        ]
      },
      {
        question: 'How would you version a REST API?',
        difficulty: 'intermediate',
        answer: 'Common versioning strategies: 1) URL versioning (/api/v1/users), 2) Header versioning (Accept: application/vnd.company.v1+json), 3) Query parameter (/api/users?version=1). URL versioning is most common and explicit. Consider: maintain backward compatibility when possible, clearly document breaking changes, support multiple versions temporarily, and deprecate old versions gracefully with proper notice.',
        keyPoints: [
          'URL versioning most common (/api/v1/...)',
          'Header versioning more RESTful but less visible',
          'Maintain backward compatibility when possible',
          'Document breaking changes clearly',
          'Deprecate old versions with migration period'
        ]
      },
      {
        question: 'What HTTP status codes should you use in a REST API?',
        difficulty: 'intermediate',
        answer: '2xx Success: 200 OK (GET success), 201 Created (POST success), 204 No Content (DELETE success). 3xx Redirection: 301 Moved Permanently, 304 Not Modified (caching). 4xx Client Errors: 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests. 5xx Server Errors: 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable. Use appropriate codes to help clients handle responses correctly.',
        keyPoints: [
          '200: Success, 201: Created, 204: No content',
          '400: Bad request, 401: Authentication needed',
          '404: Not found, 429: Rate limited',
          '500: Server error, 503: Service unavailable',
          'Proper codes help clients handle errors appropriately'
        ]
      }
    ],
    tags: ['http', 'rest', 'api', 'web-services', 'networking']
  },

  // Databases Category
  'sql-vs-nosql': {
    id: 'sql-vs-nosql',
    title: 'SQL vs NoSQL',
    category: 'databases',
    order: 1,
    definition: `SQL (Structured Query Language) databases are relational databases that store data in tables with predefined schemas and relationships. NoSQL databases are non-relational databases that store data in flexible formats like documents, key-value pairs, graphs, or wide-column stores. The choice depends on data structure, scalability needs, consistency requirements, and query patterns.`,
    useCases: [
      'SQL: Financial systems requiring ACID transactions and complex joins',
      'SQL: Traditional business applications with structured, relational data',
      'NoSQL: Real-time analytics with high write throughput',
      'NoSQL: Content management systems with flexible schemas',
      'NoSQL: Session stores and caching layers'
    ],
    realWorldExample: {
      company: 'Uber',
      scenario: 'Uber uses both SQL and NoSQL databases. PostgreSQL (SQL) handles critical transactional data like payments and trip records that require strong consistency. They use schemaless stores for user profiles and preferences that need flexibility. Redis (key-value NoSQL) handles real-time driver location updates with high write throughput. Each database type solves specific problems in their architecture.',
      diagram: 'uber-databases'
    },
    advantages: [
      'SQL: Strong consistency and ACID guarantees',
      'SQL: Powerful query language with complex joins',
      'SQL: Mature ecosystem and tools',
      'NoSQL: Horizontal scalability',
      'NoSQL: Schema flexibility',
      'NoSQL: High write throughput'
    ],
    disadvantages: [
      'SQL: Vertical scaling limits',
      'SQL: Schema migrations can be complex',
      'NoSQL: Eventual consistency in some cases',
      'NoSQL: Limited query capabilities',
      'NoSQL: Data duplication and join complexity'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><text x="150" y="30" text-anchor="middle" font-size="18" font-weight="bold">SQL</text><rect x="50" y="50" width="200" height="150" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="150" y="80" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Users Table</text><text x="70" y="110" fill="white" font-size="11">ID | Name | Email</text><text x="70" y="130" fill="white" font-size="11">1 | Alice | alice@...</text><text x="70" y="150" fill="white" font-size="11">2 | Bob | bob@...</text><text x="150" y="180" text-anchor="middle" fill="white" font-size="10">✓ Fixed Schema</text><text x="150" y="195" text-anchor="middle" fill="white" font-size="10">✓ ACID Transactions</text><text x="550" y="30" text-anchor="middle" font-size="18" font-weight="bold">NoSQL</text><rect x="450" y="50" width="200" height="180" fill="#50C878" stroke="#333" stroke-width="2"/><text x="550" y="80" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Document Store</text><text x="470" y="110" fill="white" font-size="10">{</text><text x="480" y="125" fill="white" font-size="10">"id": 1,</text><text x="480" y="140" fill="white" font-size="10">"name": "Alice",</text><text x="480" y="155" fill="white" font-size="10">"prefs": {..}</text><text x="470" y="170" fill="white" font-size="10">}</text><text x="550" y="200" text-anchor="middle" fill="white" font-size="10">✓ Flexible Schema</text><text x="550" y="215" text-anchor="middle" fill="white" font-size="10">✓ Horizontal Scaling</text><rect x="50" y="280" width="200" height="120" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="150" y="310" text-anchor="middle" font-size="13" font-weight="bold">When to Use SQL</text><text x="150" y="335" text-anchor="middle" font-size="10">• Complex relationships</text><text x="150" y="355" text-anchor="middle" font-size="10">• ACID requirements</text><text x="150" y="375" text-anchor="middle" font-size="10">• Ad-hoc queries</text><rect x="450" y="280" width="200" height="120" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="550" y="310" text-anchor="middle" font-size="13" font-weight="bold">When to Use NoSQL</text><text x="550" y="335" text-anchor="middle" font-size="10">• High write volume</text><text x="550" y="355" text-anchor="middle" font-size="10">• Flexible schema</text><text x="550" y="375" text-anchor="middle" font-size="10">• Horizontal scaling</text></svg>',
      description: 'Comparison of SQL table structure vs NoSQL document structure with use case guidance'
    },
    interviewQuestions: [
      {
        question: 'What are the main differences between SQL and NoSQL databases?',
        difficulty: 'beginner',
        answer: 'SQL databases are relational with fixed schemas, use tables with rows and columns, support complex joins, and provide ACID guarantees. NoSQL databases are non-relational with flexible schemas, store data in various formats (documents, key-value, graphs), scale horizontally easily, and may offer eventual consistency. SQL is better for structured data with complex relationships; NoSQL is better for unstructured data, high write loads, and massive scale.',
        keyPoints: [
          'SQL: relational, fixed schema, ACID',
          'NoSQL: non-relational, flexible schema',
          'SQL: strong for complex queries and joins',
          'NoSQL: strong for horizontal scaling',
          'Choice depends on data structure and scale needs'
        ]
      },
      {
        question: 'When would you choose SQL over NoSQL or vice versa?',
        difficulty: 'intermediate',
        answer: 'Choose SQL when: you need ACID transactions, have structured data with complex relationships, require complex queries with joins, need strong consistency, or when data integrity is critical (banking, finance). Choose NoSQL when: you need horizontal scalability, have unstructured or semi-structured data, require high write throughput, need schema flexibility, or when eventual consistency is acceptable (social media feeds, logs, session stores).',
        keyPoints: [
          'SQL for: transactions, complex queries, relationships',
          'NoSQL for: scale, flexibility, high throughput',
          'SQL for: banking, inventory, traditional apps',
          'NoSQL for: analytics, social feeds, caching',
          'Can use both (polyglot persistence)'
        ]
      },
      {
        question: 'Explain the CAP theorem and how it relates to SQL vs NoSQL.',
        difficulty: 'advanced',
        answer: 'CAP theorem states you can only have 2 of 3: Consistency (all nodes see same data), Availability (system responds to requests), Partition tolerance (works despite network failures). SQL databases typically choose CP (consistency + partition tolerance), sacrificing availability during network issues. Many NoSQL databases choose AP (availability + partition tolerance), offering eventual consistency. Some NoSQL databases like MongoDB allow tuning between consistency and availability.',
        keyPoints: [
          'CAP: choose 2 of Consistency, Availability, Partition tolerance',
          'SQL typically: CP (consistent but may be unavailable)',
          'NoSQL typically: AP (available but eventually consistent)',
          'Trade-offs depend on business requirements',
          'Some databases allow tuning consistency levels'
        ]
      }
    ],
    tags: ['databases', 'sql', 'nosql', 'data-modeling', 'cap-theorem']
  },

  'database-sharding': {
    id: 'database-sharding',
    title: 'Database Sharding',
    category: 'databases',
    order: 2,
    definition: `Database sharding is a horizontal partitioning technique that splits a large database into smaller, more manageable pieces called shards. Each shard contains a subset of the data and is stored on a separate database server. Sharding distributes data and load across multiple servers, enabling horizontal scalability beyond the limits of a single database server.`,
    useCases: [
      'Applications with data that exceeds single server capacity',
      'High-traffic systems requiring distributed query load',
      'Multi-tenant applications where tenants can be isolated',
      'Geographic distribution to reduce latency for users in different regions'
    ],
    realWorldExample: {
      company: 'Instagram',
      scenario: 'Instagram shards its PostgreSQL databases by user ID. When a new post is created, it\'s stored in the shard corresponding to the user\'s ID range. User IDs 1-1M go to shard 1, 1M-2M to shard 2, etc. This allows Instagram to distribute billions of photos and posts across many database servers. When fetching a user\'s feed, the system knows which shard to query based on the user ID.',
      diagram: 'instagram-sharding'
    },
    advantages: [
      'Enables horizontal scaling beyond single server limits',
      'Improves query performance by reducing data per server',
      'Increases throughput by distributing load',
      'Provides fault isolation (one shard failure doesn\'t affect others)',
      'Allows geographic data distribution for lower latency'
    ],
    disadvantages: [
      'Complex application logic to route queries to correct shards',
      'Difficult to perform cross-shard queries and joins',
      'Rebalancing shards as data grows is challenging',
      'Uneven data distribution can create hotspots',
      'Increased operational complexity for backup and maintenance'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><rect x="300" y="30" width="200" height="60" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="65" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Application Server</text><rect x="50" y="200" width="150" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="125" y="230" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Shard 1</text><text x="125" y="250" text-anchor="middle" fill="white" font-size="11">User IDs:</text><text x="125" y="270" text-anchor="middle" fill="white" font-size="11">1 - 1,000,000</text><rect x="250" y="200" width="150" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="325" y="230" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Shard 2</text><text x="325" y="250" text-anchor="middle" fill="white" font-size="11">User IDs:</text><text x="325" y="270" text-anchor="middle" fill="white" font-size="11">1,000,001 - 2M</text><rect x="450" y="200" width="150" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="525" y="230" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Shard 3</text><text x="525" y="250" text-anchor="middle" fill="white" font-size="11">User IDs:</text><text x="525" y="270" text-anchor="middle" fill="white" font-size="11">2,000,001 - 3M</text><rect x="650" y="200" width="100" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="700" y="240" text-anchor="middle" fill="white" font-size="13" font-weight="bold">...</text><text x="700" y="265" text-anchor="middle" fill="white" font-size="11">More</text><text x="700" y="280" text-anchor="middle" fill="white" font-size="11">Shards</text><line x1="400" y1="90" x2="125" y2="200" stroke="#333" stroke-width="2"/><line x1="400" y1="90" x2="325" y2="200" stroke="#333" stroke-width="2"/><line x1="400" y1="90" x2="525" y2="200" stroke="#333" stroke-width="2"/><line x1="400" y1="90" x2="700" y2="200" stroke="#333" stroke-width="2"/><text x="400" y="370" text-anchor="middle" font-size="13" font-weight="bold">Sharding Key: User ID</text><text x="400" y="400" text-anchor="middle" font-size="11">hash(user_id) % num_shards → determines shard</text></svg>',
      description: 'Application server routing requests to different database shards based on user ID ranges'
    },
    interviewQuestions: [
      {
        question: 'What is database sharding and why is it used?',
        difficulty: 'beginner',
        answer: 'Database sharding is splitting a large database into smaller pieces (shards) distributed across multiple servers. It\'s used to scale beyond a single server\'s capacity, improve performance by distributing query load, and increase throughput. Each shard contains a subset of data based on a sharding key (like user ID). This enables horizontal scalability for applications with massive data volumes.',
        keyPoints: [
          'Horizontal partitioning across multiple servers',
          'Each shard contains subset of data',
          'Enables scaling beyond single server limits',
          'Improves performance by distributing load',
          'Uses sharding key to determine data placement'
        ]
      },
      {
        question: 'What are different sharding strategies?',
        difficulty: 'intermediate',
        answer: 'Main strategies: 1) Range-based: data divided by key ranges (user IDs 1-1M, 1M-2M), simple but can create hotspots. 2) Hash-based: hash function distributes data evenly, but range queries are difficult. 3) Geographic: data by location, reduces latency but may create imbalance. 4) Directory-based: lookup table maps keys to shards, flexible but adds lookup overhead. Choose based on access patterns, data distribution, and query needs.',
        keyPoints: [
          'Range-based: simple, but hotspot risk',
          'Hash-based: even distribution, difficult range queries',
          'Geographic: low latency, possible imbalance',
          'Directory: flexible, adds lookup cost',
          'Choice depends on access patterns and queries'
        ]
      },
      {
        question: 'What challenges arise with database sharding and how do you address them?',
        difficulty: 'advanced',
        answer: 'Challenges: 1) Cross-shard queries: denormalize data or use separate analytics database. 2) Uneven distribution: monitor and rebalance, use consistent hashing. 3) Resharding: plan for it early, use virtual shards mapped to physical servers. 4) Transactions across shards: avoid if possible, or use distributed transactions (complex). 5) Schema changes: automate deployment across all shards. 6) Hotspots: identify hot shards and further subdivide them.',
        keyPoints: [
          'Cross-shard queries: denormalization or analytics DB',
          'Rebalancing: consistent hashing, virtual shards',
          'Avoid distributed transactions when possible',
          'Monitor for hotspots and rebalance',
          'Automate schema changes across shards'
        ]
      }
    ],
    tags: ['databases', 'sharding', 'horizontal-scaling', 'partitioning', 'distributed-data']
  },

  'database-replication': {
    id: 'database-replication',
    title: 'Database Replication',
    category: 'databases',
    order: 3,
    definition: `Database replication is the process of copying and maintaining database data across multiple servers. It creates redundant copies of data to improve availability, reliability, and read performance. Common patterns include master-slave (primary-replica) replication where writes go to master and are propagated to read-only replicas, and master-master replication where multiple servers accept writes.`,
    useCases: [
      'Improving read performance by distributing queries across replicas',
      'Providing high availability and disaster recovery',
      'Reducing latency by placing replicas geographically closer to users',
      'Offloading analytics and reporting queries to replicas'
    ],
    realWorldExample: {
      company: 'YouTube',
      scenario: 'YouTube uses master-slave replication for its MySQL databases. Video metadata writes go to the master database. They maintain multiple read replicas in different data centers. When users browse videos, queries are distributed across replicas, handling millions of read requests per second. If a replica fails, traffic is rerouted to other replicas. The master is backed up with replicas for failover if it goes down.',
      diagram: 'youtube-replication'
    },
    advantages: [
      'Improved read performance by distributing load',
      'High availability through redundancy',
      'Disaster recovery with data copies',
      'Geographic distribution reduces latency',
      'Ability to take backups without impacting main database'
    ],
    disadvantages: [
      'Replication lag can cause stale reads',
      'Increased storage and infrastructure costs',
      'Complexity in maintaining consistency across replicas',
      'Writes don\'t scale (all writes still go to master)',
      'Failover complexity in master-slave setups'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><rect x="350" y="30" width="120" height="80" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="410" y="65" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Master DB</text><text x="410" y="85" text-anchor="middle" fill="white" font-size="10">(Writes)</text><rect x="100" y="250" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="160" y="285" text-anchor="middle" fill="white" font-size="12">Replica 1</text><text x="160" y="305" text-anchor="middle" fill="white" font-size="10">(Read Only)</text><rect x="350" y="250" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="410" y="285" text-anchor="middle" fill="white" font-size="12">Replica 2</text><text x="410" y="305" text-anchor="middle" fill="white" font-size="10">(Read Only)</text><rect x="600" y="250" width="120" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="660" y="285" text-anchor="middle" fill="white" font-size="12">Replica 3</text><text x="660" y="305" text-anchor="middle" fill="white" font-size="10">(Read Only)</text><line x1="410" y1="110" x2="160" y2="250" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead4)"/><line x1="410" y1="110" x2="410" y2="250" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead4)"/><line x1="410" y1="110" x2="660" y2="250" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead4)"/><text x="260" y="170" font-size="11" fill="#E74C3C">Replicate</text><text x="420" y="170" font-size="11" fill="#E74C3C">Replicate</text><text x="540" y="170" font-size="11" fill="#E74C3C">Replicate</text><rect x="50" y="400" width="100" height="60" fill="#95E1D3" stroke="#333" stroke-width="1"/><text x="100" y="425" text-anchor="middle" font-size="11">Write</text><text x="100" y="440" text-anchor="middle" font-size="11">Requests</text><rect x="200" y="400" width="100" height="60" fill="#F38181" stroke="#333" stroke-width="1"/><text x="250" y="425" text-anchor="middle" font-size="11">Read</text><text x="250" y="440" text-anchor="middle" font-size="11">Requests</text><line x1="100" y1="400" x2="410" y2="110" stroke="#95E1D3" stroke-width="2" stroke-dasharray="5,5"/><line x1="250" y1="400" x2="160" y2="330" stroke="#F38181" stroke-width="2" stroke-dasharray="5,5"/><line x1="250" y1="400" x2="410" y2="330" stroke="#F38181" stroke-width="2" stroke-dasharray="5,5"/><line x1="250" y1="400" x2="660" y2="330" stroke="#F38181" stroke-width="2" stroke-dasharray="5,5"/><defs><marker id="arrowhead4" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#E74C3C"/></marker></defs></svg>',
      description: 'Master-slave replication pattern with write requests to master and read requests distributed to replicas'
    },
    interviewQuestions: [
      {
        question: 'What is database replication and what are its benefits?',
        difficulty: 'beginner',
        answer: 'Database replication creates copies of a database across multiple servers. Benefits include: improved read performance by distributing queries across replicas, high availability (if one server fails, others continue), disaster recovery with backup copies, and reduced latency by placing replicas near users. Common pattern is master-slave where writes go to master and reads are distributed to read-only replicas.',
        keyPoints: [
          'Creates redundant copies across servers',
          'Improves read performance and availability',
          'Provides disaster recovery',
          'Master-slave: writes to master, reads from replicas',
          'Reduces latency with geographic distribution'
        ]
      },
      {
        question: 'What is replication lag and how do you handle it?',
        difficulty: 'intermediate',
        answer: 'Replication lag is the delay between a write on the master and when it appears on replicas. Causes include network latency, high write volume, or slow replica processing. Handling strategies: 1) Read from master for critical consistency needs, 2) Use "read-your-writes" consistency (read from master after writing), 3) Show staleness indicators to users, 4) Use synchronous replication for critical data (slower), 5) Monitor lag and alert if it exceeds thresholds.',
        keyPoints: [
          'Delay between master write and replica update',
          'Can cause users to see stale data',
          'Read from master for critical consistency',
          'Monitor lag and set acceptable thresholds',
          'Synchronous replication eliminates lag but reduces performance'
        ]
      },
      {
        question: 'Compare master-slave vs master-master replication.',
        difficulty: 'advanced',
        answer: 'Master-slave: Single master accepts writes, multiple read-only replicas. Pros: simple, no write conflicts, easier consistency. Cons: master is bottleneck and single point of failure, writes don\'t scale. Master-master: Multiple masters accept writes. Pros: writes scale, no single point of failure, high availability. Cons: complex conflict resolution, potential data inconsistencies, harder to maintain. Choose master-slave for simplicity; master-master for write scalability and availability.',
        keyPoints: [
          'Master-slave: simple, consistent, master bottleneck',
          'Master-master: scalable writes, complex conflicts',
          'Master-slave: easier consistency guarantees',
          'Master-master: better availability, harder operations',
          'Choice depends on write patterns and consistency needs'
        ]
      }
    ],
    tags: ['databases', 'replication', 'high-availability', 'scalability', 'consistency']
  },

  // Caching Category
  'caching-strategies': {
    id: 'caching-strategies',
    title: 'Caching Strategies',
    category: 'caching',
    order: 1,
    definition: `Caching strategies define how and when to store frequently accessed data in fast-access memory to reduce latency and backend load. Common strategies include cache-aside (lazy loading), write-through (write to cache and database), write-back (write to cache, async to database), and read-through (cache loads data on misses). Each strategy has trade-offs between consistency, performance, and complexity.`,
    useCases: [
      'Reducing database load for frequently accessed data',
      'Improving API response times',
      'Storing session data for quick access',
      'Caching expensive computation results',
      'Serving static assets and content'
    ],
    realWorldExample: {
      company: 'Facebook',
      scenario: 'Facebook uses extensive caching with Memcached and TAO (social graph cache). User profiles, friend lists, and news feed data are cached. They use cache-aside strategy: when loading a profile, check cache first; if miss, query database and populate cache. For writes (status updates), they write to database first, then invalidate or update related cache entries. This reduces database queries from billions to millions per second.',
      diagram: 'facebook-caching'
    },
    advantages: [
      'Dramatically reduced latency for cached data',
      'Decreased load on databases and backend services',
      'Improved application throughput and user experience',
      'Cost savings by reducing backend resource needs',
      'Ability to handle traffic spikes'
    ],
    disadvantages: [
      'Cache consistency challenges with stale data',
      'Additional complexity in application logic',
      'Memory costs for cache infrastructure',
      'Cold start performance (empty cache)',
      'Cache invalidation difficulty ("two hard problems...")'
    ],
    diagram: {
      type: 'flowchart',
      svg: '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><rect x="300" y="30" width="200" height="60" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="65" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Application Request</text><rect x="300" y="150" width="200" height="60" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="400" y="185" text-anchor="middle" fill="#333" font-size="13" font-weight="bold">Check Cache</text><path d="M 400 210 L 200 300" stroke="#333" stroke-width="2" fill="none"/><path d="M 400 210 L 600 300" stroke="#333" stroke-width="2" fill="none"/><rect x="100" y="300" width="200" height="60" fill="#50C878" stroke="#333" stroke-width="2"/><text x="200" y="325" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Cache Hit</text><text x="200" y="345" text-anchor="middle" fill="white" font-size="11">Return Data</text><rect x="500" y="300" width="200" height="60" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="600" y="325" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Cache Miss</text><text x="600" y="345" text-anchor="middle" fill="white" font-size="11">Query Database</text><rect x="500" y="420" width="200" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="600" y="445" text-anchor="middle" fill="white" font-size="12">Store in Cache</text><text x="600" y="465" text-anchor="middle" fill="white" font-size="11">& Return Data</text><line x1="600" y1="360" x2="600" y2="420" stroke="#333" stroke-width="2" marker-end="url(#arrowhead5)"/><text x="250" y="260" fill="#50C878" font-size="12" font-weight="bold">Fast!</text><text x="450" y="260" fill="#E74C3C" font-size="12" font-weight="bold">Slower</text><defs><marker id="arrowhead5" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Cache-aside pattern flowchart showing cache hit (fast) vs cache miss (slower database query)'
    },
    interviewQuestions: [
      {
        question: 'What is caching and why is it important in system design?',
        difficulty: 'beginner',
        answer: 'Caching stores frequently accessed data in fast memory (like RAM) to avoid repeatedly fetching from slower storage (databases, APIs). It\'s important because it dramatically reduces latency, decreases database load, improves user experience, and allows systems to handle more requests. Common caching layers include CDNs for static content, Redis/Memcached for application data, and browser caches for client-side caching.',
        keyPoints: [
          'Stores frequently accessed data in fast memory',
          'Reduces latency and backend load',
          'Improves throughput and user experience',
          'Common tools: Redis, Memcached, CDN',
          'Trade-off: speed vs data freshness'
        ]
      },
      {
        question: 'Explain different caching strategies and when to use each.',
        difficulty: 'intermediate',
        answer: 'Cache-aside (lazy loading): app checks cache, loads from DB on miss, then caches it. Simple, works for read-heavy. Write-through: write to cache and DB simultaneously. Ensures consistency, slower writes. Write-back: write to cache only, async to DB later. Fast writes, risk of data loss. Read-through: cache loads data automatically on miss. Simplifies app code. Choose based on read/write ratio, consistency needs, and acceptable staleness.',
        keyPoints: [
          'Cache-aside: read-heavy, app manages cache',
          'Write-through: consistent, slower writes',
          'Write-back: fast writes, data loss risk',
          'Read-through: cache manages loading',
          'Choose based on consistency vs performance needs'
        ]
      },
      {
        question: 'What is cache invalidation and what are strategies to handle it?',
        difficulty: 'advanced',
        answer: 'Cache invalidation removes or updates stale cache entries when underlying data changes. "Two hard problems: naming, cache invalidation, off-by-one errors." Strategies: 1) TTL (time-to-live): automatic expiration, simple but may serve stale data. 2) Event-based: invalidate on writes, complex but consistent. 3) Write-through: update cache on writes. 4) Cache-aside with short TTL: balance freshness and load. 5) Version keys: append version to cache keys. Choose based on consistency requirements and update frequency.',
        keyPoints: [
          'Removes or updates stale cached data',
          'TTL: simple, may serve stale data',
          'Event-based: complex, more consistent',
          'Write-through: always fresh, slower writes',
          'Balance consistency, complexity, and performance'
        ]
      }
    ],
    tags: ['caching', 'performance', 'redis', 'memcached', 'latency']
  },

  'cdn-content-delivery-network': {
    id: 'cdn-content-delivery-network',
    title: 'CDN (Content Delivery Network)',
    category: 'caching',
    order: 2,
    definition: `A Content Delivery Network (CDN) is a geographically distributed network of servers that cache and serve static content (images, videos, CSS, JavaScript) from locations close to end users. CDNs reduce latency by serving content from the nearest edge server rather than the origin server, improve availability through redundancy, and reduce bandwidth costs and origin server load.`,
    useCases: [
      'Serving static assets (images, videos, CSS, JS) for websites',
      'Streaming video content globally',
      'Accelerating API responses at the edge',
      'DDoS protection and traffic absorption',
      'Serving mobile app assets and updates'
    ],
    realWorldExample: {
      company: 'Netflix',
      scenario: 'Netflix uses its own CDN called Open Connect. They place servers in ISP data centers worldwide. When you watch a show, video chunks are served from the nearest Open Connect server rather than Netflix\'s central servers. Popular content is pre-cached on edge servers. This reduces latency (faster buffering), decreases central bandwidth costs, and ensures smooth streaming for hundreds of millions of users globally.',
      diagram: 'netflix-cdn'
    },
    advantages: [
      'Reduced latency by serving from nearby locations',
      'Decreased origin server load and bandwidth costs',
      'Improved availability through geographic redundancy',
      'Better performance during traffic spikes',
      'Built-in DDoS protection'
    ],
    disadvantages: [
      'Additional cost for CDN services',
      'Cache invalidation complexity across edge servers',
      'Initial request to new content is slower (cold cache)',
      'Dynamic content caching is limited',
      'Debugging can be harder with distributed caching'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><rect x="325" y="200" width="150" height="80" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="400" y="235" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Origin Server</text><text x="400" y="255" text-anchor="middle" fill="white" font-size="10">(Your Backend)</text><ellipse cx="150" cy="100" rx="70" ry="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="150" y="95" text-anchor="middle" fill="white" font-size="11">CDN Edge</text><text x="150" y="110" text-anchor="middle" fill="white" font-size="10">US West</text><ellipse cx="650" cy="100" rx="70" ry="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="95" text-anchor="middle" fill="white" font-size="11">CDN Edge</text><text x="650" y="110" text-anchor="middle" fill="white" font-size="10">EU</text><ellipse cx="150" cy="380" rx="70" ry="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="150" y="375" text-anchor="middle" fill="white" font-size="11">CDN Edge</text><text x="150" y="390" text-anchor="middle" fill="white" font-size="10">Asia</text><ellipse cx="650" cy="380" rx="70" ry="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="375" text-anchor="middle" fill="white" font-size="11">CDN Edge</text><text x="650" y="390" text-anchor="middle" fill="white" font-size="10">South Am</text><line x1="325" y1="240" x2="220" y2="120" stroke="#666" stroke-width="1" stroke-dasharray="3,3"/><line x1="475" y1="240" x2="580" y2="120" stroke="#666" stroke-width="1" stroke-dasharray="3,3"/><line x1="325" y1="240" x2="220" y2="360" stroke="#666" stroke-width="1" stroke-dasharray="3,3"/><line x1="475" y1="240" x2="580" y2="360" stroke="#666" stroke-width="1" stroke-dasharray="3,3"/><circle cx="100" cy="50" r="15" fill="#FFD700" stroke="#333" stroke-width="1"/><text x="100" y="55" text-anchor="middle" font-size="12">👤</text><line x1="115" y1="55" x2="135" y2="80" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead6)"/><text x="120" y="70" fill="#50C878" font-size="10">Fast</text><defs><marker id="arrowhead6" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#50C878"/></marker></defs></svg>',
      description: 'CDN architecture with edge servers distributed globally serving content from locations nearest to users'
    },
    interviewQuestions: [
      {
        question: 'What is a CDN and how does it work?',
        difficulty: 'beginner',
        answer: 'A CDN is a network of geographically distributed servers that cache and serve content from locations close to users. When a user requests content, the CDN routes the request to the nearest edge server. If the edge server has the content cached, it serves it immediately (fast). If not (cache miss), it fetches from the origin server, caches it, then serves it. Subsequent requests get the cached version. This reduces latency and origin server load.',
        keyPoints: [
          'Geographically distributed edge servers',
          'Serves content from nearest location',
          'Caches static content (images, videos, files)',
          'Reduces latency and origin load',
          'Popular CDNs: Cloudflare, CloudFront, Akamai'
        ]
      },
      {
        question: 'What types of content should and shouldn\'t be cached on a CDN?',
        difficulty: 'intermediate',
        answer: 'Should cache: static assets (images, CSS, JS, fonts), video/audio files, downloadable files, API responses that don\'t change often. Shouldn\'t cache: user-specific data, frequently changing content, authenticated/private data, real-time data, POST/PUT request responses. Use cache headers (Cache-Control, Expires) to control caching behavior. Consider edge compute for dynamic content with personalization.',
        keyPoints: [
          'Cache: static assets, media, public files',
          'Don\'t cache: user-specific, private, real-time data',
          'Use cache headers to control behavior',
          'Consider TTL based on update frequency',
          'Edge compute for dynamic personalization'
        ]
      },
      {
        question: 'How do you handle CDN cache invalidation when content updates?',
        difficulty: 'intermediate',
        answer: 'Strategies: 1) Versioned URLs/filenames (style.v2.css) - best for immutable assets, no invalidation needed. 2) CDN purge API - explicitly invalidate paths, can be slow to propagate. 3) Short TTLs - automatically expire, but reduces cache efficiency. 4) Soft purge - marks content stale, serves while revalidating. 5) Cache tags/keys - invalidate related content groups. Version numbers are preferred for static assets; purge API for dynamic content.',
        keyPoints: [
          'Versioned URLs: best for static assets',
          'CDN purge API: for dynamic content',
          'Short TTLs: simple but less efficient',
          'Combination approach often best',
          'Monitor cache hit rates after invalidation'
        ]
      }
    ],
    tags: ['cdn', 'caching', 'performance', 'latency', 'static-assets']
  },

  'cache-invalidation': {
    id: 'cache-invalidation',
    title: 'Cache Invalidation',
    category: 'caching',
    order: 3,
    definition: `Cache invalidation is the process of removing or updating stale entries from cache when the underlying data changes. It's one of the hardest problems in computer science because you must balance data consistency (fresh data) with performance (cache benefits). Strategies include time-based expiration (TTL), event-driven invalidation, and write-through patterns. Poor invalidation leads to serving stale data; aggressive invalidation reduces cache effectiveness.`,
    useCases: [
      'Updating cached user profiles when users change their information',
      'Refreshing product catalogs when prices or inventory change',
      'Invalidating API responses when backend data updates',
      'Clearing session caches on logout or permission changes',
      'Updating cached rendered pages in CMS systems'
    ],
    realWorldExample: {
      company: 'Amazon',
      scenario: 'Amazon caches product pages for performance. When a seller updates product details or price, Amazon must invalidate those caches across their distributed cache layers (CDN, application cache, etc.). They use a combination of strategies: short TTLs for price data (minutes), event-driven invalidation when sellers update products, and versioned cache keys for images. Critical data like inventory uses write-through caching to ensure consistency.',
      diagram: 'amazon-cache-invalidation'
    },
    advantages: [
      'Ensures users see fresh, accurate data',
      'Prevents inconsistencies across system',
      'Maintains user trust with correct information',
      'Allows aggressive caching for better performance',
      'Reduces "cache stampede" with proper strategies'
    ],
    disadvantages: [
      'Complex to implement correctly across distributed systems',
      'Risk of over-invalidation reducing cache effectiveness',
      'Propagation delays in distributed caches',
      'Potential cache stampede if many keys expire simultaneously',
      'Difficult to debug when invalidation fails'
    ],
    diagram: {
      type: 'flowchart',
      svg: '<svg viewBox="0 0 800 550" xmlns="http://www.w3.org/2000/svg"><rect x="300" y="30" width="200" height="60" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="65" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Data Updated</text><rect x="50" y="150" width="180" height="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="140" y="180" text-anchor="middle" fill="white" font-size="12" font-weight="bold">TTL Expiration</text><text x="140" y="200" text-anchor="middle" fill="white" font-size="10">Automatic after</text><text x="140" y="215" text-anchor="middle" fill="white" font-size="10">set time period</text><rect x="310" y="150" width="180" height="80" fill="#50C878" stroke="#333" stroke-width="2"/><text x="400" y="180" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Event-Based</text><text x="400" y="200" text-anchor="middle" fill="white" font-size="10">Invalidate on</text><text x="400" y="215" text-anchor="middle" fill="white" font-size="10">write/update</text><rect x="570" y="150" width="180" height="80" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="660" y="180" text-anchor="middle" fill="#333" font-size="12" font-weight="bold">Version Keys</text><text x="660" y="200" text-anchor="middle" fill="#333" font-size="10">Change key</text><text x="660" y="215" text-anchor="middle" fill="#333" font-size="10">on update</text><line x1="400" y1="90" x2="140" y2="150" stroke="#333" stroke-width="2"/><line x1="400" y1="90" x2="400" y2="150" stroke="#333" stroke-width="2"/><line x1="400" y1="90" x2="660" y2="150" stroke="#333" stroke-width="2"/><rect x="50" y="280" width="180" height="70" fill="#E8E8E8" stroke="#333" stroke-width="1"/><text x="140" y="305" text-anchor="middle" font-size="10">✓ Simple</text><text x="140" y="325" text-anchor="middle" font-size="10">✗ May serve stale</text><text x="140" y="340" text-anchor="middle" font-size="10">✗ Wasteful if no change</text><rect x="310" y="280" width="180" height="70" fill="#E8E8E8" stroke="#333" stroke-width="1"/><text x="400" y="305" text-anchor="middle" font-size="10">✓ Fresh data</text><text x="400" y="325" text-anchor="middle" font-size="10">✗ Complex logic</text><text x="400" y="340" text-anchor="middle" font-size="10">✗ Event propagation</text><rect x="570" y="280" width="180" height="70" fill="#E8E8E8" stroke="#333" stroke-width="1"/><text x="660" y="305" text-anchor="middle" font-size="10">✓ No invalidation needed</text><text x="660" y="325" text-anchor="middle" font-size="10">✗ More cache entries</text><text x="660" y="340" text-anchor="middle" font-size="10">✓ Immutable</text><rect x="250" y="410" width="300" height="100" fill="#F38181" stroke="#333" stroke-width="2"/><text x="400" y="440" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Cache Stampede Risk</text><text x="400" y="465" text-anchor="middle" fill="white" font-size="10">Many requests hit DB when</text><text x="400" y="480" text-anchor="middle" fill="white" font-size="10">cache expires simultaneously</text><text x="400" y="495" text-anchor="middle" fill="white" font-size="10">Solution: Staggered TTLs, Locks</text></svg>',
      description: 'Three cache invalidation strategies: TTL expiration, event-based invalidation, and version keys, with trade-offs and cache stampede warning'
    },
    interviewQuestions: [
      {
        question: 'What is cache invalidation and why is it challenging?',
        difficulty: 'beginner',
        answer: 'Cache invalidation is removing or updating cached data when the source data changes. It\'s challenging because you must balance freshness (users see current data) with performance (caching benefits). It\'s harder in distributed systems where caches are spread across many servers. The famous quote: "There are only two hard things in Computer Science: cache invalidation and naming things." Poor invalidation leads to stale data; too aggressive invalidation kills cache effectiveness.',
        keyPoints: [
          'Removing/updating stale cached data',
          'Balance freshness vs performance',
          'Difficult in distributed systems',
          'Too conservative: stale data',
          'Too aggressive: poor cache utilization'
        ]
      },
      {
        question: 'Compare different cache invalidation strategies.',
        difficulty: 'intermediate',
        answer: 'TTL (Time-To-Live): Simple, automatic expiration after time period. May serve stale data before expiration. Event-based: Invalidate on writes/updates. Fresh data but complex logic and event propagation. Write-through: Update cache and DB together. Always fresh but slower writes. Version keys: Use key like "user:123:v2". No invalidation needed, creates more entries. Combination approach often best: short TTL + event-based for critical data.',
        keyPoints: [
          'TTL: simple, may be stale',
          'Event-based: fresh, complex',
          'Write-through: consistent, slow writes',
          'Version keys: no invalidation, more entries',
          'Combine strategies based on data criticality'
        ]
      },
      {
        question: 'What is cache stampede and how do you prevent it?',
        difficulty: 'advanced',
        answer: 'Cache stampede (thundering herd) occurs when many cache entries expire simultaneously or a popular item expires, causing many requests to hit the database at once, potentially overwhelming it. Prevention: 1) Stagger TTLs with random jitter, 2) Use locks so only one request fetches on miss while others wait, 3) Serve stale data while refreshing (stale-while-revalidate), 4) Pre-warm cache before expiration, 5) Probabilistic early expiration (refresh before TTL based on traffic). Monitoring and gradual cache warming help.',
        keyPoints: [
          'Many requests hit DB when popular cache expires',
          'Can overwhelm database',
          'Prevention: staggered TTLs, locks, serve-stale',
          'Pre-warm popular entries before expiration',
          'Monitor cache hit rates and DB load'
        ]
      }
    ],
    tags: ['caching', 'invalidation', 'consistency', 'performance', 'distributed-systems']
  },

  // Load Balancing Category
  'load-balancers': {
    id: 'load-balancers',
    title: 'Load Balancers',
    category: 'load-balancing',
    order: 1,
    definition: `Load balancers distribute incoming network traffic across multiple backend servers to ensure no single server becomes overwhelmed. They improve application availability, reliability, and scalability by spreading workload evenly. Load balancers can operate at different layers (L4 transport layer, L7 application layer) and perform health checks to route traffic only to healthy servers. They're essential for horizontal scaling.`,
    useCases: [
      'Distributing HTTP requests across web server clusters',
      'Balancing database queries across read replicas',
      'Routing API requests to microservices instances',
      'Distributing WebSocket connections across servers',
      'Handling traffic spikes by spreading load'
    ],
    realWorldExample: {
      company: 'Airbnb',
      scenario: 'Airbnb uses load balancers (AWS ELB/ALB) to distribute traffic across hundreds of web application servers. When a user searches for listings, the load balancer routes the request to an available server based on current load. If a server fails health checks, the load balancer stops sending it traffic. During peak booking times, they auto-scale servers, and load balancers automatically include new servers in rotation. This ensures high availability and performance.',
      diagram: 'airbnb-load-balancer'
    },
    advantages: [
      'Improved availability through redundancy',
      'Better performance by distributing load',
      'Enables horizontal scaling by adding servers',
      'Automatic failover if servers become unhealthy',
      'Can terminate SSL/TLS to offload encryption from backends',
      'Single entry point simplifies DNS management'
    ],
    disadvantages: [
      'Load balancer itself can become single point of failure',
      'Added latency for request routing',
      'Complexity in session management (sticky sessions)',
      'Cost of load balancer infrastructure',
      'Requires proper health check configuration'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><ellipse cx="150" cy="80" rx="40" ry="30" fill="#FFD700" stroke="#333" stroke-width="1"/><text x="150" y="85" text-anchor="middle" font-size="12">Users</text><rect x="325" y="150" width="150" height="80" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="185" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Load Balancer</text><text x="400" y="205" text-anchor="middle" fill="white" font-size="10">Distributes Traffic</text><rect x="100" y="350" width="120" height="70" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="160" y="380" text-anchor="middle" fill="white" font-size="12">Server 1</text><text x="160" y="400" text-anchor="middle" fill="white" font-size="10">✓ Healthy</text><rect x="340" y="350" width="120" height="70" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="380" text-anchor="middle" fill="white" font-size="12">Server 2</text><text x="400" y="400" text-anchor="middle" fill="white" font-size="10">✓ Healthy</text><rect x="580" y="350" width="120" height="70" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="640" y="380" text-anchor="middle" fill="white" font-size="12">Server 3</text><text x="640" y="400" text-anchor="middle" fill="white" font-size="10">✗ Unhealthy</text><line x1="150" y1="110" x2="400" y2="150" stroke="#333" stroke-width="2" marker-end="url(#arrowhead7)"/><line x1="400" y1="230" x2="160" y2="350" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead7)"/><line x1="400" y1="230" x2="400" y2="350" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead7)"/><line x1="400" y1="230" x2="640" y2="350" stroke="#999" stroke-width="2" stroke-dasharray="5,5"/><text x="270" y="290" fill="#50C878" font-size="11">Active</text><text x="515" y="290" fill="#999" font-size="11">No Traffic</text><defs><marker id="arrowhead7" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Load balancer distributing user traffic to healthy backend servers while avoiding unhealthy servers'
    },
    interviewQuestions: [
      {
        question: 'What is a load balancer and why is it necessary?',
        difficulty: 'beginner',
        answer: 'A load balancer distributes incoming traffic across multiple backend servers to prevent any single server from being overwhelmed. It\'s necessary for: 1) High availability - if one server fails, others handle traffic. 2) Scalability - add more servers to handle growth. 3) Better performance - spread load for faster responses. 4) Maintenance - take servers offline without downtime. Load balancers perform health checks and route traffic only to healthy servers.',
        keyPoints: [
          'Distributes traffic across multiple servers',
          'Improves availability and fault tolerance',
          'Enables horizontal scaling',
          'Performs health checks',
          'Common tools: NGINX, HAProxy, AWS ELB/ALB'
        ]
      },
      {
        question: 'What is the difference between L4 and L7 load balancing?',
        difficulty: 'intermediate',
        answer: 'L4 (Layer 4 - Transport): Routes based on IP address and TCP/UDP port. Fast, low latency, no content inspection. Can\'t make routing decisions based on HTTP headers or URLs. L7 (Layer 7 - Application): Routes based on application data (HTTP headers, URLs, cookies). Can route /api/* to one server pool, /static/* to another. Enables content-based routing, SSL termination, and advanced features. L7 is more flexible but slightly slower. Choose L4 for pure TCP load balancing, L7 for HTTP applications with advanced routing needs.',
        keyPoints: [
          'L4: routes on IP/port, faster, less flexible',
          'L7: routes on HTTP content, slower, more features',
          'L4: good for TCP/UDP, simple routing',
          'L7: good for HTTP, content-based routing',
          'L7 enables URL routing, header inspection, SSL termination'
        ]
      },
      {
        question: 'How do you handle session persistence with load balancers?',
        difficulty: 'advanced',
        answer: 'Options: 1) Sticky sessions (session affinity): load balancer routes user to same server based on cookie/IP. Simple but uneven load, server failure loses sessions. 2) Shared session store: store sessions in Redis/Memcached. All servers access same sessions. Better load distribution, survives server failures. 3) Stateless design with JWT tokens: no server-side sessions. Best for scalability. Prefer stateless design when possible; use shared session store if state is needed; use sticky sessions only as last resort.',
        keyPoints: [
          'Sticky sessions: same user to same server',
          'Shared store (Redis): all servers share sessions',
          'Stateless (JWT): best scalability',
          'Sticky sessions: simple but creates issues',
          'Prefer stateless or shared store approaches'
        ]
      }
    ],
    tags: ['load-balancing', 'scalability', 'availability', 'nginx', 'haproxy']
  },

  'load-balancing-algorithms': {
    id: 'load-balancing-algorithms',
    title: 'Load Balancing Algorithms',
    category: 'load-balancing',
    order: 2,
    definition: `Load balancing algorithms determine how traffic is distributed across backend servers. Common algorithms include round robin (sequential rotation), least connections (send to server with fewest active connections), weighted algorithms (based on server capacity), IP hash (same client to same server), and least response time. The choice affects performance, resource utilization, and user experience. Different algorithms suit different workloads.`,
    useCases: [
      'Round robin for uniform servers with similar requests',
      'Least connections for long-lived connections or variable request times',
      'Weighted algorithms when servers have different capacities',
      'IP hash for session persistence without cookies',
      'Least response time for performance-critical applications'
    ],
    realWorldExample: {
      company: 'LinkedIn',
      scenario: 'LinkedIn uses sophisticated load balancing algorithms. For API servers handling quick requests, they use round robin for simplicity. For real-time messaging servers with long-lived WebSocket connections, they use least connections to prevent overloading servers. For heterogeneous server clusters (different CPU/RAM), they use weighted round robin. For caching layers, they use consistent hashing to maximize cache hits while allowing servers to join/leave.',
      diagram: 'linkedin-lb-algorithms'
    },
    advantages: [
      'Optimizes resource utilization across servers',
      'Improves application performance and response times',
      'Prevents server overload with intelligent routing',
      'Flexibility to match algorithm to workload characteristics',
      'Can adapt to server capacity differences'
    ],
    disadvantages: [
      'Wrong algorithm choice can degrade performance',
      'Some algorithms require additional overhead (monitoring connections/response times)',
      'Complexity in implementation and debugging',
      'May require tuning and adjustment over time',
      'Stateful algorithms can complicate failover'
    ],
    diagram: {
      type: 'flowchart',
      svg: '<svg viewBox="0 0 800 650" xmlns="http://www.w3.org/2000/svg"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold">Load Balancing Algorithms</text><rect x="50" y="70" width="140" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="120" y="95" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Round Robin</text><text x="120" y="115" text-anchor="middle" fill="white" font-size="9">Requests 1,2,3...</text><text x="120" y="130" text-anchor="middle" fill="white" font-size="9">→ Servers A,B,C...</text><text x="120" y="145" text-anchor="middle" fill="white" font-size="9">Sequential rotation</text><text x="120" y="160" text-anchor="middle" fill="white" font-size="9">✓ Simple & Fair</text><rect x="220" y="70" width="140" height="100" fill="#50C878" stroke="#333" stroke-width="2"/><text x="290" y="95" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Least Conn.</text><text x="290" y="115" text-anchor="middle" fill="white" font-size="9">Send to server</text><text x="290" y="130" text-anchor="middle" fill="white" font-size="9">with fewest active</text><text x="290" y="145" text-anchor="middle" fill="white" font-size="9">connections</text><text x="290" y="160" text-anchor="middle" fill="white" font-size="9">✓ Variable loads</text><rect x="390" y="70" width="140" height="100" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="460" y="95" text-anchor="middle" fill="#333" font-size="12" font-weight="bold">Weighted</text><text x="460" y="115" text-anchor="middle" fill="#333" font-size="9">Based on server</text><text x="460" y="130" text-anchor="middle" fill="#333" font-size="9">capacity/weight</text><text x="460" y="145" text-anchor="middle" fill="#333" font-size="9">Powerful: weight=2</text><text x="460" y="160" text-anchor="middle" fill="#333" font-size="9">✓ Mixed capacity</text><rect x="560" y="70" width="140" height="100" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="630" y="95" text-anchor="middle" fill="white" font-size="12" font-weight="bold">IP Hash</text><text x="630" y="115" text-anchor="middle" fill="white" font-size="9">hash(client_ip)</text><text x="630" y="130" text-anchor="middle" fill="white" font-size="9">determines server</text><text x="630" y="145" text-anchor="middle" fill="white" font-size="9">Same client→same</text><text x="630" y="160" text-anchor="middle" fill="white" font-size="9">✓ Session affinity</text><rect x="135" y="220" width="530" height="180" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="400" y="250" text-anchor="middle" font-size="14" font-weight="bold">When to Use Each Algorithm</text><text x="150" y="280" font-size="11"><tspan font-weight="bold">Round Robin:</tspan> Uniform servers, short requests, simple setup</text><text x="150" y="305" font-size="11"><tspan font-weight="bold">Least Connections:</tspan> Long connections, variable request times</text><text x="150" y="330" font-size="11"><tspan font-weight="bold">Weighted:</tspan> Servers with different capacities (CPU/RAM)</text><text x="150" y="355" font-size="11"><tspan font-weight="bold">IP Hash:</tspan> Session persistence, consistent routing needed</text><text x="150" y="380" font-size="11"><tspan font-weight="bold">Least Response Time:</tspan> Performance-critical, real-time monitoring</text><rect x="50" y="430" width="700" height="160" fill="#F38181" stroke="#333" stroke-width="2"/><text x="400" y="460" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Example Scenario</text><text x="400" y="485" text-anchor="middle" fill="white" font-size="11">You have 3 servers: A (8 GB RAM), B (16 GB RAM), C (8 GB RAM)</text><text x="400" y="510" text-anchor="middle" fill="white" font-size="11">✗ Round Robin: Server B underutilized (same load as A, C)</text><text x="400" y="535" text-anchor="middle" fill="white" font-size="11">✓ Weighted Round Robin: A=1, B=2, C=1 → B gets 50% traffic</text><text x="400" y="560" text-anchor="middle" fill="white" font-size="11">Result: Optimal resource utilization across heterogeneous cluster</text></svg>',
      description: 'Comparison of load balancing algorithms with use cases and example scenario'
    },
    interviewQuestions: [
      {
        question: 'What are common load balancing algorithms and how do they work?',
        difficulty: 'beginner',
        answer: 'Round robin: sequential server rotation (1→A, 2→B, 3→C, 4→A...). Simple and fair. Least connections: send to server with fewest active connections. Good for variable request times. Weighted: distribute based on server capacity. Random: randomly select server. IP hash: hash client IP to determine server, provides session affinity. Each suits different scenarios based on request patterns and server capabilities.',
        keyPoints: [
          'Round robin: sequential, simple',
          'Least connections: fewer active connections',
          'Weighted: based on server capacity',
          'IP hash: consistent client→server mapping',
          'Choice depends on workload and servers'
        ]
      },
      {
        question: 'When would you choose least connections over round robin?',
        difficulty: 'intermediate',
        answer: 'Choose least connections when: 1) Requests have variable processing times (some quick, some slow), 2) Long-lived connections (WebSockets, streaming), 3) Backend servers process at different speeds. Round robin assumes uniform request duration and server capacity. If these vary, round robin can overload servers with slow requests. Least connections adapts by sending new requests to less-busy servers. Trade-off: slightly more overhead tracking connection counts.',
        keyPoints: [
          'Least conn: variable request times',
          'Good for long-lived connections',
          'Adapts to server processing speed differences',
          'Round robin: assumes uniform requests/servers',
          'Least conn requires tracking connection state'
        ]
      },
      {
        question: 'How does consistent hashing work in load balancing and why is it useful?',
        difficulty: 'advanced',
        answer: 'Consistent hashing maps both requests (by key like user ID) and servers onto a hash ring. Each request goes to the next server clockwise on the ring. When adding/removing servers, only keys near that server are remapped (~1/N keys), unlike simple modulo hashing which remaps all keys. Useful for: 1) Caching layers (minimizes cache invalidation), 2) Distributed databases (stable partitioning), 3) Session stores. Virtual nodes (multiple positions per physical server) improve distribution. Critical for systems where remapping is expensive.',
        keyPoints: [
          'Maps requests and servers to hash ring',
          'Adding/removing server only affects ~1/N keys',
          'Minimizes cache invalidation during changes',
          'Virtual nodes improve distribution',
          'Essential for caching and distributed systems'
        ]
      }
    ],
    tags: ['load-balancing', 'algorithms', 'round-robin', 'consistent-hashing', 'distribution']
  },

  'health-checks': {
    id: 'health-checks',
    title: 'Health Checks',
    category: 'load-balancing',
    order: 3,
    definition: `Health checks are automated tests that load balancers and orchestration systems use to determine if a server is functioning correctly and able to handle traffic. They involve sending periodic requests to servers and evaluating responses. Unhealthy servers are removed from rotation until they recover. Health checks can be simple (TCP connection) or sophisticated (application-level checks testing database connectivity, dependencies). Proper health checks are critical for high availability.`,
    useCases: [
      'Load balancers routing traffic only to healthy servers',
      'Auto-scaling systems deciding when to add/remove capacity',
      'Service discovery registries maintaining accurate server lists',
      'Container orchestration platforms managing pod lifecycle',
      'Monitoring systems detecting and alerting on failures'
    ],
    realWorldExample: {
      company: 'Spotify',
      scenario: 'Spotify uses multi-level health checks. Load balancers perform simple TCP checks every 5 seconds to detect server crashes. Additionally, they have HTTP health check endpoints (/health) that verify database connectivity, cache availability, and downstream service health. If a service\'s database connection pool is exhausted, the health check fails even though the server is running, preventing routing of requests that would fail anyway. This prevents cascading failures.',
      diagram: 'spotify-health-checks'
    },
    advantages: [
      'Automatic detection and removal of failing servers',
      'Improved availability by routing only to healthy instances',
      'Faster recovery by detecting issues quickly',
      'Prevents cascading failures from unhealthy dependencies',
      'Enables zero-downtime deployments with graceful degradation'
    ],
    disadvantages: [
      'False positives can remove healthy servers',
      'Aggressive health checks add load to servers',
      'Delayed detection with infrequent checks',
      'Complexity in defining "healthy" for complex applications',
      'Can mask underlying issues if checks are too lenient'
    ],
    diagram: {
      type: 'sequence',
      svg: '<svg viewBox="0 0 700 550" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="30" width="120" height="50" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="110" y="60" text-anchor="middle" fill="white" font-size="12">Load Balancer</text><rect x="500" y="30" width="120" height="50" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="560" y="60" text-anchor="middle" fill="white" font-size="12">App Server</text><line x1="110" y1="80" x2="110" y2="500" stroke="#999" stroke-width="1" stroke-dasharray="5,5"/><line x1="560" y1="80" x2="560" y2="500" stroke="#999" stroke-width="1" stroke-dasharray="5,5"/><line x1="110" y1="120" x2="560" y2="120" stroke="#333" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="110" text-anchor="middle" font-size="11">GET /health</text><line x1="560" y1="160" x2="110" y2="160" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="150" text-anchor="middle" font-size="11" fill="#50C878">200 OK {"status":"healthy"}</text><rect x="80" y="180" width="60" height="30" fill="#E8F5E9" stroke="#50C878" stroke-width="1"/><text x="110" y="200" text-anchor="middle" font-size="10">✓ Healthy</text><line x1="110" y1="250" x2="560" y2="250" stroke="#333" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="240" text-anchor="middle" font-size="11">GET /health</text><line x1="560" y1="290" x2="110" y2="290" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="280" text-anchor="middle" font-size="11" fill="#E74C3C">500 Error (DB down)</text><rect x="80" y="310" width="80" height="30" fill="#FFEBEE" stroke="#E74C3C" stroke-width="1"/><text x="120" y="330" text-anchor="middle" font-size="10">✗ Unhealthy</text><rect x="80" y="360" width="120" height="40" fill="#FFC107" stroke="#333" stroke-width="1"/><text x="140" y="375" text-anchor="middle" font-size="10">Remove from</text><text x="140" y="390" text-anchor="middle" font-size="10">rotation</text><line x1="110" y1="440" x2="560" y2="440" stroke="#333" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="430" text-anchor="middle" font-size="11">GET /health (retry)</text><line x1="560" y1="480" x2="110" y2="480" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead8)"/><text x="335" y="470" text-anchor="middle" font-size="11" fill="#50C878">200 OK (recovered)</text><rect x="250" y="370" width="80" height="30" fill="#E8E8E8" stroke="#333" stroke-width="1"/><text x="290" y="390" text-anchor="middle" font-size="10">No traffic</text><defs><marker id="arrowhead8" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Health check sequence showing load balancer detecting unhealthy server, removing it from rotation, and re-adding after recovery'
    },
    interviewQuestions: [
      {
        question: 'What are health checks and why are they important?',
        difficulty: 'beginner',
        answer: 'Health checks are automated tests that determine if a server is functioning properly and able to handle requests. Load balancers periodically send requests to servers and evaluate responses. Healthy servers receive traffic; unhealthy ones are removed from rotation until recovery. They\'re important for: high availability (routing only to working servers), automatic failure detection, and preventing users from experiencing errors. Common types: TCP checks, HTTP endpoint checks, deep application checks.',
        keyPoints: [
          'Automated tests of server health',
          'Unhealthy servers removed from rotation',
          'Enables high availability',
          'Types: TCP, HTTP, application-level',
          'Balance frequency vs load on servers'
        ]
      },
      {
        question: 'What should a good health check endpoint verify?',
        difficulty: 'intermediate',
        answer: 'Good health checks verify: 1) Application is running (HTTP 200 response), 2) Critical dependencies are accessible (database connectivity, cache availability), 3) Resource availability (connection pools not exhausted, sufficient memory), 4) Downstream service health. Avoid: checking non-critical dependencies (fail if monitoring is down?), expensive operations (long queries), external service health (creates cascading failures). Return quickly (< 1 second). Return 200 if healthy, 503 if unhealthy. Include details in response for debugging.',
        keyPoints: [
          'Verify critical dependencies (DB, cache)',
          'Check resource availability',
          'Avoid expensive operations',
          'Return quickly (< 1s)',
          'Return 200 for healthy, 503 for unhealthy'
        ]
      },
      {
        question: 'How do you configure health check parameters (frequency, timeout, threshold)?',
        difficulty: 'advanced',
        answer: 'Key parameters: 1) Interval: how often to check (e.g., every 5-10s). Shorter detects failures faster but adds load. 2) Timeout: max wait for response (e.g., 2-3s). Should be less than interval. 3) Unhealthy threshold: consecutive failures before marking unhealthy (e.g., 2-3). Prevents false positives from transient network issues. 4) Healthy threshold: consecutive successes to mark healthy again (e.g., 2). Prevents flapping. Example: 5s interval, 2s timeout, 3 failures, 2 recoveries. Balance failure detection speed vs stability.',
        keyPoints: [
          'Interval: frequency of checks',
          'Timeout: max response wait time',
          'Unhealthy threshold: failures before removing',
          'Healthy threshold: successes before re-adding',
          'Balance detection speed vs false positives'
        ]
      }
    ],
    tags: ['health-checks', 'monitoring', 'high-availability', 'load-balancing', 'reliability']
  },

  // Scalability Category
  'horizontal-vs-vertical-scaling': {
    id: 'horizontal-vs-vertical-scaling',
    title: 'Horizontal vs Vertical Scaling',
    category: 'scalability',
    order: 1,
    definition: `Scaling is the process of adding capacity to handle increased load. Vertical scaling (scaling up) increases resources of existing servers (more CPU, RAM, storage). Horizontal scaling (scaling out) adds more servers to distribute load. Vertical scaling is simpler but has physical limits and creates single points of failure. Horizontal scaling is more complex but provides unlimited growth potential and better fault tolerance. Most modern systems use horizontal scaling.`,
    useCases: [
      'Vertical: Database servers that benefit from more powerful hardware',
      'Vertical: Legacy applications that cannot run in distributed mode',
      'Horizontal: Web application servers handling stateless requests',
      'Horizontal: Microservices architectures with containerization',
      'Hybrid: Database with read replicas (horizontal reads, vertical master)'
    ],
    realWorldExample: {
      company: 'Stack Overflow',
      scenario: 'Stack Overflow initially scaled vertically with very powerful database servers (256 GB RAM, fast SSDs). This worked for years due to their efficient SQL queries. However, they eventually added horizontal scaling for web servers. Millions of page views are handled by multiple load-balanced web servers (horizontal), while the database scaled up with powerful hardware (vertical). This hybrid approach balanced simplicity and scalability.',
      diagram: 'stackoverflow-scaling'
    },
    advantages: [
      'Vertical: Simple, no code changes needed',
      'Vertical: No distributed system complexity',
      'Vertical: Faster inter-process communication (same machine)',
      'Horizontal: Nearly unlimited scaling potential',
      'Horizontal: Better fault tolerance (server failure affects less)',
      'Horizontal: Cost-effective with commodity hardware'
    ],
    disadvantages: [
      'Vertical: Physical hardware limits',
      'Vertical: Expensive (high-end servers cost more)',
      'Vertical: Single point of failure',
      'Horizontal: Application complexity (distributed logic)',
      'Horizontal: Data consistency challenges',
      'Horizontal: Operational overhead managing many servers'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><text x="150" y="30" text-anchor="middle" font-size="16" font-weight="bold">Vertical Scaling</text><rect x="75" y="80" width="150" height="100" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="150" y="120" text-anchor="middle" fill="white" font-size="12">Server</text><text x="150" y="140" text-anchor="middle" fill="white" font-size="10">4 CPU, 8 GB RAM</text><line x1="150" y1="200" x2="150" y2="240" stroke="#E74C3C" stroke-width="3" marker-end="url(#arrowhead9)"/><text x="150" y="230" text-anchor="middle" font-size="12" fill="#E74C3C" font-weight="bold">UPGRADE</text><rect x="75" y="250" width="150" height="120" fill="#50C878" stroke="#333" stroke-width="2"/><text x="150" y="295" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Upgraded Server</text><text x="150" y="315" text-anchor="middle" fill="white" font-size="10">16 CPU, 64 GB RAM</text><text x="150" y="340" text-anchor="middle" fill="white" font-size="10">Faster Storage</text><text x="150" y="360" text-anchor="middle" fill="white" font-size="9">✓ Simple ✗ Limits</text><text x="550" y="30" text-anchor="middle" font-size="16" font-weight="bold">Horizontal Scaling</text><rect x="500" y="80" width="100" height="70" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="550" y="115" text-anchor="middle" fill="white" font-size="11">Server 1</text><text x="550" y="135" text-anchor="middle" fill="white" font-size="9">4 CPU, 8GB</text><line x1="550" y1="170" x2="550" y2="210" stroke="#E74C3C" stroke-width="3" marker-end="url(#arrowhead9)"/><text x="550" y="195" text-anchor="middle" font-size="12" fill="#E74C3C" font-weight="bold">ADD MORE</text><rect x="425" y="230" width="100" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="475" y="260" text-anchor="middle" fill="white" font-size="11">Server 1</text><text x="475" y="280" text-anchor="middle" fill="white" font-size="9">4 CPU, 8GB</text><rect x="550" y="230" width="100" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="600" y="260" text-anchor="middle" fill="white" font-size="11">Server 2</text><text x="600" y="280" text-anchor="middle" fill="white" font-size="9">4 CPU, 8GB</text><rect x="675" y="230" width="100" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="725" y="260" text-anchor="middle" fill="white" font-size="11">Server 3</text><text x="725" y="280" text-anchor="middle" fill="white" font-size="9">4 CPU, 8GB</text><text x="550" y="330" text-anchor="middle" font-size="9">✓ No limits ✗ Complex</text><rect x="300" y="400" width="200" height="80" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="400" y="430" text-anchor="middle" font-size="12" font-weight="bold">Best Practice</text><text x="400" y="450" text-anchor="middle" font-size="10">Horizontal for stateless apps</text><text x="400" y="470" text-anchor="middle" font-size="10">Vertical for databases</text><defs><marker id="arrowhead9" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#E74C3C"/></marker></defs></svg>',
      description: 'Visual comparison of vertical scaling (upgrading single server) vs horizontal scaling (adding more servers)'
    },
    interviewQuestions: [
      {
        question: 'What is the difference between horizontal and vertical scaling?',
        difficulty: 'beginner',
        answer: 'Vertical scaling (scaling up) adds more resources to a single server - more CPU, RAM, storage. It\'s simple (no code changes) but has physical limits and creates a single point of failure. Horizontal scaling (scaling out) adds more servers and distributes load. It offers unlimited growth and better fault tolerance but requires application support for distributed architecture. Examples: vertical = upgrading database server to 128 GB RAM; horizontal = adding 5 more web servers behind load balancer.',
        keyPoints: [
          'Vertical: add resources to one server',
          'Horizontal: add more servers',
          'Vertical: simple but limited',
          'Horizontal: complex but scalable',
          'Modern apps prefer horizontal scaling'
        ]
      },
      {
        question: 'When would you choose vertical scaling over horizontal scaling?',
        difficulty: 'intermediate',
        answer: 'Choose vertical when: 1) Application cannot be distributed (legacy monoliths, certain databases), 2) Cost-effective for small to medium scale, 3) Simpler operations preferred, 4) Low latency needs (single machine IPC faster than network), 5) License costs based on server count. However, always plan for horizontal scaling as you grow. Vertical scaling is easier to start with but hits limits. Many systems use hybrid: vertical scaling for stateful components (databases), horizontal for stateless (web servers).',
        keyPoints: [
          'Non-distributable applications',
          'Simple operations needed',
          'Lower latency requirements',
          'Cost-effective at small scale',
          'Eventually need horizontal scaling for growth'
        ]
      },
      {
        question: 'What application changes are needed to support horizontal scaling?',
        difficulty: 'advanced',
        answer: 'Key changes: 1) Stateless design: move session data to external store (Redis), use JWT tokens, or sticky sessions. 2) Shared data storage: all servers access same database/cache. 3) Distributed file storage: use object storage (S3) instead of local disk. 4) Service discovery: servers find each other dynamically. 5) Load balancing: distribute requests across servers. 6) Distributed logging/monitoring: aggregate from all servers. 7) Configuration management: consistent config across servers. 8) Handle eventual consistency in distributed data.',
        keyPoints: [
          'Stateless application design',
          'External session storage',
          'Shared/distributed data storage',
          'Load balancing infrastructure',
          'Distributed logging and monitoring'
        ]
      }
    ],
    tags: ['scalability', 'horizontal-scaling', 'vertical-scaling', 'architecture', 'capacity']
  },

  'rate-limiting': {
    id: 'rate-limiting',
    title: 'Rate Limiting',
    category: 'scalability',
    order: 2,
    definition: `Rate limiting controls the number of requests a user or service can make within a time window. It protects systems from overload, prevents abuse, ensures fair resource distribution, and can be used for monetization (free tier: 100 requests/hour, paid: 10,000/hour). Common algorithms include token bucket, leaky bucket, fixed window, and sliding window. Rate limiting can be applied at API gateway, application, or infrastructure level.`,
    useCases: [
      'Protecting APIs from abuse and DDoS attacks',
      'Implementing tiered service plans (free vs paid)',
      'Preventing brute force attacks on login endpoints',
      'Ensuring fair resource usage across tenants in multi-tenant systems',
      'Controlling costs for expensive operations (AI API calls, database queries)'
    ],
    realWorldExample: {
      company: 'Twitter (X) API',
      scenario: 'Twitter API implements rate limiting to prevent abuse. Free tier gets 500 requests per 15 minutes. If you exceed this, you receive HTTP 429 "Too Many Requests" with headers indicating when you can retry. Premium tiers get higher limits. Rate limits prevent single users from overwhelming the API, ensure fair access, and encourage users to implement efficient calling patterns (caching, batching). They use sliding window counters stored in Redis for tracking.',
      diagram: 'twitter-rate-limiting'
    },
    advantages: [
      'Protects systems from overload and abuse',
      'Prevents DDoS and brute force attacks',
      'Ensures fair resource distribution among users',
      'Enables tiered pricing models',
      'Controls operational costs',
      'Encourages efficient API usage patterns'
    ],
    disadvantages: [
      'Can frustrate legitimate users if limits too restrictive',
      'Complexity in choosing appropriate limits',
      'Distributed rate limiting adds latency',
      'False positives (blocking legitimate traffic)',
      'Additional infrastructure for tracking and enforcement'
    ],
    diagram: {
      type: 'flowchart',
      svg: '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold">Token Bucket Algorithm</text><rect x="50" y="80" width="120" height="60" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="110" y="115" text-anchor="middle" fill="white" font-size="12">Request</text><rect x="300" y="70" width="200" height="150" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="100" text-anchor="middle" fill="white" font-size="13" font-weight="bold">Token Bucket</text><text x="400" y="125" text-anchor="middle" fill="white" font-size="11">Capacity: 100 tokens</text><text x="400" y="145" text-anchor="middle" fill="white" font-size="11">Current: 45 tokens</text><text x="400" y="165" text-anchor="middle" fill="white" font-size="10">Refill: +10 tokens/second</text><circle cx="350" cy="195" r="8" fill="#FFD700"/><circle cx="380" cy="195" r="8" fill="#FFD700"/><circle cx="410" cy="195" r="8" fill="#FFD700"/><circle cx="440" cy="195" r="8" fill="#FFD700"/><circle cx="470" cy="195" r="8" fill="#FFD700"/><line x1="170" y1="110" x2="300" y2="110" stroke="#333" stroke-width="2" marker-end="url(#arrowhead10)"/><path d="M 400 220 L 350 280" stroke="#333" stroke-width="2"/><path d="M 400 220 L 450 280" stroke="#333" stroke-width="2"/><rect x="250" y="280" width="150" height="80" fill="#50C878" stroke="#333" stroke-width="2"/><text x="325" y="310" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Token Available</text><text x="325" y="330" text-anchor="middle" fill="white" font-size="10">Remove 1 token</text><text x="325" y="350" text-anchor="middle" fill="white" font-size="10">Allow Request</text><rect x="450" y="280" width="150" height="80" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="525" y="310" text-anchor="middle" fill="white" font-size="12" font-weight="bold">No Tokens</text><text x="525" y="330" text-anchor="middle" fill="white" font-size="10">Reject Request</text><text x="525" y="350" text-anchor="middle" fill="white" font-size="10">HTTP 429</text><rect x="50" y="450" width="700" height="120" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="400" y="480" text-anchor="middle" font-size="14" font-weight="bold">Common Rate Limiting Strategies</text><text x="70" y="510" font-size="11"><tspan font-weight="bold">Token Bucket:</tspan> Flexible, allows bursts, smooth rate limit</text><text x="70" y="530" font-size="11"><tspan font-weight="bold">Fixed Window:</tspan> Simple, but burst at window boundaries</text><text x="70" y="550" font-size="11"><tspan font-weight="bold">Sliding Window:</tspan> Smooth, accurate, more complex</text><defs><marker id="arrowhead10" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Token bucket algorithm for rate limiting showing request flow and decision logic'
    },
    interviewQuestions: [
      {
        question: 'What is rate limiting and why is it important?',
        difficulty: 'beginner',
        answer: 'Rate limiting controls how many requests a user/IP/API key can make in a time period. It\'s important to: 1) Protect from overload and DDoS, 2) Prevent abuse and scraping, 3) Ensure fair access for all users, 4) Control costs for expensive operations, 5) Enable tiered pricing. When limit exceeded, return HTTP 429 with Retry-After header. Example: GitHub API allows 5000 requests/hour for authenticated users, 60/hour for unauthenticated.',
        keyPoints: [
          'Controls request rate per user/IP/key',
          'Protects from overload and abuse',
          'Ensures fair resource distribution',
          'Common response: HTTP 429 Too Many Requests',
          'Include Retry-After header'
        ]
      },
      {
        question: 'Explain different rate limiting algorithms.',
        difficulty: 'intermediate',
        answer: 'Token bucket: bucket holds tokens, refilled at fixed rate. Each request consumes token. Allows bursts. Most flexible. Fixed window: count requests in time windows (minute 1: 0-60s). Simple but allows 2x limit at boundary. Sliding window: precise rolling window. Accurate but complex. Leaky bucket: requests enter queue, processed at fixed rate. Smooth output. Choose token bucket for flexibility and burst tolerance, fixed window for simplicity, sliding window for precision.',
        keyPoints: [
          'Token bucket: flexible, allows bursts',
          'Fixed window: simple, boundary burst issue',
          'Sliding window: accurate, complex',
          'Leaky bucket: smooth output rate',
          'Token bucket most common'
        ]
      },
      {
        question: 'How do you implement distributed rate limiting at scale?',
        difficulty: 'advanced',
        answer: 'Challenges: multiple servers need shared state. Solutions: 1) Centralized: Redis with atomic operations (INCR). Single source of truth but adds latency and Redis becomes critical. 2) Local with sync: each server tracks locally, periodically sync. Lower latency, eventual accuracy. 3) Sticky sessions: same user to same server. Simple but limits load balancing. 4) Rate limiting service: dedicated service with Redis. Best for microservices. Include: use Redis sorted sets for sliding window, implement backoff strategies, provide rate limit headers (X-RateLimit-Remaining), handle Redis failures gracefully.',
        keyPoints: [
          'Centralized Redis: accurate but latency',
          'Local with sync: fast, eventual consistency',
          'Consider sticky sessions',
          'Provide rate limit headers to clients',
          'Handle failures gracefully (fail open vs closed)'
        ]
      }
    ],
    tags: ['rate-limiting', 'api', 'scalability', 'security', 'throttling']
  },

  'api-gateway': {
    id: 'api-gateway',
    title: 'API Gateway',
    category: 'scalability',
    order: 3,
    definition: `An API Gateway is a server that acts as a single entry point for client requests to a backend composed of multiple microservices. It handles request routing, composition, protocol translation, authentication, rate limiting, caching, logging, and monitoring. The gateway abstracts the complexity of the backend architecture from clients, providing a unified API interface. It's a critical component in microservices architectures.`,
    useCases: [
      'Routing requests to appropriate microservices',
      'Aggregating responses from multiple services into single response',
      'Handling authentication and authorization centrally',
      'Implementing rate limiting and throttling',
      'Protocol translation (HTTP to gRPC, REST to GraphQL)',
      'Request/response transformation and validation'
    ],
    realWorldExample: {
      company: 'Netflix',
      scenario: 'Netflix uses Zuul as their API Gateway. Mobile and web clients make requests to the gateway, which routes them to hundreds of backend microservices (user service, recommendation service, video service, etc.). The gateway handles authentication (checking JWT tokens), rate limiting, routing based on URL paths, request logging, and failure handling (circuit breakers). If a client needs data from multiple services, the gateway aggregates responses. This prevents clients from knowing about Netflix\'s complex backend topology.',
      diagram: 'netflix-api-gateway'
    },
    advantages: [
      'Single entry point simplifies client integration',
      'Centralized cross-cutting concerns (auth, logging, rate limiting)',
      'Reduces client-service coupling',
      'Protocol translation and request/response transformation',
      'Enables gradual backend changes without client updates',
      'Aggregates multiple service calls'
    ],
    disadvantages: [
      'Can become single point of failure',
      'Potential performance bottleneck',
      'Added network hop increases latency',
      'Complexity in configuration and management',
      'Risk of becoming monolithic "god" service'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 550" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="100" width="100" height="60" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="100" y="130" text-anchor="middle" fill="#333" font-size="11">Mobile App</text><rect x="50" y="200" width="100" height="60" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="100" y="230" text-anchor="middle" fill="#333" font-size="11">Web App</text><rect x="50" y="300" width="100" height="60" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="100" y="330" text-anchor="middle" fill="#333" font-size="11">Partner API</text><rect x="300" y="180" width="150" height="150" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="375" y="210" text-anchor="middle" fill="white" font-size="14" font-weight="bold">API Gateway</text><text x="375" y="235" text-anchor="middle" fill="white" font-size="9">• Authentication</text><text x="375" y="255" text-anchor="middle" fill="white" font-size="9">• Rate Limiting</text><text x="375" y="275" text-anchor="middle" fill="white" font-size="9">• Request Routing</text><text x="375" y="295" text-anchor="middle" fill="white" font-size="9">• Response Aggregation</text><text x="375" y="315" text-anchor="middle" fill="white" font-size="9">• Caching & Logging</text><rect x="580" y="50" width="140" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="80" text-anchor="middle" fill="white" font-size="11">User Service</text><rect x="580" y="140" width="140" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="170" text-anchor="middle" fill="white" font-size="11">Order Service</text><rect x="580" y="230" width="140" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="260" text-anchor="middle" fill="white" font-size="11">Product Service</text><rect x="580" y="320" width="140" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="350" text-anchor="middle" fill="white" font-size="11">Payment Service</text><rect x="580" y="410" width="140" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="650" y="440" text-anchor="middle" fill="white" font-size="11">Notification Svc</text><line x1="150" y1="130" x2="300" y2="230" stroke="#333" stroke-width="2"/><line x1="150" y1="230" x2="300" y2="250" stroke="#333" stroke-width="2"/><line x1="150" y1="330" x2="300" y2="280" stroke="#333" stroke-width="2"/><line x1="450" y1="220" x2="580" y2="80" stroke="#50C878" stroke-width="2"/><line x1="450" y1="240" x2="580" y2="170" stroke="#50C878" stroke-width="2"/><line x1="450" y1="260" x2="580" y2="260" stroke="#50C878" stroke-width="2"/><line x1="450" y1="280" x2="580" y2="350" stroke="#50C878" stroke-width="2"/><line x1="450" y1="300" x2="580" y2="440" stroke="#50C878" stroke-width="2"/></svg>',
      description: 'API Gateway as single entry point routing client requests to multiple backend microservices'
    },
    interviewQuestions: [
      {
        question: 'What is an API Gateway and what problems does it solve?',
        difficulty: 'beginner',
        answer: 'An API Gateway is a single entry point for all client requests to a microservices backend. It solves: 1) Complexity - clients don\'t need to know about many service endpoints, 2) Cross-cutting concerns - centralized authentication, logging, rate limiting, 3) Protocol translation - REST to gRPC, etc, 4) Request aggregation - combine multiple service calls into one response. Without a gateway, clients would need to make many requests and handle authentication for each service. Popular gateways: Kong, AWS API Gateway, Azure API Management.',
        keyPoints: [
          'Single entry point for microservices',
          'Handles auth, rate limiting, routing',
          'Protocol translation and aggregation',
          'Simplifies client integration',
          'Examples: Kong, AWS API Gateway, Zuul'
        ]
      },
      {
        question: 'What functionalities should an API Gateway provide?',
        difficulty: 'intermediate',
        answer: 'Core functionalities: 1) Request routing - based on URL, headers, method. 2) Authentication/authorization - verify tokens, enforce permissions. 3) Rate limiting - prevent abuse. 4) Request/response transformation - modify headers, body. 5) Protocol translation - HTTP to gRPC. 6) Caching - cache responses. 7) Load balancing - distribute to service instances. 8) Circuit breaking - handle service failures. 9) Logging and monitoring - track requests. 10) API versioning - route to different service versions. Balance features vs complexity.',
        keyPoints: [
          'Routing, auth, rate limiting',
          'Protocol translation, caching',
          'Load balancing, circuit breaking',
          'Logging, monitoring, metrics',
          'Keep gateway focused, avoid bloat'
        ]
      },
      {
        question: 'What are the potential problems with API Gateways and how do you mitigate them?',
        difficulty: 'advanced',
        answer: 'Problems: 1) Single point of failure - mitigate with redundant gateways and health checks. 2) Performance bottleneck - scale horizontally, use caching, async processing. 3) Added latency - minimize gateway logic, use efficient languages (Go, Java). 4) Becomes monolithic - keep gateway thin, push business logic to services. 5) Development bottleneck - enable service teams to configure routes. 6) Version management complexity - use gradual rollouts and feature flags. Consider Backend-for-Frontend pattern (separate gateways for mobile/web) for complex scenarios.',
        keyPoints: [
          'Single point of failure: redundancy',
          'Bottleneck: horizontal scaling, caching',
          'Latency: minimal logic, efficient implementation',
          'Avoid monolithic gateway',
          'Consider BFF pattern for different clients'
        ]
      }
    ],
    tags: ['api-gateway', 'microservices', 'routing', 'authentication', 'architecture']
  },

  // Distributed Systems Category
  'cap-theorem': {
    id: 'cap-theorem',
    title: 'CAP Theorem',
    category: 'distributed-systems',
    order: 1,
    definition: `CAP Theorem states that a distributed system can provide at most two out of three guarantees: Consistency (all nodes see the same data at the same time), Availability (every request receives a response), and Partition Tolerance (system continues despite network failures). Since network partitions are inevitable, real systems must choose between CP (consistent but unavailable during partitions) or AP (available but eventually consistent). Understanding CAP helps make informed trade-offs in distributed system design.`,
    useCases: [
      'Choosing between SQL (CP) and NoSQL (AP) databases',
      'Designing distributed caching layers',
      'Building globally distributed systems',
      'Making trade-offs for financial systems (require consistency)',
      'Designing social media feeds (tolerate eventual consistency)'
    ],
    realWorldExample: {
      company: 'Amazon DynamoDB',
      scenario: 'DynamoDB is an AP system (Availability + Partition Tolerance). During network partitions, DynamoDB remains available and accepts writes, but different replicas may temporarily have different data (eventual consistency). This is acceptable for use cases like shopping carts. Amazon chose AP because availability is critical for e-commerce - better to show slightly stale cart data than error pages. For operations requiring strong consistency, DynamoDB offers optional consistent reads with performance trade-offs.',
      diagram: 'dynamodb-cap'
    },
    advantages: [
      'Provides framework for understanding distributed system trade-offs',
      'Helps make informed architectural decisions',
      'Clarifies why certain design choices are made',
      'Prevents unrealistic expectations of distributed systems',
      'Guides choice between different database systems'
    ],
    disadvantages: [
      'Oversimplifies complex reality (spectrum, not binary)',
      'Partition tolerance is not optional in practice',
      'Doesn\'t account for latency considerations',
      'Real systems often need different guarantees for different operations',
      'Can be misinterpreted without deeper understanding'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold">CAP Theorem: Choose 2 of 3</text><circle cx="400" cy="250" r="180" fill="none" stroke="#333" stroke-width="3"/><circle cx="300" cy="180" r="80" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="300" y="175" text-anchor="middle" fill="white" font-size="16" font-weight="bold">C</text><text x="300" y="195" text-anchor="middle" fill="white" font-size="12">Consistency</text><circle cx="500" cy="180" r="80" fill="#50C878" stroke="#333" stroke-width="2"/><text x="500" y="175" text-anchor="middle" fill="white" font-size="16" font-weight="bold">A</text><text x="500" y="195" text-anchor="middle" fill="white" font-size="12">Availability</text><circle cx="400" cy="360" r="80" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="400" y="355" text-anchor="middle" fill="#333" font-size="16" font-weight="bold">P</text><text x="400" y="375" text-anchor="middle" fill="#333" font-size="12">Partition Tol.</text><text x="400" y="150" text-anchor="middle" font-size="11" font-weight="bold">CA (No Partitions)</text><text x="400" y="168" text-anchor="middle" font-size="10">Single-node systems</text><text x="250" y="280" text-anchor="middle" font-size="11" font-weight="bold">CP</text><text x="250" y="298" text-anchor="middle" font-size="10">MongoDB, HBase</text><text x="250" y="313" text-anchor="middle" font-size="10">Banking systems</text><text x="550" y="280" text-anchor="middle" font-size="11" font-weight="bold">AP</text><text x="550" y="298" text-anchor="middle" font-size="10">Cassandra, DynamoDB</text><text x="550" y="313" text-anchor="middle" font-size="10">Social media feeds</text><rect x="100" y="470" width="600" height="100" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="400" y="500" text-anchor="middle" font-size="13" font-weight="bold">In Practice: Partitions are Inevitable</text><text x="400" y="525" text-anchor="middle" font-size="11">Network failures happen → Must have P</text><text x="400" y="545" text-anchor="middle" font-size="11">Real choice: CP (consistent but unavailable during partition)</text><text x="400" y="560" text-anchor="middle" font-size="11">or AP (available but eventually consistent)</text></svg>',
      description: 'CAP Theorem triangle showing three guarantees and that partitions force choice between CP and AP'
    },
    interviewQuestions: [
      {
        question: 'What is the CAP Theorem and what does each letter mean?',
        difficulty: 'beginner',
        answer: 'CAP Theorem states distributed systems can provide only 2 of 3 guarantees: C (Consistency) - all nodes see the same data simultaneously, A (Availability) - every request gets a response (success/failure), P (Partition Tolerance) - system works despite network failures. Since network partitions are inevitable in distributed systems, you must choose between CP (sacrifice availability for consistency) or AP (sacrifice consistency for availability). Example: banking needs CP (consistent balances), social feeds accept AP (eventual consistency).',
        keyPoints: [
          'C: all nodes see same data',
          'A: system always responds',
          'P: works despite network failures',
          'Can only guarantee 2 of 3',
          'In practice: choose CP or AP'
        ]
      },
      {
        question: 'Why can\'t a distributed system have all three CAP guarantees?',
        difficulty: 'intermediate',
        answer: 'During a network partition (nodes can\'t communicate), you must choose: wait for nodes to sync (consistent data) but don\'t respond to requests (unavailable), or respond with potentially stale data (available) but nodes may disagree (inconsistent). You can\'t guarantee both consistency and availability during partitions. Since partitions are inevitable, real systems choose CP (pause until consistent) or AP (serve potentially stale data). Example: if database replicas lose network connection, CP system rejects writes; AP system accepts writes and resolves conflicts later.',
        keyPoints: [
          'Network partitions are inevitable',
          'During partition: wait (unavailable) or serve stale (inconsistent)',
          'Can\'t simultaneously guarantee both during partition',
          'CP: wait for consistency',
          'AP: serve with eventual consistency'
        ]
      },
      {
        question: 'How does CAP Theorem influence database choice?',
        difficulty: 'advanced',
        answer: 'CP databases (MongoDB, HBase, traditional SQL): guarantee consistency, may become unavailable during partitions. Choose for: financial transactions, inventory systems, data integrity critical. AP databases (Cassandra, DynamoDB, Riak): remain available, provide eventual consistency. Choose for: user profiles, social feeds, caching, high availability critical. Note: CAP is spectrum - many systems offer tunable consistency (Cassandra consistency levels, DynamoDB consistent reads). Consider: read/write patterns, latency tolerance, consistency requirements per operation. Modern approach: different consistency for different data (PACELC theorem extends CAP).',
        keyPoints: [
          'CP: MongoDB, HBase - consistent, may be unavailable',
          'AP: Cassandra, DynamoDB - available, eventually consistent',
          'Choose based on business requirements',
          'Many systems offer tunable consistency',
          'Consider PACELC for latency trade-offs'
        ]
      }
    ],
    tags: ['cap-theorem', 'distributed-systems', 'consistency', 'availability', 'trade-offs']
  },

  'message-queues': {
    id: 'message-queues',
    title: 'Message Queues',
    category: 'distributed-systems',
    order: 2,
    definition: `Message queues enable asynchronous communication between services by storing messages sent by producers until consumers process them. They decouple services, improve reliability through message persistence, enable load leveling, and support scaling. Popular queuing systems include RabbitMQ, Apache Kafka, AWS SQS, and Redis. Message queues are essential for building resilient distributed systems and implementing event-driven architectures.`,
    useCases: [
      'Decoupling microservices for asynchronous processing',
      'Handling traffic spikes with load leveling',
      'Background job processing (emails, notifications, reports)',
      'Event-driven architectures and event streaming',
      'Reliably processing tasks that may fail and need retries'
    ],
    realWorldExample: {
      company: 'Uber',
      scenario: 'When you request a ride, Uber uses message queues extensively. The initial request triggers multiple asynchronous processes: matching algorithm finds drivers, notification service sends push notifications, pricing service calculates fare, fraud detection runs checks. Each process consumes messages from queues, processes them, and may produce new messages. If a service is down, messages wait in queue. This decoupling allows Uber to handle millions of ride requests reliably without cascading failures.',
      diagram: 'uber-message-queues'
    },
    advantages: [
      'Decouples producers from consumers',
      'Improves reliability through message persistence',
      'Enables load leveling to handle traffic spikes',
      'Supports asynchronous processing for better performance',
      'Allows independent scaling of producers and consumers',
      'Provides retry mechanisms for failed operations'
    ],
    disadvantages: [
      'Adds complexity to system architecture',
      'Introduces eventual consistency',
      'Message queue itself becomes critical dependency',
      'Debugging distributed flows is harder',
      'Requires handling duplicate messages (idempotency)',
      'Ordering guarantees can be challenging'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="100" width="120" height="70" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="110" y="130" text-anchor="middle" fill="white" font-size="12">Producer 1</text><text x="110" y="150" text-anchor="middle" fill="white" font-size="10">(Web Server)</text><rect x="50" y="230" width="120" height="70" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="110" y="260" text-anchor="middle" fill="white" font-size="12">Producer 2</text><text x="110" y="280" text-anchor="middle" fill="white" font-size="10">(API Service)</text><rect x="300" y="150" width="200" height="150" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="185" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Message Queue</text><rect x="320" y="210" width="160" height="30" fill="white" stroke="#333" stroke-width="1"/><text x="340" y="230" font-size="10">📧 Email task</text><rect x="320" y="250" width="160" height="30" fill="white" stroke="#333" stroke-width="1"/><text x="340" y="270" font-size="10">🔔 Notification</text><text x="400" y="295" text-anchor="middle" fill="white" font-size="9">Persistent Storage</text><rect x="630" y="100" width="120" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="690" y="130" text-anchor="middle" fill="white" font-size="12">Consumer 1</text><text x="690" y="150" text-anchor="middle" fill="white" font-size="10">(Email Worker)</text><rect x="630" y="230" width="120" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="690" y="260" text-anchor="middle" fill="white" font-size="12">Consumer 2</text><text x="690" y="280" text-anchor="middle" fill="white" font-size="10">(Notify Worker)</text><line x1="170" y1="135" x2="300" y2="200" stroke="#333" stroke-width="2" marker-end="url(#arrowhead11)"/><line x1="170" y1="265" x2="300" y2="240" stroke="#333" stroke-width="2" marker-end="url(#arrowhead11)"/><line x1="500" y1="200" x2="630" y2="135" stroke="#333" stroke-width="2" marker-end="url(#arrowhead11)"/><line x1="500" y1="240" x2="630" y2="265" stroke="#333" stroke-width="2" marker-end="url(#arrowhead11)"/><text x="220" y="160" font-size="10">Publish</text><text x="560" y="160" font-size="10">Consume</text><rect x="100" y="380" width="600" height="80" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="400" y="410" text-anchor="middle" font-size="13" font-weight="bold">Benefits</text><text x="400" y="430" text-anchor="middle" font-size="10">• Producers and consumers work independently</text><text x="400" y="448" text-anchor="middle" font-size="10">• Messages persist if consumer is down • Load leveling during spikes</text><defs><marker id="arrowhead11" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Message queue architecture showing producers publishing messages and consumers processing them asynchronously'
    },
    interviewQuestions: [
      {
        question: 'What is a message queue and why is it useful?',
        difficulty: 'beginner',
        answer: 'A message queue stores messages sent by producers until consumers process them, enabling asynchronous communication. Useful for: 1) Decoupling services - producer doesn\'t wait for consumer, 2) Reliability - messages persist if consumer is down, 3) Load leveling - queue absorbs traffic spikes, 4) Scaling - add more consumers to process faster. Example: e-commerce checkout publishes "order created" message; separate services consume it to send emails, update inventory, charge payment. Popular: RabbitMQ, Kafka, SQS.',
        keyPoints: [
          'Asynchronous communication between services',
          'Producers send, consumers process',
          'Decouples services, improves reliability',
          'Enables load leveling and scaling',
          'Examples: RabbitMQ, Kafka, SQS, Redis'
        ]
      },
      {
        question: 'What is the difference between a message queue and a database?',
        difficulty: 'intermediate',
        answer: 'Message queue: designed for temporary, fast message passing. Messages are deleted after consumption. Optimized for high throughput, low latency. Push model - consumers notified. Use for: async processing, event-driven systems. Database: designed for permanent storage and querying. Data persists. Optimized for complex queries, ACID transactions. Pull model - apps query. Use for: data storage, reporting. Don\'t use database as queue - no automatic consumption, poor performance for queue patterns, no built-in retry mechanisms.',
        keyPoints: [
          'Queue: temporary, fast, push model',
          'Database: permanent, queryable, pull model',
          'Queue: high throughput, event-driven',
          'Database: complex queries, persistence',
          'Don\'t use database as message queue'
        ]
      },
      {
        question: 'How do you handle message failures and ensure at-least-once delivery?',
        difficulty: 'advanced',
        answer: 'Strategies: 1) Acknowledgment: consumer acks after successful processing. No ack = message re-queued. 2) Retry with exponential backoff: failed messages retried with increasing delays. 3) Dead letter queue (DLQ): after N failures, move to DLQ for manual inspection. 4) Idempotency: design consumers to handle duplicate messages safely (use message ID). 5) Message timeout: if processing takes too long, re-queue. Trade-offs: at-least-once means duplicates possible; exactly-once is harder and less performant. For critical data, implement idempotent consumers.',
        keyPoints: [
          'Acknowledgment after successful processing',
          'Retry with exponential backoff',
          'Dead letter queue for repeated failures',
          'Design idempotent consumers',
          'At-least-once easier than exactly-once'
        ]
      }
    ],
    tags: ['message-queues', 'async', 'distributed-systems', 'rabbitmq', 'kafka']
  },

  'consistent-hashing': {
    id: 'consistent-hashing',
    title: 'Consistent Hashing',
    category: 'distributed-systems',
    order: 3,
    definition: `Consistent hashing is a distributed hashing technique that minimizes data movement when nodes are added or removed. Unlike traditional hashing (hash(key) % N), consistent hashing maps both keys and nodes onto a hash ring. Each key is assigned to the next node clockwise. When adding/removing nodes, only keys near that node are remapped (~1/N), not all keys. This makes it ideal for distributed caches, databases, and load balancing where minimizing redistribution is critical.`,
    useCases: [
      'Distributed caching systems to minimize cache invalidation',
      'Database sharding with dynamic node addition/removal',
      'Load balancing with server pool changes',
      'Content delivery networks routing requests',
      'Distributed key-value stores like Dynamo, Cassandra'
    ],
    realWorldExample: {
      company: 'Discord',
      scenario: 'Discord uses consistent hashing for their distributed cache. User data is cached across hundreds of Redis servers. When a user connects, consistent hashing determines which Redis server holds their data. If they add more Redis servers for scaling, consistent hashing ensures only a small fraction of keys are remapped, not the entire dataset. This prevents cache stampede and maintains high cache hit rates. Virtual nodes (each physical server mapped to multiple ring positions) ensure even distribution.',
      diagram: 'discord-consistent-hashing'
    },
    advantages: [
      'Minimal data movement when nodes added/removed (~1/N keys)',
      'No need to remap all data during scaling',
      'Maintains cache hit rates during topology changes',
      'Enables horizontal scaling without downtime',
      'Virtual nodes improve distribution evenness'
    ],
    disadvantages: [
      'More complex than simple modulo hashing',
      'Uneven load distribution without virtual nodes',
      'Slightly more computational overhead',
      'Doesn\'t guarantee perfect balance',
      'Range queries are difficult'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold">Consistent Hashing Ring</text><circle cx="400" cy="320" r="200" fill="none" stroke="#333" stroke-width="4"/><circle cx="400" cy="120" r="15" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="105" text-anchor="middle" font-size="12" font-weight="bold">Node A</text><circle cx="600" cy="320" r="15" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="635" y="325" text-anchor="middle" font-size="12" font-weight="bold">Node B</text><circle cx="400" cy="520" r="15" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="545" text-anchor="middle" font-size="12" font-weight="bold">Node C</text><circle cx="200" cy="320" r="15" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="165" y="325" text-anchor="middle" font-size="12" font-weight="bold">Node D</text><circle cx="480" cy="180" r="10" fill="#FFD700" stroke="#333" stroke-width="1"/><text x="510" y="185" font-size="10">Key1</text><circle cx="550" cy="400" r="10" fill="#FFD700" stroke="#333" stroke-width="1"/><text x="580" y="405" font-size="10">Key2</text><circle cx="280" cy="430" r="10" fill="#FFD700" stroke="#333" stroke-width="1"/><text x="280" y="455" font-size="10">Key3</text><line x1="480" y1="180" x2="600" y2="305" stroke="#50C878" stroke-width="2" stroke-dasharray="3,3"/><line x1="550" y1="400" x2="400" y2="505" stroke="#50C878" stroke-width="2" stroke-dasharray="3,3"/><line x1="280" y1="430" x2="200" y2="335" stroke="#50C878" stroke-width="2" stroke-dasharray="3,3"/><text x="540" y="240" font-size="10" fill="#50C878">→ Node B</text><text x="480" y="455" font-size="10" fill="#50C878">→ Node C</text><text x="240" y="380" font-size="10" fill="#50C878">→ Node D</text><rect x="50" y="70" width="280" height="100" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="190" y="95" text-anchor="middle" font-size="12" font-weight="bold">How It Works</text><text x="60" y="120" font-size="10">1. Hash nodes and keys onto ring</text><text x="60" y="140" font-size="10">2. Key assigned to next node clockwise</text><text x="60" y="160" font-size="10">3. Add/remove node → only nearby keys</text></svg>',
      description: 'Consistent hashing ring showing nodes and keys distributed on ring, with keys assigned to next clockwise node'
    },
    interviewQuestions: [
      {
        question: 'What is consistent hashing and why is it better than simple modulo hashing?',
        difficulty: 'beginner',
        answer: 'Consistent hashing maps keys and nodes onto a hash ring. Each key goes to the next node clockwise. When adding/removing a node, only ~1/N keys are remapped, not all keys. Simple modulo (hash(key) % N) remaps almost all keys when N changes. Example: 4 servers, key "user123". Modulo: hash % 4 = server 2. Add 5th server: hash % 5 = server 3 (remapped!). Consistent hashing: only keys between new server and previous server remap. Critical for distributed caches to maintain hit rates.',
        keyPoints: [
          'Maps keys and nodes to hash ring',
          'Keys assigned to next clockwise node',
          'Adding/removing node: only ~1/N keys remapped',
          'Modulo hashing: almost all keys remapped',
          'Essential for distributed caching systems'
        ]
      },
      {
        question: 'What are virtual nodes in consistent hashing and why are they used?',
        difficulty: 'intermediate',
        answer: 'Virtual nodes: each physical node mapped to multiple positions on ring. Example: 3 physical servers, each gets 100 virtual nodes = 300 total positions. Benefits: 1) Better load distribution - single node failure spreads load evenly, 2) Handles heterogeneous servers - powerful server gets more virtual nodes, 3) Smoother key distribution. Without virtual nodes, keys may cluster unevenly around nodes. Trade-off: more memory overhead tracking virtual nodes, but typically negligible. Standard practice: 100-200 virtual nodes per physical node.',
        keyPoints: [
          'Each physical node → multiple ring positions',
          'Improves load distribution',
          'Handles heterogeneous server capacities',
          'Reduces hotspots',
          'Typical: 100-200 virtual nodes per physical'
        ]
      },
      {
        question: 'Where is consistent hashing used in real systems?',
        difficulty: 'advanced',
        answer: 'Amazon DynamoDB: partitions data across nodes. Adding nodes doesn\'t remap all data. Apache Cassandra: distributes data in clusters with minimal movement during scaling. Memcached and Redis Cluster: distributed caching with consistent hashing. CDNs: routing requests to edge servers. Load balancers: distributing connections with minimal disruption. Discord/Slack: routing user connections to servers. Implementation considerations: use strong hash function (MD5, SHA-1), implement virtual nodes, handle node failures with replication, monitor for hotspots.',
        keyPoints: [
          'DynamoDB, Cassandra: data partitioning',
          'Redis Cluster, Memcached: distributed caching',
          'CDNs: request routing',
          'Critical for systems needing dynamic scaling',
          'Combine with replication for fault tolerance'
        ]
      }
    ],
    tags: ['consistent-hashing', 'distributed-systems', 'hashing', 'caching', 'load-balancing']
  },

  // Microservices Category
  'microservices-architecture': {
    id: 'microservices-architecture',
    title: 'Microservices Architecture',
    category: 'microservices',
    order: 1,
    definition: `Microservices architecture structures an application as a collection of small, independently deployable services, each running its own process and communicating via lightweight APIs. Each microservice owns its domain logic and data, can be developed and deployed independently, and uses different technologies if needed. This contrasts with monolithic architecture where all functionality is tightly coupled in a single deployment unit. Microservices enable scalability, flexibility, and faster development but increase operational complexity.`,
    useCases: [
      'Large applications with multiple teams working independently',
      'Systems requiring different parts to scale independently',
      'Applications with diverse technology requirements',
      'Organizations practicing continuous deployment',
      'Complex domains benefiting from bounded contexts'
    ],
    realWorldExample: {
      company: 'Amazon',
      scenario: 'Amazon transitioned from a monolith to microservices in early 2000s. Now they have thousands of microservices: product catalog service, shopping cart service, order service, payment service, recommendation service, etc. Each team owns their services end-to-end. The product team can deploy new search features without coordinating with checkout team. Services scale independently - shopping cart handles more traffic than order history. Teams choose their tech stacks. This architecture enabled Amazon\'s rapid growth and innovation.',
      diagram: 'amazon-microservices'
    },
    advantages: [
      'Independent deployment and scaling of services',
      'Technology diversity - choose best tool for each service',
      'Fault isolation - one service failure doesn\'t crash entire system',
      'Organizational scalability - teams work independently',
      'Easier to understand and modify small services',
      'Enables continuous deployment practices'
    ],
    disadvantages: [
      'Increased operational complexity (more services to manage)',
      'Distributed system challenges (network latency, failures)',
      'Data consistency across services is difficult',
      'Testing and debugging across services is harder',
      'Requires mature DevOps practices and tooling',
      'Initial development overhead higher than monolith'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><text x="100" y="30" font-size="16" font-weight="bold">Monolith</text><rect x="50" y="50" width="200" height="250" fill="#E74C3C" stroke="#333" stroke-width="3"/><text x="150" y="90" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Single Application</text><rect x="70" y="110" width="160" height="40" fill="#C0392B" stroke="#333" stroke-width="1"/><text x="150" y="135" text-anchor="middle" fill="white" font-size="10">User Module</text><rect x="70" y="160" width="160" height="40" fill="#C0392B" stroke="#333" stroke-width="1"/><text x="150" y="185" text-anchor="middle" fill="white" font-size="10">Order Module</text><rect x="70" y="210" width="160" height="40" fill="#C0392B" stroke="#333" stroke-width="1"/><text x="150" y="235" text-anchor="middle" fill="white" font-size="10">Payment Module</text><rect x="70" y="260" width="160" height="30" fill="#C0392B" stroke="#333" stroke-width="1"/><text x="150" y="280" text-anchor="middle" fill="white" font-size="10">Shared Database</text><text x="450" y="30" font-size="16" font-weight="bold">Microservices</text><rect x="350" y="50" width="100" height="90" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="75" text-anchor="middle" fill="white" font-size="11" font-weight="bold">User Service</text><rect x="370" y="100" width="60" height="30" fill="#2874A6" stroke="#333" stroke-width="1"/><text x="400" y="120" text-anchor="middle" fill="white" font-size="9">User DB</text><rect x="480" y="50" width="100" height="90" fill="#50C878" stroke="#333" stroke-width="2"/><text x="530" y="75" text-anchor="middle" fill="white" font-size="11" font-weight="bold">Order Service</text><rect x="500" y="100" width="60" height="30" fill="#28B463" stroke="#333" stroke-width="1"/><text x="530" y="120" text-anchor="middle" fill="white" font-size="9">Order DB</text><rect x="610" y="50" width="110" height="90" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="665" y="75" text-anchor="middle" fill="#333" font-size="11" font-weight="bold">Payment Service</text><rect x="630" y="100" width="70" height="30" fill="#F4D03F" stroke="#333" stroke-width="1"/><text x="665" y="120" text-anchor="middle" fill="#333" font-size="9">Payment DB</text><line x1="450" y1="90" x2="480" y2="90" stroke="#333" stroke-width="2"/><line x1="580" y1="90" x2="610" y2="90" stroke="#333" stroke-width="2"/><text x="465" y="85" font-size="9">API</text><text x="595" y="85" font-size="9">API</text><rect x="300" y="200" width="450" height="140" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="525" y="230" text-anchor="middle" font-size="13" font-weight="bold">Benefits of Microservices</text><text x="310" y="255" font-size="10">✓ Independent deployment • Scale services separately</text><text x="310" y="275" font-size="10">✓ Technology diversity • Team autonomy</text><text x="310" y="295" font-size="10">✓ Fault isolation • Easier to understand small services</text><text x="310" y="315" font-size="10">✗ Operational complexity • Distributed system challenges</text></svg>',
      description: 'Comparison of monolithic architecture (single app with shared database) vs microservices architecture (independent services with own databases)'
    },
    interviewQuestions: [
      {
        question: 'What are microservices and how do they differ from monoliths?',
        difficulty: 'beginner',
        answer: 'Microservices: application split into small, independent services. Each service owns its domain, data, and can be deployed separately. Different tech stacks possible. Monolith: single application with all functionality. Shared database, single deployment, same tech stack. Microservices pros: independent scaling/deployment, team autonomy, fault isolation. Cons: operational complexity, distributed system challenges. Monolith pros: simpler to develop and deploy initially. Cons: scaling entire app, tight coupling, harder to modify. Start with monolith, evolve to microservices as needed.',
        keyPoints: [
          'Microservices: small, independent services',
          'Monolith: single unified application',
          'Microservices: independent deploy/scale',
          'Microservices: more operational complexity',
          'Choose based on team size and requirements'
        ]
      },
      {
        question: 'How do microservices communicate with each other?',
        difficulty: 'intermediate',
        answer: 'Communication patterns: 1) Synchronous: REST APIs (most common), gRPC (high performance). Service A directly calls Service B. Simple but creates coupling and cascading failures. 2) Asynchronous: Message queues (RabbitMQ, Kafka). Services publish events, others consume. Better decoupling, eventual consistency. 3) Hybrid: sync for queries, async for commands. Best practices: use API Gateway for external clients, implement timeouts and circuit breakers, prefer async for inter-service communication, avoid chatty service-to-service calls, use service mesh for complex scenarios.',
        keyPoints: [
          'Synchronous: REST, gRPC (direct calls)',
          'Asynchronous: message queues (events)',
          'Sync: simple, creates coupling',
          'Async: decoupled, eventual consistency',
          'Use circuit breakers and timeouts'
        ]
      },
      {
        question: 'What challenges come with microservices and how do you address them?',
        difficulty: 'advanced',
        answer: 'Challenges: 1) Data consistency: avoid distributed transactions, use saga pattern or eventual consistency. 2) Service discovery: use tools like Consul, Eureka. 3) Distributed tracing: implement with tools like Jaeger, Zipkin. 4) Testing: contract testing (Pact), end-to-end tests in staging. 5) Deployment: use CI/CD, containers (Docker), orchestration (Kubernetes). 6) Monitoring: centralized logging (ELK), metrics (Prometheus), distributed tracing. 7) Service boundaries: use Domain-Driven Design. Don\'t adopt microservices unless you have DevOps maturity and need the benefits.',
        keyPoints: [
          'Data consistency: sagas, eventual consistency',
          'Observability: tracing, logging, metrics',
          'Testing: contract tests, e2e in staging',
          'Deployment: CI/CD, containers, Kubernetes',
          'Requires mature DevOps practices'
        ]
      }
    ],
    tags: ['microservices', 'architecture', 'distributed-systems', 'scalability', 'devops']
  },

  'service-discovery': {
    id: 'service-discovery',
    title: 'Service Discovery',
    category: 'microservices',
    order: 2,
    definition: `Service discovery is the process of automatically detecting services and their network locations in a dynamic environment. In microservices architectures, services scale up/down and move across hosts, making static configuration impractical. Service discovery maintains a registry of service instances and their addresses. Two patterns: client-side (client queries registry, chooses instance) and server-side (load balancer queries registry). Popular tools include Consul, Eureka, etcd, and Kubernetes DNS.`,
    useCases: [
      'Microservices finding other services in dynamic environments',
      'Auto-scaling environments where instances come and go',
      'Multi-region deployments requiring location awareness',
      'Load balancing across dynamic service instances',
      'Container orchestration platforms like Kubernetes'
    ],
    realWorldExample: {
      company: 'Airbnb',
      scenario: 'Airbnb uses SmartStack (service discovery tool) in their microservices architecture. When a service instance starts, it registers with the service registry (ZooKeeper). When the search service needs to call the booking service, it queries the registry to get current healthy instances. If booking service scales from 10 to 20 instances, search service automatically discovers new instances without configuration changes. Health checks remove unhealthy instances. This enables Airbnb to scale and deploy services independently.',
      diagram: 'airbnb-service-discovery'
    },
    advantages: [
      'Dynamic service location in changing environments',
      'Enables auto-scaling without manual configuration',
      'Automatic removal of unhealthy instances',
      'Simplifies service-to-service communication',
      'Supports multiple environments and regions',
      'Decouples services from infrastructure details'
    ],
    disadvantages: [
      'Service registry becomes critical dependency',
      'Added complexity in architecture',
      'Potential single point of failure',
      'Consistency challenges if registry becomes unavailable',
      'Learning curve for teams',
      'Additional latency for service lookups'
    ],
    diagram: {
      type: 'architecture',
      svg: '<svg viewBox="0 0 800 550" xmlns="http://www.w3.org/2000/svg"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold">Service Discovery Pattern</text><rect x="300" y="70" width="200" height="80" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="400" y="105" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Service Registry</text><text x="400" y="125" text-anchor="middle" fill="white" font-size="10">(Consul, Eureka, etcd)</text><text x="400" y="140" text-anchor="middle" fill="white" font-size="9">service-a → [ip1, ip2, ip3]</text><rect x="50" y="250" width="120" height="70" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="110" y="280" text-anchor="middle" fill="white" font-size="11">Service A</text><text x="110" y="300" text-anchor="middle" fill="white" font-size="10">Instance 1</text><rect x="200" y="250" width="120" height="70" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="260" y="280" text-anchor="middle" fill="white" font-size="11">Service A</text><text x="260" y="300" text-anchor="middle" fill="white" font-size="10">Instance 2</text><rect x="480" y="250" width="120" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="540" y="280" text-anchor="middle" fill="white" font-size="11">Service B</text><text x="540" y="300" text-anchor="middle" fill="white" font-size="10">Instance 1</text><rect x="630" y="250" width="120" height="70" fill="#50C878" stroke="#333" stroke-width="2"/><text x="690" y="280" text-anchor="middle" fill="white" font-size="11">Service B</text><text x="690" y="300" text-anchor="middle" fill="white" font-size="10">Instance 2</text><line x1="110" y1="250" x2="350" y2="150" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead12)"/><line x1="260" y1="250" x2="380" y2="150" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead12)"/><line x1="540" y1="250" x2="420" y2="150" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead12)"/><line x1="690" y1="250" x2="450" y2="150" stroke="#E74C3C" stroke-width="2" marker-end="url(#arrowhead12)"/><text x="200" y="190" font-size="10" fill="#E74C3C">1. Register</text><rect x="350" y="400" width="120" height="70" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="410" y="430" text-anchor="middle" fill="#333" font-size="11" font-weight="bold">Client Service</text><text x="410" y="450" text-anchor="middle" fill="#333" font-size="10">Needs Service B</text><line x1="410" y1="400" x2="400" y2="150" stroke="#4A90E2" stroke-width="2" stroke-dasharray="5,5"/><text x="320" y="270" font-size="10" fill="#4A90E2">2. Query</text><line x1="470" y1="410" x2="540" y2="320" stroke="#50C878" stroke-width="2" marker-end="url(#arrowhead12)"/><text x="510" y="360" font-size="10" fill="#50C878">3. Call</text><defs><marker id="arrowhead12" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'Service discovery flow: services register with registry, client queries registry to discover instances, then calls selected instance'
    },
    interviewQuestions: [
      {
        question: 'What is service discovery and why is it needed?',
        difficulty: 'beginner',
        answer: 'Service discovery automatically detects services and their network addresses in dynamic environments. Needed because: 1) Services scale - instances come and go, 2) Containers move across hosts with changing IPs, 3) Manual configuration doesn\'t scale, 4) Services need to find each other automatically. Flow: Service instances register with discovery registry (Consul, Eureka). Client queries registry for service locations, gets list of healthy instances, calls one. Health checks automatically remove failed instances. Essential for microservices and container environments.',
        keyPoints: [
          'Automatically finds service network locations',
          'Needed for dynamic, auto-scaling environments',
          'Services register, clients query registry',
          'Health checks remove unhealthy instances',
          'Tools: Consul, Eureka, Kubernetes DNS'
        ]
      },
      {
        question: 'What is the difference between client-side and server-side discovery?',
        difficulty: 'intermediate',
        answer: 'Client-side: client queries service registry, gets list of instances, chooses one (using load balancing algorithm), makes request directly. Pros: fewer network hops, client controls load balancing. Cons: client logic more complex, different languages need implementation. Server-side: client makes request to load balancer, load balancer queries registry and forwards to instance. Pros: simpler clients, centralized load balancing. Cons: extra network hop, load balancer can be bottleneck. Kubernetes uses server-side (service abstraction). Netflix Eureka uses client-side.',
        keyPoints: [
          'Client-side: client queries registry and chooses',
          'Server-side: load balancer queries registry',
          'Client-side: faster, more complex clients',
          'Server-side: simpler clients, extra hop',
          'Kubernetes: server-side, Eureka: client-side'
        ]
      },
      {
        question: 'What happens if the service registry becomes unavailable?',
        difficulty: 'advanced',
        answer: 'Registry unavailability is critical. Mitigation strategies: 1) High availability: run multiple registry instances (Consul cluster, etcd cluster). Use consensus algorithms (Raft) for consistency. 2) Client-side caching: clients cache service locations, continue using cached data if registry down. Eventual staleness acceptable short-term. 3) DNS-based discovery: use TTL-based DNS, provides fallback. 4) Default/fallback endpoints: hardcoded for critical services. 5) Circuit breakers: prevent cascading failures. Trade-offs: CAP theorem applies - choose consistency (CP) or availability (AP). Consul is CP, Eureka is AP.',
        keyPoints: [
          'Run registry in HA cluster (consensus)',
          'Clients cache service locations',
          'Use circuit breakers and timeouts',
          'Have fallback mechanisms',
          'Choose CP (Consul) or AP (Eureka) based on needs'
        ]
      }
    ],
    tags: ['service-discovery', 'microservices', 'distributed-systems', 'consul', 'eureka']
  },

  // DevOps Category
  'ci-cd-pipelines': {
    id: 'ci-cd-pipelines',
    title: 'CI/CD Pipelines',
    category: 'devops',
    order: 1,
    definition: `CI/CD (Continuous Integration/Continuous Deployment) is a DevOps practice that automates software delivery. CI automatically builds and tests code changes when developers commit. CD automatically deploys tested code to production (Continuous Deployment) or prepares it for deployment (Continuous Delivery). Pipelines define automated steps: build, test, security scan, deploy. This enables frequent, reliable releases with reduced manual effort and faster feedback. Modern tools include Jenkins, GitLab CI, GitHub Actions, CircleCI.`,
    useCases: [
      'Automating build and test processes for every code commit',
      'Deploying applications to production multiple times per day',
      'Catching bugs early through automated testing',
      'Enforcing code quality and security standards',
      'Enabling rapid feedback loops for development teams'
    ],
    realWorldExample: {
      company: 'Etsy',
      scenario: 'Etsy pioneered continuous deployment, deploying code to production 50+ times per day. When a developer pushes code, the CI/CD pipeline automatically: 1) Runs unit and integration tests, 2) Performs security and quality scans, 3) Builds Docker images, 4) Deploys to staging for automated smoke tests, 5) If all pass, deploys to production with gradual rollout. Automated monitoring detects issues and can auto-rollback. This allows Etsy to ship features fast while maintaining reliability. Developers see their changes live within minutes.',
      diagram: 'etsy-cicd'
    },
    advantages: [
      'Faster time to market with automated deployments',
      'Early bug detection through continuous testing',
      'Reduced manual effort and human error',
      'Consistent, repeatable deployment process',
      'Rapid feedback for developers',
      'Improved code quality with automated checks'
    ],
    disadvantages: [
      'Initial setup and configuration complexity',
      'Requires robust test suite for confidence',
      'Failed pipeline can block development',
      'Infrastructure costs for CI/CD systems',
      'Cultural shift needed in organization',
      'Debugging pipeline failures can be time-consuming'
    ],
    diagram: {
      type: 'flowchart',
      svg: '<svg viewBox="0 0 900 500" xmlns="http://www.w3.org/2000/svg"><text x="450" y="30" text-anchor="middle" font-size="18" font-weight="bold">CI/CD Pipeline</text><rect x="50" y="70" width="100" height="60" fill="#7B68EE" stroke="#333" stroke-width="2"/><text x="100" y="95" text-anchor="middle" fill="white" font-size="11">Developer</text><text x="100" y="115" text-anchor="middle" fill="white" font-size="10">Pushes Code</text><rect x="200" y="70" width="100" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="250" y="95" text-anchor="middle" fill="white" font-size="11">Build</text><text x="250" y="115" text-anchor="middle" fill="white" font-size="10">Compile Code</text><rect x="350" y="70" width="100" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="400" y="95" text-anchor="middle" fill="white" font-size="11">Test</text><text x="400" y="115" text-anchor="middle" fill="white" font-size="10">Run Tests</text><rect x="500" y="70" width="100" height="60" fill="#4A90E2" stroke="#333" stroke-width="2"/><text x="550" y="95" text-anchor="middle" fill="white" font-size="11">Scan</text><text x="550" y="115" text-anchor="middle" fill="white" font-size="10">Security &</text><text x="550" y="125" text-anchor="middle" fill="white" font-size="9">Quality</text><rect x="650" y="70" width="100" height="60" fill="#50C878" stroke="#333" stroke-width="2"/><text x="700" y="95" text-anchor="middle" fill="white" font-size="11">Deploy</text><text x="700" y="115" text-anchor="middle" fill="white" font-size="10">Staging</text><rect x="800" y="70" width="80" height="60" fill="#FFD700" stroke="#333" stroke-width="2"/><text x="840" y="95" text-anchor="middle" fill="#333" font-size="11">Deploy</text><text x="840" y="115" text-anchor="middle" fill="#333" font-size="10">Prod</text><line x1="150" y1="100" x2="200" y2="100" stroke="#333" stroke-width="2" marker-end="url(#arrowhead13)"/><line x1="300" y1="100" x2="350" y2="100" stroke="#333" stroke-width="2" marker-end="url(#arrowhead13)"/><line x1="450" y1="100" x2="500" y2="100" stroke="#333" stroke-width="2" marker-end="url(#arrowhead13)"/><line x1="600" y1="100" x2="650" y2="100" stroke="#333" stroke-width="2" marker-end="url(#arrowhead13)"/><line x1="750" y1="100" x2="800" y2="100" stroke="#333" stroke-width="2" marker-end="url(#arrowhead13)"/><rect x="300" y="200" width="120" height="60" fill="#E74C3C" stroke="#333" stroke-width="2"/><text x="360" y="225" text-anchor="middle" fill="white" font-size="11" font-weight="bold">Fail?</text><text x="360" y="245" text-anchor="middle" fill="white" font-size="10">Stop Pipeline</text><text x="360" y="255" text-anchor="middle" fill="white" font-size="9">Notify Dev</text><line x1="400" y1="130" x2="360" y2="200" stroke="#E74C3C" stroke-width="2" stroke-dasharray="5,5"/><line x1="550" y1="130" x2="390" y2="200" stroke="#E74C3C" stroke-width="2" stroke-dasharray="5,5"/><rect x="100" y="330" width="700" height="140" fill="#E8E8E8" stroke="#333" stroke-width="2"/><text x="450" y="360" text-anchor="middle" font-size="14" font-weight="bold">CI/CD Best Practices</text><text x="120" y="390" font-size="11">• Commit frequently • Fast feedback (pipeline < 10 min)</text><text x="120" y="410" font-size="11">• Comprehensive automated tests • Security scanning</text><text x="120" y="430" font-size="11">• Gradual rollouts (canary, blue-green) • Automated rollback</text><text x="120" y="450" font-size="11">• Monitor pipeline metrics • Treat infrastructure as code</text><defs><marker id="arrowhead13" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs></svg>',
      description: 'CI/CD pipeline flow from developer code push through build, test, scan, and deployment stages with failure handling'
    },
    interviewQuestions: [
      {
        question: 'What is CI/CD and what are its benefits?',
        difficulty: 'beginner',
        answer: 'CI (Continuous Integration): automatically build and test code when developers commit. Catches bugs early, ensures code integrates. CD (Continuous Delivery/Deployment): automatically deploy tested code. Delivery = ready for production; Deployment = actually deployed. Benefits: 1) Faster releases - deploy multiple times daily, 2) Fewer bugs - continuous testing, 3) Reduced manual work - automation, 4) Quick feedback - developers know if code breaks, 5) Consistent deployments. Tools: Jenkins, GitLab CI, GitHub Actions, CircleCI. Essential for modern software delivery.',
        keyPoints: [
          'CI: auto build and test on commit',
          'CD: auto deploy to production',
          'Faster releases, fewer bugs',
          'Reduced manual work, quick feedback',
          'Tools: Jenkins, GitLab CI, GitHub Actions'
        ]
      },
      {
        question: 'What are the typical stages in a CI/CD pipeline?',
        difficulty: 'intermediate',
        answer: 'Common stages: 1) Source: trigger on code commit, 2) Build: compile code, create artifacts (JAR, Docker image), 3) Unit tests: test individual components, 4) Integration tests: test component interactions, 5) Security/quality scans: SAST, dependency vulnerabilities, code coverage, 6) Deploy to staging: test environment deployment, 7) Smoke tests: basic functionality checks, 8) Deploy to production: gradual rollout (canary, blue-green), 9) Post-deployment tests: verify production health, 10) Monitor and alert. Key: fast feedback (pipeline < 10 min), fail fast, comprehensive testing.',
        keyPoints: [
          'Build → Test → Scan → Deploy',
          'Unit tests, integration tests, security scans',
          'Deploy to staging, then production',
          'Fast feedback (< 10 min ideal)',
          'Automated monitoring and rollback'
        ]
      },
      {
        question: 'What deployment strategies can be implemented in a CD pipeline?',
        difficulty: 'advanced',
        answer: 'Deployment strategies: 1) Blue-Green: two identical environments. Deploy to Blue, test, switch traffic from Green to Blue. Fast rollback. 2) Canary: gradually route traffic to new version (5%, 25%, 100%). Monitor metrics, auto-rollback on errors. 3) Rolling: update instances gradually. No downtime but slow rollback. 4) Feature flags: deploy code but control activation. A/B testing, gradual rollout. 5) Recreate: stop old, start new. Simple but downtime. Choose based on: downtime tolerance, rollback speed needs, infrastructure. Implement health checks, automated rollback, monitoring for all strategies.',
        keyPoints: [
          'Blue-Green: parallel environments, fast switch',
          'Canary: gradual traffic shift, monitor metrics',
          'Rolling: update instances incrementally',
          'Feature flags: deploy, control activation',
          'All need monitoring and auto-rollback'
        ]
      }
    ],
    tags: ['ci-cd', 'devops', 'automation', 'deployment', 'jenkins']
  }
};

// ========================================
// PRACTICE QUESTIONS DATA
// ========================================
const practiceQuestions = [];

// ========================================
// CONTENT RETRIEVAL FUNCTIONS
// ========================================

// Get topic by ID
function getTopicById(topicId) {
  return topics[topicId] || null;
}

// Get all topics
function getAllTopics() {
  return Object.values(topics);
}

// Get topics by category
function getTopicsByCategory(categoryName) {
  const category = learningPath.categories.find(cat => cat.name === categoryName);
  if (!category) return [];
  
  return category.topics.map(topicId => getTopicById(topicId)).filter(Boolean);
}

// Get practice questions by difficulty
function getPracticeQuestionsByDifficulty(difficulty) {
  return practiceQuestions.filter(q => q.difficulty === difficulty);
}

// Search topics by query
function searchTopics(query) {
  const lowerQuery = query.toLowerCase();
  return getAllTopics().filter(topic => {
    return topic.title.toLowerCase().includes(lowerQuery) ||
           topic.definition.toLowerCase().includes(lowerQuery) ||
           topic.tags.some(tag => tag.toLowerCase().includes(lowerQuery));
  });
}

// ========================================
// EXPORTS
// ========================================

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    learningPath,
    topics,
    practiceQuestions,
    getTopicById,
    getAllTopics,
    getTopicsByCategory,
    getPracticeQuestionsByDifficulty,
    searchTopics
  };
}
