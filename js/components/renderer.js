// Content Renderer Component
// Dynamically renders topic content and practice questions
// Handles content display and formatting

/**
 * ContentRenderer class - Renders homepage, topics, diagrams, and practice content
 * Requirements: 1.1, 1.2, 1.3, 1.4, 2.2-2.8, 3.1, 3.4, 4.1-4.4, 12.1, 12.2, 12.4, 14.1
 */
class ContentRenderer {
  /**
   * Constructor
   * @param {StateManager} stateManager - State manager instance
   * @param {Object} contentData - Content data (topics, practiceQuestions, learningPath)
   */
  constructor(stateManager, contentData) {
    this.stateManager = stateManager;
    this.topics = contentData.topics || {};
    this.practiceQuestions = contentData.practiceQuestions || [];
    this.learningPath = contentData.learningPath || { categories: [] };
  }

  /**
   * Render homepage with introduction, learning roadmap, and getting started
   * Requirements: 1.1, 1.2, 1.3, 1.4
   * @returns {string} HTML string for homepage
   */
  renderHomepage() {
    return `
      <div class="homepage-content" role="main">
        <!-- Introduction Section -->
        <section class="intro-section" aria-labelledby="intro-heading">
          <h1 id="intro-heading">System Design Learning Hub</h1>
          <p class="lead">
            Master the art of designing scalable, reliable, and efficient distributed systems.
            Learn from fundamentals to advanced concepts with visual diagrams, real-world examples, 
            and interview preparation materials.
          </p>
        </section>

        <!-- What is System Design Section -->
        <section class="what-is-section" aria-labelledby="what-is-heading">
          <h2 id="what-is-heading">What is System Design?</h2>
          <div class="content-card">
            <p>
              System design is the process of defining the architecture, components, modules, 
              interfaces, and data for a system to satisfy specified requirements. It involves 
              making high-level decisions about how a software system will be structured and how 
              its components will interact to deliver the desired functionality at scale.
            </p>
            <p>
              Understanding system design is crucial for building applications that can handle 
              millions of users, process massive amounts of data, and remain reliable under 
              various conditions. It bridges the gap between theoretical computer science 
              concepts and practical software engineering.
            </p>
          </div>
        </section>

        <!-- Why It Matters Section -->
        <section class="why-matters-section" aria-labelledby="why-matters-heading">
          <h2 id="why-matters-heading">Why System Design Matters</h2>
          <div class="content-card">
            <ul class="benefits-list">
              <li>
                <strong>Build Scalable Applications:</strong> Design systems that grow seamlessly 
                from hundreds to millions of users without major rewrites.
              </li>
              <li>
                <strong>Career Advancement:</strong> System design knowledge is essential for 
                senior engineering roles and technical leadership positions.
              </li>
              <li>
                <strong>Interview Preparation:</strong> Major tech companies (Google, Amazon, 
                Facebook, Netflix) require system design expertise in their interview processes.
              </li>
              <li>
                <strong>Better Architecture Decisions:</strong> Understand trade-offs between 
                different approaches and make informed technical decisions.
              </li>
              <li>
                <strong>Problem-Solving Skills:</strong> Learn to break down complex problems 
                into manageable components and design elegant solutions.
              </li>
            </ul>
          </div>
        </section>

        <!-- Learning Roadmap Section -->
        <section class="roadmap-section" aria-labelledby="roadmap-heading">
          <h2 id="roadmap-heading">Learning Roadmap</h2>
          <div class="content-card">
            <p class="roadmap-intro">
              Follow this structured path from fundamentals to advanced topics. Each category 
              builds on previous concepts, providing a comprehensive understanding of distributed 
              systems design.
            </p>
            ${this.renderLearningRoadmap()}
          </div>
        </section>

        <!-- Getting Started Section -->
        <section class="getting-started-section" aria-labelledby="getting-started-heading">
          <h2 id="getting-started-heading">Getting Started</h2>
          <div class="content-card">
            <ol class="getting-started-steps">
              <li>
                <strong>Start with Basics:</strong> Begin with foundational concepts like 
                client-server architecture and HTTP/REST APIs to build a solid understanding.
              </li>
              <li>
                <strong>Follow the Learning Path:</strong> Progress through categories in order: 
                Basics → Databases → Caching → Load Balancing → Scalability → Distributed Systems.
              </li>
              <li>
                <strong>Study Visual Diagrams:</strong> Each topic includes architecture diagrams 
                and flowcharts to help visualize concepts.
              </li>
              <li>
                <strong>Review Real-World Examples:</strong> Learn how companies like Netflix, 
                Twitter, and Amazon solve scaling challenges.
              </li>
              <li>
                <strong>Practice Interview Questions:</strong> Test your knowledge with curated 
                interview questions for each topic and difficulty level.
              </li>
              <li>
                <strong>Track Your Progress:</strong> Use the progress tracker to monitor your 
                learning journey and identify areas for review.
              </li>
            </ol>
            <div class="cta-buttons">
              <a href="/topic/introduction-to-system-design" class="btn btn-primary" role="button">
                Start Learning
              </a>
              <a href="/practice" class="btn btn-secondary" role="button">
                Practice Questions
              </a>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /**
   * Render learning roadmap visualization
   * @private
   * @returns {string} HTML string for learning roadmap
   */
  renderLearningRoadmap() {
    const categories = this.learningPath.categories || [];
    
    return `
      <div class="learning-roadmap" role="list">
        ${categories.map((category, index) => `
          <div class="roadmap-category" role="listitem">
            <div class="category-header">
              <span class="category-number" aria-label="Step ${category.order}">${category.order}</span>
              <h3>${this.escapeHtml(category.name)}</h3>
            </div>
            <p class="category-description">${this.escapeHtml(category.description)}</p>
            <ul class="category-topics">
              ${category.topics.map(topicId => {
                const topic = this.topics[topicId];
                return topic ? `
                  <li>
                    <a href="/topic/${topicId}" class="topic-link">
                      ${this.escapeHtml(topic.title)}
                    </a>
                  </li>
                ` : '';
              }).join('')}
            </ul>
            ${index < categories.length - 1 ? '<div class="roadmap-arrow" aria-hidden="true">↓</div>' : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Render full topic content with all sections
   * Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 12.1, 12.2, 12.4
   * @param {string} topicId - Topic identifier
   * @returns {string} HTML string for topic page or error message
   */
  renderTopic(topicId) {
    const topic = this.topics[topicId];
    
    if (!topic) {
      return this.renderErrorMessage(`Topic "${topicId}" not found.`);
    }

    // Mark topic as visited
    if (this.stateManager) {
      const state = this.stateManager.getState();
      const visitedTopics = new Set(state.visitedTopics);
      visitedTopics.add(topicId);
      this.stateManager.setState({ visitedTopics });
      this.stateManager.persistToStorage();
    }

    return `
      <article class="topic-content" role="main" aria-labelledby="topic-title">
        <!-- Topic Header -->
        <header class="topic-header">
          <h1 id="topic-title">${this.escapeHtml(topic.title)}</h1>
          <div class="topic-meta">
            <span class="topic-category">${this.escapeHtml(topic.category)}</span>
            ${topic.tags ? `
              <div class="topic-tags" role="list" aria-label="Topic tags">
                ${topic.tags.map(tag => `
                  <span class="tag" role="listitem">${this.escapeHtml(tag)}</span>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </header>

        <!-- Table of Contents -->
        <nav class="topic-toc" aria-label="Table of contents">
          <h2 class="toc-heading">Contents</h2>
          <ul>
            <li><a href="#definition">Definition</a></li>
            <li><a href="#use-cases">Use Cases</a></li>
            <li><a href="#real-world-example">Real-World Example</a></li>
            <li><a href="#advantages">Advantages</a></li>
            <li><a href="#disadvantages">Disadvantages</a></li>
            <li><a href="#diagram">Visual Diagram</a></li>
            <li><a href="#interview-questions">Interview Questions</a></li>
          </ul>
        </nav>

        <!-- Definition Section -->
        <section id="definition" class="topic-section" aria-labelledby="definition-heading">
          <h2 id="definition-heading">Definition</h2>
          <div class="content-card">
            ${this.formatMarkdown(topic.definition)}
          </div>
        </section>

        <!-- Use Cases Section -->
        <section id="use-cases" class="topic-section" aria-labelledby="use-cases-heading">
          <h2 id="use-cases-heading">Use Cases</h2>
          <div class="content-card">
            <ul class="use-cases-list">
              ${topic.useCases.map(useCase => `
                <li>${this.formatMarkdown(useCase)}</li>
              `).join('')}
            </ul>
          </div>
        </section>

        <!-- Real-World Example Section -->
        ${this.renderRealWorldExample(topic.realWorldExample)}

        <!-- Advantages Section -->
        <section id="advantages" class="topic-section" aria-labelledby="advantages-heading">
          <h2 id="advantages-heading">Advantages</h2>
          <div class="content-card">
            <ul class="advantages-list">
              ${topic.advantages.map(advantage => `
                <li>${this.formatMarkdown(advantage)}</li>
              `).join('')}
            </ul>
          </div>
        </section>

        <!-- Disadvantages Section -->
        <section id="disadvantages" class="topic-section" aria-labelledby="disadvantages-heading">
          <h2 id="disadvantages-heading">Disadvantages</h2>
          <div class="content-card">
            <ul class="disadvantages-list">
              ${topic.disadvantages.map(disadvantage => `
                <li>${this.formatMarkdown(disadvantage)}</li>
              `).join('')}
            </ul>
          </div>
        </section>

        <!-- Diagram Section -->
        <section id="diagram" class="topic-section" aria-labelledby="diagram-heading">
          <h2 id="diagram-heading">Visual Diagram</h2>
          ${this.renderDiagram(topicId)}
        </section>

        <!-- Interview Questions Section -->
        ${this.renderInterviewQuestions(topic.interviewQuestions)}
      </article>
    `;
  }

  /**
   * Render real-world example section
   * @private
   * @param {Object} example - Real-world example object
   * @returns {string} HTML string
   */
  renderRealWorldExample(example) {
    if (!example) return '';

    return `
      <section id="real-world-example" class="topic-section" aria-labelledby="example-heading">
        <h2 id="example-heading">Real-World Example</h2>
        <div class="content-card real-world-example">
          <h3 class="example-company">${this.escapeHtml(example.company)}</h3>
          ${this.formatMarkdown(example.scenario)}
        </div>
      </section>
    `;
  }

  /**
   * Render interview questions section
   * @private
   * @param {Array} questions - Array of interview question objects
   * @returns {string} HTML string
   */
  renderInterviewQuestions(questions) {
    if (!questions || questions.length === 0) {
      return '';
    }

    return `
      <section id="interview-questions" class="topic-section" aria-labelledby="questions-heading">
        <h2 id="questions-heading">Interview Questions</h2>
        <div class="interview-questions">
          ${questions.map((q, index) => `
            <div class="question-card" data-difficulty="${q.difficulty}">
              <div class="question-header">
                <h3 class="question-title">Question ${index + 1}</h3>
                <span class="difficulty-badge difficulty-${q.difficulty}">
                  ${this.escapeHtml(q.difficulty)}
                </span>
              </div>
              <div class="question-text">
                ${this.formatMarkdown(q.question)}
              </div>
              <details class="question-answer">
                <summary>Show Answer</summary>
                <div class="answer-content">
                  ${this.formatMarkdown(q.answer)}
                  ${q.keyPoints && q.keyPoints.length > 0 ? `
                    <div class="key-points">
                      <h4>Key Points:</h4>
                      <ul>
                        ${q.keyPoints.map(point => `
                          <li>${this.formatMarkdown(point)}</li>
                        `).join('')}
                      </ul>
                    </div>
                  ` : ''}
                </div>
              </details>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  /**
   * Render SVG diagram for a topic
   * Requirements: 3.1, 3.4, 14.1
   * @param {string} topicId - Topic identifier
   * @returns {string} HTML string for diagram
   */
  renderDiagram(topicId) {
    const topic = this.topics[topicId];
    
    if (!topic || !topic.diagram) {
      return `
        <div class="content-card">
          <p class="no-diagram">No diagram available for this topic.</p>
        </div>
      `;
    }

    const diagram = topic.diagram;
    
    return `
      <div class="content-card diagram-container">
        <figure class="topic-diagram" role="img" aria-label="${this.escapeHtml(diagram.description || topic.title + ' diagram')}">
          <div class="diagram-wrapper">
            ${diagram.svg || '<p>Diagram not available</p>'}
          </div>
          <figcaption class="diagram-description">
            ${this.escapeHtml(diagram.description || 'Architecture diagram for ' + topic.title)}
          </figcaption>
        </figure>
      </div>
    `;
  }

  /**
   * Render practice questions section
   * Requirements: 4.1, 4.2, 4.3, 4.4
   * @returns {string} HTML string for practice section
   */
  renderPractice() {
    if (!this.practiceQuestions || this.practiceQuestions.length === 0) {
      return `
        <div class="practice-content" role="main">
          <h1>Practice Questions</h1>
          <div class="content-card">
            <p>Practice questions are coming soon! Check back later for system design interview questions.</p>
          </div>
        </div>
      `;
    }

    // Group questions by difficulty
    const questionsByDifficulty = {
      beginner: this.practiceQuestions.filter(q => q.difficulty === 'beginner'),
      intermediate: this.practiceQuestions.filter(q => q.difficulty === 'intermediate'),
      advanced: this.practiceQuestions.filter(q => q.difficulty === 'advanced')
    };

    return `
      <div class="practice-content" role="main">
        <header class="practice-header">
          <h1>Practice Questions</h1>
          <p class="practice-intro">
            Test your system design knowledge with these interview-style questions. 
            Each question includes detailed answers, architectural diagrams, and explanations 
            of key trade-offs.
          </p>
        </header>

        ${this.renderPracticeDifficultySection('Beginner', 'beginner', questionsByDifficulty.beginner)}
        ${this.renderPracticeDifficultySection('Intermediate', 'intermediate', questionsByDifficulty.intermediate)}
        ${this.renderPracticeDifficultySection('Advanced', 'advanced', questionsByDifficulty.advanced)}
      </div>
    `;
  }

  /**
   * Render practice questions for a specific difficulty level
   * @private
   * @param {string} label - Display label for difficulty
   * @param {string} difficulty - Difficulty level
   * @param {Array} questions - Array of practice questions
   * @returns {string} HTML string
   */
  renderPracticeDifficultySection(label, difficulty, questions) {
    if (!questions || questions.length === 0) {
      return `
        <section class="practice-difficulty-section" aria-labelledby="${difficulty}-heading">
          <h2 id="${difficulty}-heading" class="difficulty-heading">
            ${label} Questions
            <span class="question-count">(0)</span>
          </h2>
          <div class="content-card">
            <p>No ${difficulty} questions available yet.</p>
          </div>
        </section>
      `;
    }

    return `
      <section class="practice-difficulty-section" aria-labelledby="${difficulty}-heading">
        <h2 id="${difficulty}-heading" class="difficulty-heading">
          ${label} Questions
          <span class="question-count">(${questions.length})</span>
        </h2>
        <div class="practice-questions-grid">
          ${questions.map((question, index) => this.renderPracticeQuestion(question, index)).join('')}
        </div>
      </section>
    `;
  }

  /**
   * Render a single practice question card
   * @private
   * @param {Object} question - Practice question object
   * @param {number} index - Question index
   * @returns {string} HTML string
   */
  renderPracticeQuestion(question, index) {
    return `
      <article class="practice-question-card" data-question-id="${question.id}">
        <header class="question-card-header">
          <h3 class="question-title">${this.escapeHtml(question.title)}</h3>
          <span class="difficulty-badge difficulty-${question.difficulty}">
            ${this.escapeHtml(question.difficulty)}
          </span>
        </header>

        <div class="question-body">
          ${this.formatMarkdown(question.question)}

          ${question.requirements && question.requirements.length > 0 ? `
            <div class="question-requirements">
              <h4>Requirements:</h4>
              <ul>
                ${question.requirements.map(req => `
                  <li>${this.formatMarkdown(req)}</li>
                `).join('')}
              </ul>
            </div>
          ` : ''}

          ${question.constraints && question.constraints.length > 0 ? `
            <div class="question-constraints">
              <h4>Constraints:</h4>
              <ul>
                ${question.constraints.map(constraint => `
                  <li>${this.formatMarkdown(constraint)}</li>
                `).join('')}
              </ul>
            </div>
          ` : ''}
        </div>

        <details class="practice-answer">
          <summary>Show Solution</summary>
          <div class="answer-content">
            ${question.answer ? this.renderPracticeAnswer(question.answer) : '<p>Answer not available.</p>'}
            
            ${question.relatedTopics && question.relatedTopics.length > 0 ? `
              <div class="related-topics">
                <h4>Related Topics:</h4>
                <ul class="related-topics-list">
                  ${question.relatedTopics.map(topicId => {
                    const topic = this.topics[topicId];
                    return topic ? `
                      <li>
                        <a href="/topic/${topicId}" class="related-topic-link">
                          ${this.escapeHtml(topic.title)}
                        </a>
                      </li>
                    ` : '';
                  }).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        </details>
      </article>
    `;
  }

  /**
   * Render practice question answer
   * @private
   * @param {Object} answer - Answer object
   * @returns {string} HTML string
   */
  renderPracticeAnswer(answer) {
    return `
      ${answer.approach ? `
        <div class="answer-section">
          <h4>Approach:</h4>
          ${this.formatMarkdown(answer.approach)}
        </div>
      ` : ''}

      ${answer.components && answer.components.length > 0 ? `
        <div class="answer-section">
          <h4>Key Components:</h4>
          <ul>
            ${answer.components.map(component => `
              <li>${this.formatMarkdown(component)}</li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${answer.diagram ? `
        <div class="answer-section">
          <h4>System Diagram:</h4>
          <figure class="answer-diagram" role="img" aria-label="System architecture diagram">
            <div class="diagram-wrapper">
              ${answer.diagram}
            </div>
          </figure>
        </div>
      ` : ''}

      ${answer.explanation ? `
        <div class="answer-section">
          <h4>Detailed Explanation:</h4>
          ${this.formatMarkdown(answer.explanation)}
        </div>
      ` : ''}

      ${answer.tradeoffs && answer.tradeoffs.length > 0 ? `
        <div class="answer-section">
          <h4>Trade-offs:</h4>
          <ul>
            ${answer.tradeoffs.map(tradeoff => `
              <li>${this.formatMarkdown(tradeoff)}</li>
            `).join('')}
          </ul>
        </div>
      ` : ''}
    `;
  }

  /**
   * Format markdown-style text (basic support for bold, italic, code)
   * @private
   * @param {string} text - Text to format
   * @returns {string} HTML string
   */
  formatMarkdown(text) {
    if (!text) return '';
    
    let formatted = this.escapeHtml(text);
    
    // Bold: **text** or __text__
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/__(.+?)__/g, '<strong>$1</strong>');
    
    // Italic: *text* or _text_ (but not in URLs or already formatted)
    formatted = formatted.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
    formatted = formatted.replace(/(?<!_)_([^_]+?)_(?!_)/g, '<em>$1</em>');
    
    // Inline code: `code`
    formatted = formatted.replace(/`(.+?)`/g, '<code>$1</code>');
    
    // Paragraphs (double line break)
    formatted = formatted.replace(/\n\n/g, '</p><p>');
    formatted = '<p>' + formatted + '</p>';
    
    return formatted;
  }

  /**
   * Escape HTML to prevent XSS
   * @private
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    if (!text) return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Render error message
   * @private
   * @param {string} message - Error message
   * @returns {string} HTML string
   */
  renderErrorMessage(message) {
    return `
      <div class="error-content" role="alert">
        <div class="content-card error-card">
          <h2>Content Not Found</h2>
          <p>${this.escapeHtml(message)}</p>
          <p>
            <a href="/" class="btn btn-primary">Return to Homepage</a>
          </p>
        </div>
      </div>
    `;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ContentRenderer;
}
